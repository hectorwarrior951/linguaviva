// Función «cuenta» de Supabase: crear una cuenta, recuperarla con el código y borrarla.
// No se pide correo: solo un nombre de usuario y una contraseña. El código de recuperación se enseña una vez y aquí se guarda su huella.
import { createClient } from 'npm:@supabase/supabase-js@2';

const adm = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const CAB = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const di = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CAB });
const correo = (u: string) => `${u}@cuentas.linguaviva.invalid`;
const huella = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((x) => x.toString(16).padStart(2, '0')).join('');
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin letras que se confunden
const codigo = () => { let r = ''; while (r.length < 16) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && r.length < 16) r += ABC[b % 31]; return r; };
const limpia = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
const srv = async (f: string, p: Record<string, unknown>) => { const { data, error } = await adm.rpc(f, p); if (error) throw error; return data; };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CAB });
  if (req.method !== 'POST') return di({ error: 'datos_mal' }, 405);
  try {
    const p = await req.json(), usuario = String(p.usuario ?? '').trim().toLowerCase(), clave = String(p.clave ?? '');
    const ip = await huella('ip:' + (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim());
    if (p.que === 'borrar') {
      const { data, error } = await adm.auth.getUser((req.headers.get('authorization') ?? '').replace(/^Bearer /i, ''));
      if (error || !data.user) return di({ error: 'sin_cuenta' }, 401);
      const r = await adm.auth.admin.deleteUser(data.user.id);
      return r.error ? di({ error: 'fallo' }, 500) : di({ ok: true });
    }
    if (!/^[a-z0-9_]{3,20}$/.test(usuario)) return di({ error: 'usuario_mal' }, 400);
    if (clave.length < 8 || new TextEncoder().encode(clave).length > 72) return di({ error: 'clave_mal' }, 400);
    if (p.que === 'crear') {
      if (!await srv('srv_intento', { p_clave: 'alta:' + ip, p_max: 10, p_min: 60 })) return di({ error: 'demasiados' }, 429);
      if (await srv('srv_usuario', { p_usuario: usuario })) return di({ error: 'usuario_cogido' }, 409);
      const { data, error } = await adm.auth.admin.createUser({ email: correo(usuario), password: clave, email_confirm: true });
      if (error || !data.user) return di({ error: error?.code === 'email_exists' ? 'usuario_cogido' : error?.code === 'weak_password' ? 'clave_mal' : 'fallo' }, 400);
      const c = codigo();
      try { await srv('srv_alta', { p_id: data.user.id, p_usuario: usuario, p_nombre: String(p.nombre ?? ''), p_codigo: await huella(c) }); }
      catch (e) { await adm.auth.admin.deleteUser(data.user.id); throw e; }
      return di({ ok: true, codigo: c });
    }
    if (p.que === 'recuperar') {
      if (!await srv('srv_intento', { p_clave: 'rec:' + ip, p_max: 10, p_min: 60 }) || !await srv('srv_intento', { p_clave: 'recu:' + usuario, p_max: 10, p_min: 60 })) return di({ error: 'demasiados' }, 429);
      const u = await srv('srv_usuario', { p_usuario: usuario });
      if (!u || u.codigo !== await huella(limpia(String(p.codigo ?? '')))) return di({ error: 'codigo_mal' }, 400);
      const { error } = await adm.auth.admin.updateUserById(u.id, { password: clave });
      if (error) return di({ error: error.code === 'weak_password' ? 'clave_mal' : 'fallo' }, 400);
      const c = codigo(); await srv('srv_codigo', { p_id: u.id, p_codigo: await huella(c) });
      return di({ ok: true, codigo: c });
    }
    return di({ error: 'datos_mal' }, 400);
  } catch (e) { console.error(e); return di({ error: 'fallo' }, 500); }
});
