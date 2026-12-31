'use strict';
/* La cuenta: entrar, guardar el progreso en el servidor y juntarlo si se estudia en varios aparatos.
   Sin cuenta todo sigue funcionando igual, solo en este aparato. */
const API = (location.hostname === 'localhost' && localStorage.getItem('lvapi')) || 'https://wryfyglnvrptmauhtycp.supabase.co', PUB = 'sb_publishable_UzPa6nBgmmFZ5WL5FrZ_Vw_E5wbPnVs';
const CLAVECTA = 'linguaviva1cta', leeCta = () => { try { const c = JSON.parse(localStorage.getItem(CLAVECTA)); return c && c.usuario && c.rt ? c : null; } catch (e) { return null; } };
let CTA = leeCta(), estadoSin = 'bien';
function ponCta(o) { CTA = o; try { if (o) localStorage.setItem(CLAVECTA, JSON.stringify(o)); else localStorage.removeItem(CLAVECTA); } catch (e) { /* lleno: guardar() ya avisa */ } }
const conCta = () => !!CTA && !CTA.caducada;
/* una sola pestaña a la vez toca la sesión o el progreso del servidor */
const turno = (n, f) => navigator.locks ? navigator.locks.request('lv-' + n, f) : f();
const ERR = {
  red: Tx('No hay conexión con el servidor. Comprueba internet y vuelve a intentarlo.'), fallo: Tx('El servidor no responde bien. Prueba dentro de un rato.'), sesion: Tx('Tu sesión ha caducado. Vuelve a entrar.'),
  invalid_credentials: Tx('El usuario o la contraseña no coinciden.'), usuario_mal: Tx('El usuario lleva de 3 a 20 letras sin tildes, números o guiones bajos.'), clave_mal: Tx('La contraseña necesita al menos 8 caracteres y no puede ser de las más usadas.'), usuario_cogido: Tx('Ese usuario ya existe. Prueba con otro.'), codigo_mal: Tx('El usuario o el código no coinciden.'), demasiados: Tx('Demasiados intentos seguidos. Espera un rato y vuelve a probar.'),
  no_existe: Tx('No lo encontramos. Comprueba que está bien escrito.'), eres_tu: Tx('Ese usuario eres tú.'), no_amigo: Tx('Solo puedes retar directamente a tus amigos.'), lleno: Tx('Ya no queda sitio en ese duelo.'), empezado: Tx('Ese duelo ya ha empezado o ha terminado.'), solo: Tx('Hace falta alguien más para empezar.'), pocos: Tx('Por equipos hacen falta cuatro jugadores.')
};
const txErr = e => ERR[e && e.cod] || ERR.fallo;
const falla = c => Object.assign(new Error(c), { cod: c });
async function pide(ruta, cuerpo, tok, met = 'POST') {
  let r, j = null; const ab = new AbortController(), t = setTimeout(() => ab.abort(), 15000);
  try { r = await fetch(API + ruta, { method: met, signal: ab.signal, headers: { apikey: PUB, 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) }); const x = await r.text(); try { j = x ? JSON.parse(x) : null; } catch (e) { j = null; } }
  catch (e) { throw falla('red'); } finally { clearTimeout(t); }
  if (r.ok) return j; if (r.status === 401) throw falla('sesion'); if (r.status === 429) throw falla('demasiados');
  throw falla(j && (j.error || j.error_code || j.message) || 'fallo');
}
const sesionDe = s => ({ at: s.access_token, rt: s.refresh_token, exp: Date.now() + (s.expires_in - 60) * 1000 });
async function token(ya) {
  if (!CTA) throw falla('sesion'); if (!ya && CTA.at && Date.now() < CTA.exp) return CTA.at; const viejo = CTA.at;
  return turno('sesion', async () => {
    const g = leeCta(); if (!g) throw falla('sesion'); CTA = g; if (g.at !== viejo && Date.now() < g.exp) return g.at; /* otra pestaña ya la ha renovado */
    if (g.caducada) throw falla('sesion');
    let s; try { s = await pide('/auth/v1/token?grant_type=refresh_token', { refresh_token: g.rt }); }
    catch (e) { if (['red', 'fallo', 'demasiados'].includes(e.cod)) throw e; ponCta({ ...leeCta(), caducada: 1 }); estadoSin = 'sesion'; pintaCta(); throw falla('sesion'); }
    ponCta({ ...leeCta(), ...sesionDe(s) }); return CTA.at;
  });
}
async function rpc(f, p = {}) { const u = '/rest/v1/rpc/' + f; try { return await pide(u, p, await token()); } catch (e) { if (e.cod === 'sin_cuenta' && CTA) { ponCta({ ...leeCta(), caducada: 1 }); throw falla('sesion'); } /* la cuenta se borró desde otro aparato */ if (e.cod !== 'sesion' || !conCta()) throw e; return pide(u, p, await token(true)); } }

/* ---------- juntar dos progresos ----------
   Lo que se suma (puntos, cantos, minutos) se junta con lo ganado desde la última vez que coincidieron: servidor + (este aparato − base).
   Lo demás se queda con lo mejor de los dos. «ep» marca los borrados: el más reciente gana entero. */
const PROPIO = ['ses', 'tema', 'noche', 'sonido', 'vel', 'vol', 'auto', 'letra', 'contraste', 'quieto', 'vibra', 'dictado'];
const PREF = ['curso', 'meta', 'nombre', 'vari', 'desde', 'puesto', 'icono', 'bien', 'estricto', 'sigue', 'pistas', 'fon', 'otras', 'nrep', 'ret', 'compi', 'gotas'];
const SUMAD = ['xp', 'seg', 'ej', 'ok'], copiaDe = o => JSON.parse(JSON.stringify(o));
const limpioS = s => { const o = { ...s }; PROPIO.forEach(k => delete o[k]); return o; };
const basesDe = s => copiaDe({ xp: s.xp, cantos: s.cantos, prot: s.prot, ep: s.ep || 0, du: s.du, sem: s.sem, dias: s.dias, cur: Object.fromEntries(Object.entries(s.cur).map(([l, c]) => [l, { xp: c.xp, hab: c.hab, ep: c.ep || 0 }])), pref: Object.fromEntries(PREF.map(k => [k, s[k]])) });
const suma3 = (a, b, z) => Math.max(0, (b || 0) + (a || 0) - (z || 0));
const mejorDe = (x, y) => x === undefined || x === null ? y : y === undefined || y === null ? x : typeof x === 'object' ? (y.ok && !x.ok ? y : x) : x > y ? x : y;
const uneO = (a = {}, b = {}, f = mejorDe) => { const r = {}; for (const k of new Set([...Object.keys(b || {}), ...Object.keys(a || {})])) r[k] = f(a?.[k], b?.[k], k); return r; };
function uneCurso(a, b, z = {}) {
  if (!a || !b) return a || b; if ((a.ep || 0) !== (b.ep || 0)) return (a.ep || 0) > (b.ep || 0) ? a : b;
  const c = { ...b, ...a }; c.xp = suma3(a.xp, b.xp, z.xp); c.ini = Math.max(a.ini, b.ini); c.ult = a.ult || b.ult;
  for (const k of ['lec', 'pr', 'ex', 'gram', 'lect', 'dial']) c[k] = uneO(a[k], b[k]);
  c.rec = uneO(a.rec, b.rec, (x, y, k) => x && y && ['memo', 'cruci'].includes(k) ? Math.min(x, y) : mejorDe(x, y));
  c.pal = uneO(a.pal, b.pal, (x, y) => { if (!x || !y) return x || y; const nx = x.ok + x.ko, ny = y.ok + y.ko, w = { ...(ny > nx || (ny === nx && (y.u || '') > (x.u || '')) ? y : x) }; if (x.fav || y.fav) w.fav = true; return w; });
  c.hab = uneO(a.hab, b.hab, (x, y, k) => [0, 1].map(i => suma3(x?.[i], y?.[i], z.hab?.[k]?.[i]))); c.notas = uneO(a.notas, b.notas, (x, y) => x || y);
  c.listas = copiaDe(b.listas || []); for (const x of a.listas || []) { const y = c.listas.find(q => q.n === x.n); if (y) y.k = [...new Set([...y.k, ...x.k])]; else c.listas.push(x); }
  c.err = Object.values(Object.fromEntries([...(b.err || []), ...(a.err || [])].map(e => [JSON.stringify([e.l, e.t, e.sub, e.k, e.g, e.id, e.ent]), e]))).slice(-40);
  const o = a.oculta, p = b.oculta; if (o && p) { const w = o.d === p.d ? ((o.fin ? 9 : o.g?.length || 0) >= (p.fin ? 9 : p.g?.length || 0) ? o : p) : (o.d || '') > (p.d || '') ? o : p, m = (o.jug || 0) >= (p.jug || 0) ? o : p; c.oculta = { ...w, jug: m.jug, gan: m.gan, dist: m.dist, sr: Math.max(o.sr || 0, p.sr || 0) }; } else c.oculta = o || p || null;
  return c;
}
function uneProgreso(a, b, z) { /* a: este aparato; b: la cuenta; z: base común */
  if ((a.ep || 0) !== (b.ep || 0)) return (a.ep || 0) > (b.ep || 0) ? a : b; z = z || {};
  const c = { ...b, ...a }, P = z.pref; for (const k of ['xp', 'cantos', 'prot']) c[k] = suma3(a[k], b[k], z[k]); c.prot = Math.min(2, c.prot);
  for (const k of PREF) c[k] = P ? (JSON.stringify(a[k]) !== JSON.stringify(P[k]) ? a[k] : b[k]) : a[k] || b[k];
  c.dias = uneO(a.dias, b.dias, (x, y, d) => uneO(x, y, (m, n, k) => SUMAD.includes(k) ? suma3(m, n, z.dias?.[d]?.[k]) : mejorDe(m, n)));
  c.med = uneO(a.med, b.med, (x, y) => !x || !y ? x || y : x < y ? x : y); for (const k of ['ropa', 'iconos']) c[k] = [...new Set([...(b[k] || []), ...(a[k] || [])])];
  c.du = uneO(a.du, b.du, (x, y, k) => suma3(x, y, z.du?.[k]));
  if (a.sem && b.sem && a.sem.w === b.sem.w) c.sem = uneO(a.sem, b.sem, (x, y, k) => typeof (x ?? y) === 'number' ? suma3(x, y, z.sem?.w === a.sem.w ? z.sem[k] : 0) : k === 'hecho' ? { ...y, ...x } : x || y); else c.sem = (a.sem?.w || '') > (b.sem?.w || '') ? a.sem : b.sem;
  c.cur = {}; for (const l of new Set([...Object.keys(b.cur), ...Object.keys(a.cur)])) c.cur[l] = uneCurso(a.cur[l], b.cur[l], z.cur?.[l]);
  return c;
}
/* lo que llega de la cuenta, revisado y con los textos en el idioma de esta web */
async function llega(o) { const s = sano(copiaDe(o)); if (!s) throw falla('fallo'); const de = UIS.some(x => x[0] === s.ui) ? s.ui : 'es'; try { await cargaIdi(de); pasaEstado(s, de, UI); } catch (e) { /* los textos guardados se quedan como estaban */ } s.ui = UI; delete s.syn; return s; }
function ponProgreso(n) { const propio = Object.fromEntries(PROPIO.map(k => [k, S[k]])); S = Object.assign(vacio(), n, propio, { ui: UI }); if (S.ses && cu(S.ses.l) !== cu(S.curso)) S.ses = null; guardar(false); }

/* ---------- guardar en la cuenta ---------- */
let relojSin = null, enSin = null;
const resumenS = () => ({ xp: S.xp, racha: racha(), sem: semana(), sem_xp: S.sem && S.sem.w === semana() ? S.sem.xp : 0, palabras: totPal(), medallas: Object.keys(S.med).length, curso: S.curso || '', niveles: Object.fromEntries(CURSOS.map(l => [l, nivelDe(l)]).filter(x => x[1])) });
const alGuardar = () => { if (conCta() && !relojSin) relojSin = setTimeout(() => { relojSin = null; sincro(); }, 30000); };
const huellaS = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h + '.' + t.length; };
function sincro() { if (!conCta()) return Promise.resolve(false); return enSin || (enSin = turno('datos', sincroniza).then(r => { estadoSin = 'bien'; return r; }, e => { estadoSin = e.cod === 'sesion' ? 'sesion' : e.cod === 'red' ? 'red' : 'fallo'; return false; }).finally(() => { enSin = null; pintaCta(); })); }
async function sincroniza() {
  const g = leeCta(); if (!g || g.caducada) throw falla('sesion'); CTA = g; const mia = g.usuario;
  /* un envío anterior quedó sin respuesta: primero se mira si llegó */
  if (CTA.env) { const p = await rpc('mi_perfil'); if ((p.rev || null) === (CTA.rev || null)) ponCta({ ...leeCta(), env: null }); else await junta(await rpc('cargar_progreso')); }
  for (let v = 0; v < 5; v++) {
    const t = JSON.stringify(limpioS(S)), h = huellaS(t); if (h === CTA.hu && CTA.rev) break;
    /* cada envío lleva una marca: si se corta la conexión, se sabe si llegó y no se suma dos veces */
    const id = Math.random().toString(36).slice(2, 10), base = basesDe(S), datos = { ...limpioS(S), syn: Object.fromEntries([...Object.entries(CTA.syn || {}).filter(x => x[0] !== CTA.ap).slice(-9), [CTA.ap, id]]) };
    ponCta({ ...leeCta(), env: { id, base } }); const r = await rpc('guardar_progreso', { p_datos: datos, p_rev: CTA.rev || null, p_res: resumenS() }); if (!CTA || CTA.usuario !== mia) return false;
    if (!r.conflicto) { ponCta({ ...leeCta(), rev: r.rev, base, hu: h, env: null, syn: datos.syn, cuando: Date.now() }); break; }
    await junta(r);
  }
  await publica(); return true;
}
async function junta(r) {
  const z = CTA.env && r.datos.syn?.[CTA.ap] === CTA.env.id ? CTA.env.base : CTA.base;
  const b = await llega(r.datos), n = uneProgreso(copiaDe(limpioS(S)), b, z); ponProgreso(n); ponCta({ ...leeCta(), rev: r.rev, base: basesDe(b), hu: null, env: null, syn: r.datos.syn || {} }); if (libre()) { const y = scrollY; pinta(); scrollTo(0, y); }
}
/* lo que ven los amigos: el nombre y la ropa del gato */
async function publica() { const p = JSON.stringify([S.nombre, S.puesto]); if (!CTA || CTA.pub === p) return; await rpc('editar_perfil', { p_nombre: S.nombre || '', p_gato: S.puesto || {} }); ponCta({ ...leeCta(), pub: p }); }
/* ¿hay algo nuevo desde otro aparato? */
let miradoCta = 0;
async function mira(ya) {
  if (!conCta() || (!ya && Date.now() - miradoCta < 45000)) return; miradoCta = Date.now();
  try { const p = await rpc('mi_perfil'); if (p.rev && p.rev !== CTA.rev && !enSin) await turno('datos', async () => { CTA = leeCta(); if (!CTA || p.rev === CTA.rev) return; await junta(await rpc('cargar_progreso')); }); await sincro(); if (typeof miraDuelos === 'function') await miraDuelos(); }
  catch (e) { estadoSin = e.cod === 'red' ? 'red' : e.cod === 'sesion' ? 'sesion' : 'fallo'; pintaCta(); }
}
addEventListener('storage', e => { if (e.key === CLAVECTA) { const u = CTA?.usuario; CTA = leeCta(); if (u !== CTA?.usuario && libre()) pinta(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(relojSin); relojSin = null; sincro(); } else mira(); });
addEventListener('online', () => mira(true));
setInterval(() => { if (document.visibilityState === 'visible') mira(); }, 60000);

/* ---------- entrar y salir ---------- */
const limpiaU = u => String(u || '').trim().toLowerCase();
const correoDe = u => `${u}@cuentas.linguaviva.invalid`;
const hayProgreso = s => s.xp > 0 || Object.values(s.cur).some(c => c.xp > 0 || c.ini > 0 || Object.keys(c.pal).length);
async function entra(u, clave) {
  const s = await pide('/auth/v1/token?grant_type=password', { email: correoDe(u), password: clave }), ses = sesionDe(s);
  const r = await pide('/rest/v1/rpc/cargar_progreso', {}, ses.at), c = { usuario: u, ap: Math.random().toString(36).slice(2, 10), ...ses, rev: null, base: null, hu: null };
  if (CTA && CTA.usuario === u) { ponCta({ ...leeCta(), ...ses, caducada: undefined }); estadoSin = 'bien'; await sincro(); return 'dentro'; }
  if (!r) { ponCta(c); await sincro(); return 'dentro'; }
  const b = await llega(r.datos), usa = () => { ponProgreso(b); ponCta({ ...c, rev: r.rev, base: basesDe(b), syn: r.datos.syn || {} }); };
  if (!hayProgreso(S)) { usa(); return 'dentro'; }
  return new Promise(ok => {
    modal(`<h2>${Tx`Aquí ya hay progreso`}</h2><p>${Tx`En este aparato tienes ${S.xp} puntos y en tu cuenta, ${b.xp}. ¿Qué hacemos con lo de aquí?`}</p><ul class="bv-o"><li><button id="cjunta">${ic('plus')}<b>${Tx`Sumarlo a mi cuenta`}</b><small>${Tx`Se juntan los puntos y se queda lo mejor de cada curso`}</small></button></li><li><button id="cusa">${ic('download')}<b>${Tx`Usar solo el de mi cuenta`}</b><small>${Tx`El progreso de este aparato se borra`}</small></button></li></ul><div class="s-acc"><button class="bt sec" data-a="mx">${Tx`Cancelar`}</button></div>`);
    let hecho = false; const fin = v => { hecho = true; cierraModal(); ok(v); };
    $('#cjunta').onclick = async () => { const a = copiaDe(limpioS(S)); a.ep = b.ep || 0; for (const l in a.cur) if (b.cur[l]) a.cur[l].ep = b.cur[l].ep || 0; ponProgreso(uneProgreso(a, b, null)); ponCta({ ...c, rev: r.rev, base: basesDe(b), syn: r.datos.syn || {} }); fin('dentro'); sincro(); };
    $('#cusa').onclick = () => { usa(); fin('dentro'); };
    $('#modal').addEventListener('close', () => { if (!hecho) { pide('/auth/v1/logout?scope=local', undefined, ses.at).catch(() => { }); ok('nada'); } }, { once: true });
  });
}
async function sale(forzado) {
  const bien = await sincro(); if (!bien && !forzado) { pregunta(Tx('Hay cambios sin guardar'), Tx('No hemos podido guardar lo último en tu cuenta. Si sales ahora, se pierde.'), Tx('Salir igualmente'), () => sale(true), true); return; }
  const at = CTA?.at; clearTimeout(relojSin); relojSin = null; ponCta(null); if (at) pide('/auth/v1/logout?scope=local', undefined, at).catch(() => { }); DU = nuevoDU(); const propio = Object.fromEntries(PROPIO.map(k => [k, S[k]])); S = Object.assign(vacio(), propio, { ses: null }); guardar(false); location.hash = ''; pinta(true); aviso(Tx('Has salido. Tu progreso sigue en tu cuenta.'));
}

/* ---------- pantallas ---------- */
const campoC = (id, t, o = {}) => `<label class="nota-l"><span>${t}</span><input id="${id}" name="${id}" type="${o.tipo || 'text'}" maxlength="${o.max || 72}" autocomplete="${o.auto || 'off'}" autocapitalize="off" autocorrect="off" spellcheck="false" ${o.min ? `minlength="${o.min}"` : ''} ${o.libre ? '' : 'required'} value="${esc(o.v || '')}">${o.nota ? `<small class="tr">${o.nota}</small>` : ''}</label>`;
const verClave = () => `<label class="aj peq"><span>${Tx`Ver la contraseña`}</span><input type="checkbox" role="switch" id="cver"></label>`;
const FCTA = {
  crear: () => [Tx('Crear una cuenta'), Tx('Guarda tu progreso, llévalo a otros aparatos y rétate con amigos. No pedimos correo.'), campoC('cusuario', Tx('Usuario'), { max: 20, auto: 'username', nota: Tx('Con él te encuentran tus amigos. Letras sin tildes, números y guion bajo.') }) + campoC('cnombre', Tx('Nombre que verán tus amigos'), { max: 40, libre: 1, v: S.nombre }) + campoC('cclave', Tx('Contraseña'), { tipo: 'password', min: 8, auto: 'new-password', nota: Tx('Al menos 8 caracteres.') }) + verClave(), Tx('Crear cuenta'), `<button type="button" class="bt lin" data-a="ctaform" data-v="entrar">${Tx`Ya tengo cuenta`}</button>`],
  entrar: () => [Tx('Entrar en tu cuenta'), '', campoC('cusuario', Tx('Usuario'), { max: 20, auto: 'username', v: CTA?.usuario }) + campoC('cclave', Tx('Contraseña'), { tipo: 'password', auto: 'current-password' }) + verClave(), Tx('Entrar'), `<button type="button" class="bt lin" data-a="ctaform" data-v="crear">${Tx`Crear una cuenta`}</button><button type="button" class="bt lin" data-a="ctaform" data-v="recuperar">${Tx`He olvidado la contraseña`}</button>`],
  recuperar: () => [Tx('Recuperar la cuenta'), Tx('Escribe el código que te dimos al crear la cuenta y elige otra contraseña.'), campoC('cusuario', Tx('Usuario'), { max: 20, auto: 'username' }) + campoC('ccodigo', Tx('Código de recuperación'), { max: 24 }) + campoC('cclave', Tx('Contraseña nueva'), { tipo: 'password', min: 8, auto: 'new-password', nota: Tx('Al menos 8 caracteres.') }) + verClave(), Tx('Cambiar la contraseña'), `<button type="button" class="bt lin" data-a="ctaform" data-v="entrar">${Tx`Volver`}</button>`],
  clave: () => [Tx('Cambiar la contraseña'), '', `<input type="text" autocomplete="username" value="${esc(CTA?.usuario)}" hidden>` + campoC('cvieja', Tx('Contraseña actual'), { tipo: 'password', auto: 'current-password' }) + campoC('cclave', Tx('Contraseña nueva'), { tipo: 'password', min: 8, auto: 'new-password', nota: Tx('Al menos 8 caracteres.') }) + verClave(), Tx('Cambiar la contraseña'), ''],
  borrar: () => [Tx('Borrar la cuenta'), Tx('Se borran del servidor tu usuario, tu progreso, tus amigos y tus duelos. No se puede deshacer. Lo que hay en este aparato se queda aquí.'), campoC('cusuario', Tx`Escribe «${CTA?.usuario || ''}» para confirmarlo`, { max: 20 }), Tx('Borrar la cuenta'), '']
};
function abreCta(q) { const [t, p, c, b, pie] = FCTA[q](); modal(`<h2>${t}</h2>${p ? `<p>${p}</p>` : ''}<form class="fcta" data-f="${q}">${c}<p class="fallo-f" role="alert" hidden></p><button class="bt ${q === 'borrar' ? 'peligro' : 'pri'}" type="submit">${b}</button></form>${pie ? `<div class="s-acc iz">${pie}</div>` : ''}`); $('#modal input:not([hidden]):not([value]), #modal input[value=""]')?.focus(); }
const enCuatro = c => c.replace(/(.{4})(?=.)/g, '$1-');
function daCodigo(c, f) {
  modal(`<h2>${Tx`Guarda este código`}</h2><p>${Tx`Es la única forma de recuperar la cuenta si olvidas la contraseña. No lo volveremos a enseñar.`}</p><p class="codigo" tabindex="0">${enCuatro(c)}</p><div class="s-acc iz"><button class="bt sec" id="ccopia">${ic('copy')}${Tx`Copiar`}</button><button class="bt sec" id="cbaja">${ic('download')}${Tx`Descargar`}</button></div><div class="s-acc"><button class="bt pri" id="cya">${Tx`Ya lo he guardado`}</button></div>`);
  $('#ccopia').onclick = () => copia(enCuatro(c)); $('#cbaja').onclick = () => baja(new Blob([`LinguaViva\r\n${Tx`Usuario`}: ${CTA?.usuario || ''}\r\n${Tx`Código de recuperación`}: ${enCuatro(c)}\r\n`], { type: 'text/plain;charset=utf-8' }), 'linguaviva-codigo.txt'); $('#cya').onclick = () => { cierraModal(); if (f) f(); };
}
async function copia(t) { try { await navigator.clipboard.writeText(t); aviso(Tx('Copiado.')); } catch (e) { aviso(t); } }
const ENVIA = {
  async crear(f) { const u = limpiaU(f.cusuario.value), c = f.cclave.value, n = f.cnombre.value.trim(); if (!/^[a-z0-9_]{3,20}$/.test(u)) throw falla('usuario_mal'); if (c.length < 8) throw falla('clave_mal'); const r = await pide('/functions/v1/cuenta', { que: 'crear', usuario: u, clave: c, nombre: n }); if (n) S.nombre = n; guardar(false); await entra(u, c); daCodigo(r.codigo, trasEntrar); },
  async entrar(f) { const r = await entra(limpiaU(f.cusuario.value), f.cclave.value); if (r === 'dentro') { cierraModal(); trasEntrar(); } },
  async recuperar(f) { const u = limpiaU(f.cusuario.value), c = f.cclave.value; if (c.length < 8) throw falla('clave_mal'); const r = await pide('/functions/v1/cuenta', { que: 'recuperar', usuario: u, clave: c, codigo: f.ccodigo.value }); daCodigo(r.codigo, async () => { try { if (await entra(u, c) === 'dentro') trasEntrar(); } catch (e) { aviso(txErr(e)); } }); },
  async clave(f) { const c = f.cclave.value; if (c.length < 8) throw falla('clave_mal'); const s = await pide('/auth/v1/token?grant_type=password', { email: correoDe(CTA.usuario), password: f.cvieja.value }); await pide('/auth/v1/user', { password: c }, s.access_token, 'PUT'); ponCta({ ...leeCta(), ...sesionDe(s) }); cierraModal(); aviso(Tx('Contraseña cambiada.')); },
  async borrar(f) { if (limpiaU(f.cusuario.value) !== CTA.usuario) throw falla('no_existe'); try { await pide('/functions/v1/cuenta', { que: 'borrar' }, await token()); } catch (e) { if (e.cod !== 'sin_cuenta' && e.cod !== 'sesion') throw e; ponCta({ ...leeCta(), caducada: 1 }); throw falla('sesion'); } /* la contraseña se cambió en otro aparato: hay que volver a entrar */ clearTimeout(relojSin); relojSin = null; ponCta(null); DU = nuevoDU(); cierraModal(); pinta(); aviso(Tx('Cuenta borrada.')); }
};
function trasEntrar() { estadoSin = 'bien'; if (S.curso) { pinta(); aviso(Tx`Hola, ${S.nombre || CTA.usuario}. Tu progreso se guarda en tu cuenta.`); } else pinta(); if (typeof miraDuelos === 'function') miraDuelos().catch(() => { }); }
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-f]'); if (!f || !ENVIA[f.dataset.f]) return; e.preventDefault(); const b = $('button[type=submit]', f), m = $('.fallo-f', f); if (b.disabled) return; m.hidden = true; b.disabled = true; b.setAttribute('aria-busy', 'true');
  try { await ENVIA[f.dataset.f](f); } catch (x) { if (!x.cod) console.error(x); if (f.isConnected) { m.textContent = txErr(x); m.hidden = false; } else aviso(txErr(x)); } finally { b.disabled = false; b.removeAttribute('aria-busy'); }
});
document.addEventListener('change', e => { if (e.target.id === 'cver') $$('#modal input[name=cclave],#modal input[name=cvieja]').forEach(x => { x.type = e.target.checked ? 'text' : 'password'; }); });
const haceS = () => { const m = CTA?.cuando ? Math.floor((Date.now() - CTA.cuando) / 60000) : null; return m === null ? Tx('Todavía sin guardar') : m < 1 ? Tx('Guardado hace un momento') : m < 60 ? Tx`Guardado hace ${m} min` : Tx`Guardado el ${new Date(CTA.cuando).toLocaleDateString()}`; };
const txEstado = () => CTA?.caducada || estadoSin === 'sesion' ? [ERR.sesion, 'circle-alert'] : estadoSin === 'red' ? [Tx('Sin conexión. Se guardará en cuanto vuelva.'), 'circle-alert'] : estadoSin === 'fallo' ? [ERR.fallo, 'circle-alert'] : [haceS(), 'circle-check'];
function pintaCta() { const p = $('#estcta'); if (!p) return; const [t, i] = txEstado(); p.innerHTML = ic(i) + `<span>${t}</span>`; $('#centra')?.toggleAttribute('hidden', !CTA?.caducada); }
function vCuenta() {
  if (!CTA) return `<div class="rejilla dos"><section class="panel ancho cta-n"><div class="cta-g">${gatoSuelto('feliz', 'g-vivo')}</div><div><h2>${Tx`Tu progreso, en todos tus aparatos`}</h2><p>${Tx`Con una cuenta, lo que estudias en el móvil aparece en el ordenador, y puedes retar a tus amigos. Es gratis y opcional.`}</p><div class="s-acc iz"><button class="bt pri" data-a="ctaform" data-v="crear">${Tx`Crear una cuenta`}</button><button class="bt sec" data-a="ctaform" data-v="entrar">${Tx`Ya tengo cuenta`}</button></div></div></section>${privCta()}</div>`;
  const d = S.du || {};
  return `<div class="rejilla dos"><section class="panel"><div class="cta-yo"><span class="avatar">${gato('normal')}</span><div><h2>${esc(S.nombre || CTA.usuario)}</h2><p class="tr">@${esc(CTA.usuario)}</p></div></div><p id="estcta" class="est-c" role="status">${ic(txEstado()[1])}<span>${txEstado()[0]}</span></p><div class="s-acc iz"><button class="bt pri" id="centra" data-a="ctaform" data-v="entrar" ${CTA.caducada ? '' : 'hidden'}>${Tx`Volver a entrar`}</button><button class="bt sec" data-a="ctasin">${ic('rotate-ccw')}${Tx`Guardar ahora`}</button><button class="bt sec" data-a="invita">${ic('users-round')}${Tx`Invitar a un amigo`}</button></div></section>
  <section class="panel"><h2>${Tx`Tus duelos`}</h2>${trio([[d.g || 0, Tx('ganados')], [d.e || 0, Tx('empatados')], [d.p || 0, Tx('perdidos')]])}<a class="bt sec" href="#/duelos">${ic('swords')}${Tx`Ir a los duelos`}</a></section>
  <section class="panel"><h2>${Tx`Seguridad`}</h2><div class="s-acc iz"><button class="bt sec" data-a="ctaform" data-v="clave">${Tx`Cambiar la contraseña`}</button><button class="bt sec" data-a="ctasale">${Tx`Cerrar sesión`}</button></div><p class="tr">${Tx`Al cerrar sesión, este aparato se queda limpio y tu progreso sigue en la cuenta.`}</p><button class="bt peligro" data-a="ctaform" data-v="borrar">${ic('trash-2')}${Tx`Borrar la cuenta`}</button></section>${privCta()}</div>`;
}
const privCta = () => `<section class="panel"><h2>${Tx`Qué se guarda`}</h2><p>${Tx`Tu usuario, la contraseña cifrada, el nombre que elijas, tu progreso y tus duelos. No pedimos correo ni ponemos publicidad.`}</p><p class="tr">${Tx`Tus amigos ven tu nombre, tu gato, tus puntos, tu racha y tu nivel. Nadie más.`}</p></section>`;
const ACCTA = {
  ctaform: b => abreCta(b.dataset.v), ctasin: async b => { b.disabled = true; const r = await sincro(); b.disabled = false; aviso(r ? Tx('Progreso guardado en tu cuenta.') : txEstado()[0]); },
  ctasale: () => pregunta(Tx('Cerrar sesión'), Tx('Este aparato se queda limpio. Tu progreso sigue en tu cuenta.'), Tx('Cerrar sesión'), () => sale()),
  invita: () => comparteEnlace('amigo/' + CTA.usuario, Tx`Aprende lenguas conmigo en LinguaViva. Mi usuario es ${CTA.usuario}`)
};
