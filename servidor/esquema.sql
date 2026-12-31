-- LinguaViva: cuentas, amigos y duelos.
-- Las tablas viven en un esquema que la API no enseña. La web solo puede llamar a las funciones de abajo,
-- y todas miran auth.uid() antes de hacer nada.
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create table privado.perfiles (
  id uuid primary key references auth.users on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9_]{3,20}$'),
  nombre text not null default '' check (char_length(nombre) <= 40),
  gato jsonb not null default '{}' check (pg_column_size(gato) < 1000),
  codigo text not null, creado timestamptz not null default now(), visto timestamptz not null default now(),
  xp int not null default 0, racha int not null default 0, sem date, sem_xp int not null default 0,
  palabras int not null default 0, medallas int not null default 0, curso text, niveles jsonb not null default '{}');
create table privado.progreso (
  id uuid primary key references privado.perfiles on delete cascade,
  datos jsonb not null, rev int not null default 1, actualizado timestamptz not null default now());
create table privado.amistades (
  a uuid not null references privado.perfiles on delete cascade, b uuid not null references privado.perfiles on delete cascade,
  de uuid not null, ok boolean not null default false, creado timestamptz not null default now(),
  primary key (a, b), check (a < b));
create index on privado.amistades (b);
create table privado.bloqueos (
  quien uuid not null references privado.perfiles on delete cascade, a_quien uuid not null references privado.perfiles on delete cascade,
  primary key (quien, a_quien));
create index on privado.bloqueos (a_quien);
create table privado.duelos (
  id uuid primary key default gen_random_uuid(), codigo text not null unique,
  creador uuid references privado.perfiles on delete set null,
  regla text not null check (regla in ('diez', 'minuto', 'vidas', 'cuerda')),
  tema text not null check (tema in ('mixto', 'palabras', 'oido', 'gramatica', 'cultas')),
  curso text not null check (curso in ('it', 'arn', 'ca', 'arg', 'cas')), nivel text not null check (nivel in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  vivo boolean not null, equipos boolean not null, maximo int not null check (maximo between 2 and 8), preguntas jsonb not null,
  estado text not null check (estado in ('espera', 'juego', 'fin', 'nulo')),
  empieza timestamptz, caduca timestamptz not null, creado timestamptz not null default now());
create index on privado.duelos (creador);
create table privado.jugadores (
  duelo uuid not null references privado.duelos on delete cascade, jugador uuid not null references privado.perfiles on delete cascade,
  equipo int not null default 0, entra timestamptz not null default clock_timestamp(), acepta boolean not null default false,
  i int not null default 0, ok int not null default 0, puntos int not null default 0, serie int not null default 0, vidas int not null default 3,
  ini timestamptz, ult timestamptz, fin timestamptz, visto timestamptz not null default now(),
  puesto int, resultado text, cobrado boolean not null default false, primary key (duelo, jugador));
create index on privado.jugadores (jugador);
create table privado.intentos (clave text not null, cuando timestamptz not null default now());
create index on privado.intentos (clave, cuando);
alter table privado.perfiles enable row level security; alter table privado.progreso enable row level security;
alter table privado.amistades enable row level security; alter table privado.bloqueos enable row level security;
alter table privado.duelos enable row level security; alter table privado.jugadores enable row level security;
alter table privado.intentos enable row level security;

-- ---------- ayudas internas ----------
create function privado.yo() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists (select 1 from privado.perfiles where id = u) then raise exception 'sin_cuenta'; end if;
  return u;
end $$;
create function privado.busca(p text) returns uuid language sql stable security definer set search_path = '' as
$$ select id from privado.perfiles where usuario = lower(trim(p)) $$;
create function privado.amigos(x uuid, y uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from privado.amistades where a = least(x, y) and b = greatest(x, y) and ok) $$;
create function privado.bloqueado(x uuid, y uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from privado.bloqueos where (quien = x and a_quien = y) or (quien = y and a_quien = x)) $$;

-- cierra un duelo: puestos, ganadores y empates
create function privado.cierra(d uuid) returns void language plpgsql security definer set search_path = '' as $$
declare n int; q privado.duelos;
begin
  select * into q from privado.duelos where id = d for update;
  if q.estado not in ('espera', 'juego') then return; end if;
  select count(*) into n from privado.jugadores where duelo = d and ini is not null;
  if n < 2 or (q.equipos and (select count(distinct equipo) from privado.jugadores where duelo = d and ini is not null) < 2) then
    update privado.duelos set estado = 'nulo' where id = d; return;
  end if;
  update privado.jugadores set fin = coalesce(fin, now()) where duelo = d and ini is not null;
  if q.equipos then
    with e as (select equipo, avg(puntos) m from privado.jugadores where duelo = d and ini is not null group by equipo),
         r as (select equipo, rank() over (order by m desc) p, count(*) over (partition by m) c from e)
    update privado.jugadores j set puesto = r.p, resultado = case when r.c > 1 then 'e' when r.p = 1 then 'g' else 'p' end
      from r where j.duelo = d and j.equipo = r.equipo and j.ini is not null;
  else
    with r as (select jugador, rank() over (order by puntos desc) p, count(*) over (partition by puntos) c from privado.jugadores where duelo = d and ini is not null)
    update privado.jugadores j set puesto = r.p, resultado = case when r.p = 1 and r.c > 1 then 'e' when r.p = 1 then 'g' else 'p' end
      from r where j.duelo = d and j.jugador = r.jugador;
  end if;
  update privado.duelos set estado = 'fin' where id = d;
end $$;

-- pone al día un duelo: gente que se ha ido, tiempo agotado, todos acabados
create function privado.repasa(d uuid) returns void language plpgsql security definer set search_path = '' as $$
declare q privado.duelos;
begin
  select * into q from privado.duelos where id = d for update;
  if q.estado not in ('espera', 'juego') then return; end if;
  if q.regla = 'minuto' then update privado.jugadores set fin = ini + interval '60 seconds' where duelo = d and fin is null and ini < now() - interval '61 seconds'; end if;
  if q.vivo and q.estado = 'juego' then
    update privado.jugadores set fin = now() where duelo = d and fin is null and visto < now() - interval '30 seconds' and q.empieza < now() - interval '30 seconds';
    if q.regla = 'cuerda' and (now() > q.empieza + interval '3 minutes' or exists (select 1 from privado.jugadores where duelo = d and fin is not null)
      or (select max(ok) - min(ok) from privado.jugadores where duelo = d and ini is not null) >= 5) then perform privado.cierra(d); return; end if;
  end if;
  -- tres vidas en directo: si solo queda uno en pie y ya va por delante, ha ganado
  if q.vivo and q.estado = 'juego' and q.regla = 'vidas' and not q.equipos and (select count(*) from privado.jugadores where duelo = d and fin is null) = 1
     and (select puntos from privado.jugadores where duelo = d and fin is null) > (select coalesce(max(puntos), 0) from privado.jugadores where duelo = d and fin is not null) then
    update privado.jugadores set fin = now() where duelo = d and fin is null; end if;
  if q.caduca < now() then perform privado.cierra(d); return; end if;
  if q.estado = 'juego' and not exists (select 1 from privado.jugadores where duelo = d and fin is null)
     and (select count(*) from privado.jugadores where duelo = d) >= (case when q.vivo then 1 else q.maximo end) then perform privado.cierra(d); end if;
end $$;

-- lo que se ve de un duelo
create function privado.ficha(d uuid, u uuid, con boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', q.id, 'codigo', q.codigo, 'regla', q.regla, 'tema', q.tema, 'curso', q.curso, 'nivel', q.nivel, 'vivo', q.vivo, 'equipos', q.equipos,
    'maximo', q.maximo, 'estado', q.estado, 'mio', q.creador = u, 'ahora', (extract(epoch from clock_timestamp()) * 1000)::bigint,
    'empieza', (extract(epoch from q.empieza) * 1000)::bigint, 'caduca', (extract(epoch from q.caduca) * 1000)::bigint, 'creado', (extract(epoch from q.creado) * 1000)::bigint,
    'total', jsonb_array_length(q.preguntas),
    'jugadores', (select jsonb_agg(jsonb_build_object('usuario', p.usuario, 'nombre', p.nombre, 'gato', p.gato, 'yo', j.jugador = u, 'equipo', j.equipo, 'acepta', j.acepta,
       'i', j.i, 'ok', j.ok, 'puntos', j.puntos, 'vidas', j.vidas, 'empezado', j.ini is not null, 'ini', (extract(epoch from j.ini) * 1000)::bigint, 'acabado', j.fin is not null,
       'puesto', j.puesto, 'resultado', j.resultado, 'cobrado', case when j.jugador = u then j.cobrado end) order by j.entra)
       from privado.jugadores j join privado.perfiles p on p.id = j.jugador where j.duelo = q.id))
    || case when con and exists (select 1 from privado.jugadores j where j.duelo = q.id and j.jugador = u and j.ini is not null) then jsonb_build_object('preguntas', q.preguntas) else '{}' end
  from privado.duelos q where q.id = d $$;

-- ---------- perfil y progreso ----------
create function public.mi_perfil() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo();
begin
  update privado.perfiles set visto = now() where id = u;
  return (select jsonb_build_object('usuario', usuario, 'nombre', nombre, 'gato', gato, 'creado', creado, 'rev', (select rev from privado.progreso where id = u),
    'duelos', (select jsonb_build_object('g', count(*) filter (where resultado = 'g'), 'p', count(*) filter (where resultado = 'p'), 'e', count(*) filter (where resultado = 'e')) from privado.jugadores where jugador = u))
    from privado.perfiles where id = u);
end $$;
create function public.editar_perfil(p_nombre text, p_gato jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo();
begin update privado.perfiles set nombre = left(trim(coalesce(p_nombre, '')), 40), gato = coalesce(p_gato, '{}') where id = u; end $$;
create function public.cargar_progreso() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := privado.yo();
begin return (select jsonb_build_object('datos', datos, 'rev', rev) from privado.progreso where id = u); end $$;
-- guarda solo si nadie ha guardado antes desde otro aparato; si no, devuelve lo que hay para juntarlo
create function public.guardar_progreso(p_datos jsonb, p_rev int, p_res jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); q privado.progreso;
begin
  if jsonb_typeof(p_datos) <> 'object' or p_datos->>'v' <> '1' or octet_length(p_datos::text) > 3000000 then raise exception 'datos_mal'; end if;
  insert into privado.progreso (id, datos) values (u, p_datos) on conflict (id) do nothing;
  if not found then
    select * into q from privado.progreso where id = u for update;
    if q.rev <> coalesce(p_rev, -1) then return jsonb_build_object('conflicto', true, 'datos', q.datos, 'rev', q.rev); end if;
    update privado.progreso set datos = p_datos, rev = rev + 1, actualizado = now() where id = u;
  end if;
  update privado.perfiles set visto = now(), xp = least(greatest((p_res->>'xp')::int, 0), 10000000), racha = least(greatest((p_res->>'racha')::int, 0), 20000),
    sem = (p_res->>'sem')::date, sem_xp = least(greatest((p_res->>'sem_xp')::int, 0), 200000), palabras = least(greatest((p_res->>'palabras')::int, 0), 20000),
    medallas = least(greatest((p_res->>'medallas')::int, 0), 200), curso = left(p_res->>'curso', 3), niveles = case when pg_column_size(p_res->'niveles') < 500 then coalesce(p_res->'niveles', '{}') else '{}' end where id = u;
  return jsonb_build_object('rev', (select rev from privado.progreso where id = u));
end $$;

-- ---------- amigos ----------
create function public.mis_amigos() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := privado.yo();
begin
  return jsonb_build_object(
    'amigos', coalesce((select jsonb_agg(jsonb_build_object('usuario', p.usuario, 'nombre', p.nombre, 'gato', p.gato, 'xp', p.xp, 'racha', p.racha, 'sem', p.sem, 'sem_xp', p.sem_xp,
        'palabras', p.palabras, 'medallas', p.medallas, 'curso', p.curso, 'niveles', p.niveles, 'visto', p.visto,
        'gano', (select count(*) from privado.jugadores x join privado.jugadores y using (duelo) where x.jugador = u and y.jugador = p.id and x.resultado is not null and x.puesto < y.puesto),
        'pierdo', (select count(*) from privado.jugadores x join privado.jugadores y using (duelo) where x.jugador = u and y.jugador = p.id and x.resultado is not null and x.puesto > y.puesto)) order by p.usuario)
      from privado.amistades m join privado.perfiles p on p.id = case when m.a = u then m.b else m.a end where m.ok and u in (m.a, m.b)), '[]'),
    'piden', coalesce((select jsonb_agg(jsonb_build_object('usuario', p.usuario, 'nombre', p.nombre, 'gato', p.gato)) from privado.amistades m join privado.perfiles p on p.id = m.de where not m.ok and m.de <> u and u in (m.a, m.b)), '[]'),
    'pedidos', coalesce((select jsonb_agg(jsonb_build_object('usuario', p.usuario, 'nombre', p.nombre, 'gato', p.gato)) from privado.amistades m join privado.perfiles p on p.id = case when m.a = u then m.b else m.a end where not m.ok and m.de = u), '[]'),
    'bloqueados', coalesce((select jsonb_agg(p.usuario) from privado.bloqueos b join privado.perfiles p on p.id = b.a_quien where b.quien = u), '[]'));
end $$;
create function public.pedir_amistad(p_usuario text) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); o uuid := privado.busca(p_usuario); m privado.amistades;
begin
  if o = u then raise exception 'eres_tu'; end if;
  if o is null or privado.bloqueado(u, o) then raise exception 'no_existe'; end if;
  if (select count(*) from privado.amistades where de = u and not ok) >= 50 or (select count(*) from privado.amistades where u in (a, b)) >= 200 then raise exception 'demasiados'; end if;
  insert into privado.amistades (a, b, de) values (least(u, o), greatest(u, o), u) on conflict do nothing;
  select * into m from privado.amistades where a = least(u, o) and b = greatest(u, o) for update;
  if m.ok then return 'ya'; end if;
  if m.de = o then update privado.amistades set ok = true where a = m.a and b = m.b; return 'amigos'; end if;
  return 'pedido';
end $$;
create function public.responder_amistad(p_usuario text, p_si boolean) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); o uuid := privado.busca(p_usuario);
begin
  if p_si then update privado.amistades set ok = true where a = least(u, o) and b = greatest(u, o) and de = o;
  else delete from privado.amistades where a = least(u, o) and b = greatest(u, o); end if;
end $$;
create function public.bloquear(p_usuario text, p_si boolean) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); o uuid := privado.busca(p_usuario);
begin
  if o is null or o = u then return; end if;
  if p_si then insert into privado.bloqueos values (u, o) on conflict do nothing; delete from privado.amistades where a = least(u, o) and b = greatest(u, o);
  else delete from privado.bloqueos where quien = u and a_quien = o; end if;
end $$;

-- ---------- duelos ----------
create function public.crear_duelo(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); d uuid; c text; n int := jsonb_array_length(p->'preguntas'); r text; o uuid; viv boolean := (p->>'vivo')::boolean; mx int := (p->>'maximo')::int; eq boolean := (p->>'equipos')::boolean; k int := 0; x jsonb;
begin
  if (select count(*) from privado.duelos where creador = u and estado in ('espera', 'juego') and caduca > now()) >= 20 then raise exception 'demasiados'; end if;
  if n <> (case when p->>'regla' = 'diez' then 10 else 60 end) or octet_length((p->'preguntas')::text) > 30000 then raise exception 'datos_mal'; end if;
  for x in select jsonb_array_elements(p->'preguntas') loop
    if jsonb_typeof(x->'o') <> 'array' or jsonb_array_length(x->'o') not between 2 and 4 or (x->>'r')::int not between 0 and jsonb_array_length(x->'o') - 1 then raise exception 'datos_mal'; end if;
  end loop;
  if p->>'regla' = 'cuerda' and not (viv and mx = 2) or eq and mx < 4 then raise exception 'datos_mal'; end if;
  if jsonb_array_length(coalesce(p->'rivales', '[]')) > mx - 1 then raise exception 'datos_mal'; end if;
  loop
    select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 31), 1), '') into c from generate_series(1, 6) g where g > 0;
    exit when not exists (select 1 from privado.duelos where codigo = c);
  end loop;
  insert into privado.duelos (codigo, creador, regla, tema, curso, nivel, vivo, equipos, maximo, preguntas, estado, caduca)
    values (c, u, p->>'regla', p->>'tema', p->>'curso', p->>'nivel', viv, eq, mx, p->'preguntas', case when viv then 'espera' else 'juego' end, now() + case when viv then interval '30 minutes' else interval '3 days' end) returning id into d;
  insert into privado.jugadores (duelo, jugador, acepta) values (d, u, true);
  for r in select jsonb_array_elements_text(coalesce(p->'rivales', '[]')) loop
    o := privado.busca(r); k := k + 1;
    if o is null or o = u or not privado.amigos(u, o) then raise exception 'no_amigo'; end if;
    insert into privado.jugadores (duelo, jugador, equipo) values (d, o, case when eq then k % 2 else 0 end);
  end loop;
  return privado.ficha(d, u, true);
end $$;
create function public.unirse_duelo(p_codigo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); q privado.duelos; n int;
begin
  if (select count(*) from privado.intentos where clave = 'unir:' || u and cuando > now() - interval '10 minutes') >= 30 then raise exception 'demasiados'; end if;
  insert into privado.intentos values ('unir:' || u);
  select * into q from privado.duelos where codigo = upper(trim(p_codigo)) for update;
  if q.id is null then raise exception 'no_existe'; end if;
  perform privado.repasa(q.id); select * into q from privado.duelos where id = q.id;
  if exists (select 1 from privado.jugadores where duelo = q.id and jugador = u) then
    update privado.jugadores set acepta = true, visto = now() where duelo = q.id and jugador = u; return privado.ficha(q.id, u, true);
  end if;
  if q.creador is null or privado.bloqueado(u, q.creador) then raise exception 'no_existe'; end if;
  if q.estado not in ('espera', 'juego') or (q.vivo and q.estado = 'juego') then raise exception 'empezado'; end if;
  select count(*) into n from privado.jugadores where duelo = q.id;
  if n >= q.maximo then raise exception 'lleno'; end if;
  insert into privado.jugadores (duelo, jugador, acepta, equipo) values (q.id, u, true, case when q.equipos and (select count(*) filter (where equipo = 0) > count(*) filter (where equipo = 1) from privado.jugadores where duelo = q.id) then 1 else 0 end);
  return privado.ficha(q.id, u, true);
end $$;
create function public.salir_duelo(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); q privado.duelos; j privado.jugadores;
begin
  select * into q from privado.duelos where id = p_id for update; select * into j from privado.jugadores where duelo = p_id and jugador = u;
  if j.jugador is null or q.estado not in ('espera', 'juego') then return; end if;
  if j.ini is not null then update privado.jugadores set fin = coalesce(fin, now()) where duelo = p_id and jugador = u; perform privado.repasa(p_id); return; end if;
  if q.creador = u or q.maximo = 2 then update privado.duelos set estado = 'nulo' where id = p_id; return; end if;
  delete from privado.jugadores where duelo = p_id and jugador = u;
end $$;
-- una partida sin prisa se puede dar por terminada antes de los tres días
create function public.cerrar_duelo(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo();
begin
  if exists (select 1 from privado.duelos where id = p_id and creador = u and not vivo and estado = 'juego') then perform privado.cierra(p_id); end if;
end $$;
-- en directo lo arranca quien lo creó, para todos a la vez; si no, cada cual empieza cuando quiere
create function public.empezar_duelo(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); q privado.duelos;
begin
  perform privado.repasa(p_id); select * into q from privado.duelos where id = p_id for update;
  if not exists (select 1 from privado.jugadores where duelo = p_id and jugador = u) then raise exception 'no_existe'; end if;
  if q.vivo then
    if q.estado = 'espera' and q.creador = u then
      delete from privado.jugadores where duelo = p_id and not acepta;
      if (select count(*) from privado.jugadores where duelo = p_id) < 2 then raise exception 'solo'; end if;
      if q.equipos then
        if (select count(*) from privado.jugadores where duelo = p_id) < 4 then raise exception 'pocos'; end if;
        with r as (select jugador, row_number() over (order by entra) n from privado.jugadores where duelo = p_id) update privado.jugadores j set equipo = r.n % 2 from r where j.duelo = p_id and j.jugador = r.jugador;
      end if;
      update privado.duelos set estado = 'juego', empieza = now() + interval '4 seconds', caduca = now() + interval '8 minutes' where id = p_id;
      update privado.jugadores set ini = now() + interval '4 seconds', visto = now() where duelo = p_id;
    end if;
  elsif q.estado = 'juego' then
    update privado.jugadores set acepta = true, ini = coalesce(ini, now() + interval '3 seconds') where duelo = p_id and jugador = u;
  end if;
  return privado.ficha(p_id, u, true);
end $$;
create function public.estado_duelo(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo();
begin
  update privado.jugadores set visto = now() where duelo = p_id and jugador = u;
  if not found then raise exception 'no_existe'; end if;
  perform privado.repasa(p_id); return privado.ficha(p_id, u, false);
end $$;
-- el servidor corrige, cuenta el tiempo y reparte los puntos
create function public.responder_duelo(p_id uuid, p_i int, p_op int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); q privado.duelos; j privado.jugadores; t numeric; r int; bien boolean; g int := 0; acaba boolean := false;
begin
  select * into q from privado.duelos where id = p_id for update; select * into j from privado.jugadores where duelo = p_id and jugador = u for update;
  if j.jugador is null then raise exception 'no_existe'; end if;
  if q.estado <> 'juego' or j.fin is not null or j.ini is null or now() < j.ini - interval '1 second' or p_i <> j.i then return jsonb_build_object('fuera', true, 'i', j.i, 'acabado', j.fin is not null or q.estado <> 'juego'); end if;
  t := greatest(0, extract(epoch from now() - greatest(j.ini, coalesce(j.ult, j.ini)))); r := (q.preguntas->p_i->>'r')::int; bien := p_op = r;
  if q.regla = 'minuto' and now() > j.ini + interval '62 seconds' then bien := false; acaba := true;
  else
    if q.regla in ('diez', 'vidas') and t > 23 then bien := false; end if;
    if bien then g := 100 + case when q.regla in ('diez', 'vidas') then greatest(0, 50 - floor(greatest(0, t - 1) * 4)::int) + least(j.serie, 5) * 10 else 0 end;
    elsif q.regla = 'minuto' then g := -least(50, j.puntos); end if;
    update privado.jugadores set i = i + 1, ok = ok + bien::int, puntos = puntos + g, serie = case when bien then serie + 1 else 0 end,
      vidas = vidas - case when q.regla = 'vidas' and not bien then 1 else 0 end, ult = now(), visto = now() where duelo = p_id and jugador = u returning * into j;
    acaba := j.i >= jsonb_array_length(q.preguntas) or (q.regla = 'vidas' and j.vidas <= 0);
  end if;
  if acaba then update privado.jugadores set fin = now() where duelo = p_id and jugador = u; end if;
  if acaba or q.regla = 'cuerda' then perform privado.repasa(p_id); end if;
  return jsonb_build_object('bien', bien, 'r', r, 'gana', g, 'puntos', j.puntos, 'ok', j.ok, 'vidas', j.vidas, 'i', j.i, 'acabado', acaba or (select estado from privado.duelos where id = p_id) <> 'juego');
end $$;
create function public.mis_duelos() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); d uuid;
begin
  for d in select q.id from privado.duelos q join privado.jugadores j on j.duelo = q.id where j.jugador = u and q.estado in ('espera', 'juego') and (q.caduca < now() or q.vivo) loop perform privado.repasa(d); end loop;
  return coalesce((select jsonb_agg(privado.ficha(x.id, u, false) order by x.creado desc) from (select q.id, q.creado from privado.duelos q join privado.jugadores j on j.duelo = q.id
    where j.jugador = u and (q.estado <> 'nulo') order by q.creado desc limit 30) x), '[]');
end $$;
-- el premio de un duelo se cobra una sola vez, desde cualquier aparato
create function public.cobrar_duelo(p_id uuid) returns int language plpgsql security definer set search_path = '' as $$
declare u uuid := privado.yo(); j privado.jugadores;
begin
  update privado.jugadores set cobrado = true where duelo = p_id and jugador = u and resultado is not null and not cobrado returning * into j;
  if not found then return 0; end if;
  return case j.resultado when 'g' then 30 when 'e' then 20 else 10 end + least(j.ok, 20);
end $$;

-- ---------- solo para la función «cuenta» del servidor ----------
create function public.srv_intento(p_clave text, p_max int, p_min int) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from privado.intentos where cuando < now() - interval '1 day';
  if (select count(*) from privado.intentos where clave = p_clave and cuando > now() - make_interval(mins => p_min)) >= p_max then return false; end if;
  insert into privado.intentos values (p_clave); return true;
end $$;
create function public.srv_alta(p_id uuid, p_usuario text, p_nombre text, p_codigo text) returns void language sql security definer set search_path = '' as
$$ insert into privado.perfiles (id, usuario, nombre, codigo) values (p_id, p_usuario, left(trim(coalesce(p_nombre, '')), 40), p_codigo) $$;
create function public.srv_usuario(p_usuario text) returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('id', id, 'codigo', codigo) from privado.perfiles where usuario = p_usuario $$;
create function public.srv_codigo(p_id uuid, p_codigo text) returns void language sql security definer set search_path = '' as
$$ update privado.perfiles set codigo = p_codigo where id = p_id $$;

-- un duelo del que ya no queda nadie (cuentas borradas) no se guarda
create function privado.sin_nadie() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from privado.duelos d where d.id = old.duelo and not exists (select 1 from privado.jugadores j where j.duelo = d.id);
  return null;
end $$;
create trigger sin_nadie after delete on privado.jugadores for each row execute function privado.sin_nadie();

-- ---------- permisos ----------
revoke execute on all functions in schema privado from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.mi_perfil(), public.editar_perfil(text, jsonb), public.cargar_progreso(), public.guardar_progreso(jsonb, int, jsonb),
  public.mis_amigos(), public.pedir_amistad(text), public.responder_amistad(text, boolean), public.bloquear(text, boolean),
  public.crear_duelo(jsonb), public.unirse_duelo(text), public.salir_duelo(uuid), public.cerrar_duelo(uuid), public.empezar_duelo(uuid), public.estado_duelo(uuid),
  public.responder_duelo(uuid, int, int), public.mis_duelos(), public.cobrar_duelo(uuid) to authenticated;
grant execute on function public.srv_intento(text, int, int), public.srv_alta(uuid, text, text, text), public.srv_usuario(text), public.srv_codigo(uuid, text) to service_role;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
