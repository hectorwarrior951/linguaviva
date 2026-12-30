'use strict';
/* Duelos: contra el gato, contra un amigo o en grupo. El servidor corrige, cuenta el tiempo y reparte los puntos.
   Cada pregunta viaja como claves de palabra, y cada cual la ve en el idioma de su web. */
const REGLAS = [['diez', 'zap', Tx('Relámpago'), Tx('Diez preguntas. Cuanto antes aciertas, más puntos')], ['minuto', 'timer', Tx('Un minuto'), Tx('Todas las que puedas en 60 segundos. Fallar resta')], ['vidas', 'heart', Tx('Tres vidas'), Tx('Aguanta más que nadie sin fallar tres veces')], ['cuerda', 'waves', Tx('Tira de la barca'), Tx('Cada acierto la acerca a tu orilla. Gana quien saque cinco de ventaja')]];
const TEMAS = [['mixto', Tx('De todo')], ['palabras', Tx('Palabras')], ['gramatica', Tx('Gramática')], ['oido', Tx('Oído')], ['cultas', Tx('Palabras cultas')]];
const GATOS = [['cria', Tx('Gatito'), .5, [3.5, 8]], ['casa', Tx('Gato de río'), .75, [2.5, 6]], ['lince', Tx('Lince'), .93, [1.6, 3.6]]];
const nuevoDU = () => ({ con: 'gato', gato: 'casa', regla: 'diez', tema: 'mixto', nivel: null, vivo: true, maximo: 4, equipos: false, lista: null, amigos: null, cuando: 0, fallo: null });
let DU = nuevoDU();
const deLista = (L, k) => L.find(x => x[0] === k) || L[0];
const ropaDe = p => Object.fromEntries(Object.entries(p && typeof p === 'object' ? p : {}).filter(([z, v]) => ZONA[z] && Object.hasOwn(PRENDA, v) && PRENDA[v][1] === z).map(([z, v]) => [z, PRENDA[v][4]]));
const caraDe = (j, m = 'normal') => `<svg class="gato" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" fill="${j.bot ? '#5c2478' : '#12343b'}"/>${gatoDibujo(m, j.yo && !j.usuario ? undefined : ropaDe(j.gato))}</svg>`;
const nomDe = j => j.yo ? Tx('Tú') : j.nombre || j.usuario;

/* ---------- preguntas ---------- */
const enTodas = w => ['es', ...FORMAS].map(x => norma(String(x === 'es' ? w.es : w.m && w.m[x] || (w[x] ? w[x][0] : ''))));
const chocan = (a, b) => { const x = enTodas(a), y = enTodas(b); return x.some((t, i) => t && t === y[i]); };
function claves4(k, pool, n, choca = chocan) { const w = palabra(k), o = [k]; for (const x of [...baraja(pool.filter(x => palabra(x).cat === w.cat)), ...baraja(pool)]) { if (o.length > n) break; if (!o.includes(x) && !o.some(y => choca(palabra(x), palabra(y)))) o.push(x); } return o; }
const pregK = (g, k, o) => { const b = baraja(o); return { g, k, o: b, r: b.indexOf(o[0]) }; };
/* solo entra la gramática que tiene las mismas opciones en las dos variedades del catalán */
const gramD = (l, n) => U.filter(u => u.nivel === n).flatMap(u => LV.g[l][u.n - 1].Q.map((q, j) => [u.n, j, q]).filter(([g, j, q]) => { const c = x => x && x[0] === 'q' ? (x[1].match(/\[([^\]]+)\]/) || ['', ''])[1].split('/').length : 0, a = c(q); return a > 1 && a < 5 && (l !== 'ca' || c(LV.g.va[g - 1].Q[j]) === a); }).map(([g, j, q]) => [`${g}.${j}`, q[1].match(/\[([^\]]+)\]/)[1].split('/').length]));
const cultasD = l => ksCultas(l).filter(k => l !== 'ca' || BAS[k].va);
function haceTanda(l, regla, tm, niv) {
  const n = regla === 'diez' ? 10 : 60, pool = U.filter(u => u.nivel === niv).flatMap(u => u.w.map((_, i) => u.n + '.' + i)), dist = pool.filter(k => norma(palabra(k)[l][0]) !== norma(palabra(k).es)), C2 = cultasD(l), r = [];
  const saca = (a, m) => { const q = []; while (q.length < m && a.length) q.push(...baraja(a)); return q.slice(0, m); }, pal = m => saca(dist.length > 20 ? dist : pool, m).map((k, i) => pregK(i % 2 ? 'co' : 'si', k, claves4(k, pool, 3)));
  const gr = m => saca(gramD(l, niv), m).map(([k, c]) => pregK('gr', k, [...Array(c).keys()]));
  const cul = m => saca(C2, m).map((k, i) => { const otra = (a, b) => chocan(a, b) || FORMAS.some(x => a.s[x] && b.s[x] && plano(parteC(a.s[x]).comun.toLowerCase()) === plano(parteC(b.s[x]).comun.toLowerCase())), cerca = C2.filter(x => BAS[x].t === BAS[k].t); return pregK(i % 2 ? 'cg' : 'cs', k, claves4(k, cerca.length > 6 ? cerca : C2, 3, otra)); });
  if (tm === 'palabras') r.push(...pal(n)); else if (tm === 'gramatica') r.push(...gr(n)); else if (tm === 'oido') r.push(...saca(pool, n).map(k => pregK('oi', k, claves4(k, pool, 3)))); else if (tm === 'cultas') r.push(...cul(n));
  else { const p = pal(Math.ceil(n * .6)), g = gr(Math.ceil(n * .4)); r.push(...baraja([...p, ...g]).slice(0, n)); }
  return r;
}
function verP(q, l) {
  if (q.g === 'gr') { const [g, j] = q.k.split('.').map(Number), x = tema(l, g).Q[j], m = x[1].match(/\[([^\]]+)\]/), o = m[1].split('/'), [a, z] = x[1].split(m[0]); return { en: Tx('Elige la forma correcta'), h: `<p class="frase" ${lang(l)}>${esc(a)}<span class="hueco">&nbsp;</span>${esc(z)}</p><p class="tr">${esc(x[2])}</p>`, ops: q.o.map(i => o[i]), ol: l }; }
  const w = palabra(q.k), W = q.o.map(palabra), pre = (t, x) => `<div class="preg"><p ${lang(x)}>${esc(t)}</p></div>`;
  if (q.g === 'si') return { en: Tx('¿Qué significa?'), h: pre(w[l][0], l), ops: W.map(x => sg(x, l)), ol: LS(l) };
  if (q.g === 'co') return { en: Tx`¿Cómo se dice en ${LG[l].en}?`, h: pre(sg(w, l), LS(l)), ops: W.map(x => x[l][0]), ol: l };
  if (q.g === 'oi') return { en: Tx('Escucha y elige lo que oyes'), aud: w[l][0], h: `<div class="altavoces"><button class="bt-aud" data-a="son" data-l="${l}" data-t="${esc(w[l][0])}" aria-label="${Tx`Escuchar`}">${ic('volume-2')}</button></div>`, ops: W.map(x => x[l][0]), ol: l };
  if (q.g === 'cg') return { en: Tx('¿Qué significa?'), h: pre(w[l][0], l), ops: W.map(x => enL(x, UI)), ol: UI };
  const p = fraseC(l, q.k); return { en: Tx('Cambia la palabra marcada por una culta'), h: `<p class="frase" ${lang(l)}>${esc(p.a)}<mark>${esc(p.comun)}</mark>${esc(p.z)}</p>`, ops: W.map(x => x[l][0]), ol: l };
}

/* ---------- un duelo contra el gato: el servidor es este mismo aparato ---------- */
function dueloGato(c) {
  const G = deLista(GATOS, c.gato), Q = haceTanda(cu(S.curso), c.regla, c.tema, c.nivel), t0 = Date.now() + 3500, yo = { yo: true, usuario: '', nombre: S.nombre, equipo: 0 }, bot = { bot: true, usuario: 'gato', nombre: G[1], gato: G[0] === 'lince' ? { cab: 'corona' } : G[0] === 'casa' ? { cuello: 'bufanda' } : {}, equipo: 1 };
  [yo, bot].forEach(j => Object.assign(j, { i: 0, ok: 0, puntos: 0, vidas: 3, serie: 0, ini: t0, ult: t0, acabado: false, empezado: true }));
  const d = { local: true, bot: G[0], regla: c.regla, tema: c.tema, curso: cu(S.curso), nivel: c.nivel, vivo: true, equipos: false, maximo: 2, estado: 'juego', empieza: t0, total: Q.length, preguntas: Q, jugadores: [yo, bot], cfg: { ...c } };
  const cierra = () => { if (d.estado === 'fin') return; d.estado = 'fin'; clearTimeout(d.rel); const a = yo.puntos, b = bot.puntos; yo.puesto = a >= b ? 1 : 2; bot.puesto = b >= a ? 1 : 2; yo.resultado = a > b ? 'g' : a === b ? 'e' : 'p'; bot.resultado = a < b ? 'g' : a === b ? 'e' : 'p'; };
  d.revisa = () => { if (d.regla === 'minuto' && Date.now() > t0 + 60000) yo.acabado = bot.acabado = true; if (d.regla === 'cuerda' && (Math.abs(yo.ok - bot.ok) >= 5 || yo.acabado || bot.acabado || Date.now() > t0 + 180000)) cierra(); if (d.regla === 'vidas' && bot.acabado && yo.puntos > bot.puntos) yo.acabado = true; if (yo.acabado && bot.acabado) cierra(); };
  d.pon = (j, bien) => { const t = Math.max(0, (Date.now() - j.ult) / 1000); j.ult = Date.now(); const g = puntosD(d.regla, bien, t, j); j.i++; j.puntos += g; if (bien) { j.ok++; j.serie++; } else { j.serie = 0; if (d.regla === 'vidas') j.vidas--; } if (j.i >= Q.length || (d.regla === 'vidas' && j.vidas <= 0)) j.acabado = true; d.revisa(); if (j === yo && yo.acabado && d.estado === 'juego') { clearTimeout(d.rel); turnoG(); } return g; };
  const turnoG = () => { const [a, b] = G[3], ms = yo.acabado ? 260 : (a + Math.random() * (b - a)) * 1000; d.rel = setTimeout(() => { if (d.estado !== 'juego' || bot.acabado) return; if (JG?.d === d && !$('#modal').open) d.pon(bot, Math.random() < G[2]); if (JG?.d !== d) return; turnoG(); }, ms); };
  setTimeout(() => { if (JG?.d === d) turnoG(); }, 3500); return d;
}
const puntosD = (regla, bien, t, j) => bien ? 100 + (regla === 'diez' || regla === 'vidas' ? Math.max(0, 50 - Math.floor(Math.max(0, t - 1) * 4)) + Math.min(j.serie, 5) * 10 : 0) : regla === 'minuto' ? -Math.min(50, j.puntos) : 0;

/* ---------- la partida ---------- */
const yoD = d => d.jugadores.find(j => j.yo), otrosD = d => d.jugadores.filter(j => !j.yo);
const ahoraD = j => Date.now() + (j.d.local ? 0 : j.des);
function poneD(j, d) { const y = yoD(j.d), p = j.d.preguntas; const r = Date.now(); j.des = d.ahora - r; j.d = d; if (!d.preguntas) d.preguntas = p; const n = yoD(d); if (y && n && n.i < y.i) Object.assign(n, { i: y.i, ok: y.ok, puntos: y.puntos, vidas: y.vidas, serie: y.serie, acabado: n.acabado || y.acabado }); else if (n) n.serie = y?.serie || 0; }
function abreDuelo(d) { abreJuego({ m: 'duelo', d, des: d.ahora ? d.ahora - Date.now() : 0, cola: [], fase: '', l: vr(d.curso) }); const j = JG; j.cierra = () => { clearTimeout(d.rel); clearTimeout(j.lat); DU.cuando = 0; }; j.lat = 0; late(j); rutaD(); }
/* cada segundo y medio se pregunta al servidor cómo va */
async function late(j) {
  if (JG !== j) return; if (j.d.local) { j.d.revisa(); rutaD(); j.lat = setTimeout(() => late(j), 300); return; }
  const rapido = j.d.vivo || j.fase === 'juega'; if (j.d.estado === 'fin' || j.d.estado === 'nulo') return;
  if (!j.enCola && document.visibilityState === 'visible' && (j.d.vivo || j.fase === 'espera')) { try { const d = await rpc('estado_duelo', { p_id: j.d.id }); if (JG !== j) return; j.malRed = 0; if (!j.enCola) poneD(j, d); if (d.vivo && d.estado === 'juego' && !j.d.preguntas) { const e = await rpc('empezar_duelo', { p_id: d.id }); if (JG !== j) return; j.d.preguntas = e.preguntas; } rutaD(); } catch (e) { if (JG !== j) return; j.malRed = (j.malRed || 0) + 1; if (j.malRed === 3) aviso(txErr(e)); } }
  j.lat = setTimeout(() => late(j), rapido ? 1500 : 5000);
}
/* qué pantalla toca */
function rutaD() {
  const j = JG; if (!j || j.m !== 'duelo' || j.fin) return; const d = j.d, y = yoD(d);
  if (d.estado === 'nulo') { cierraJuego(); aviso(Tx('El duelo se ha cancelado.')); return; }
  if (d.estado === 'fin') { if (j.parado && !j.vista) return; finD(); return; }
  if (d.estado === 'espera' || !y.empezado) { salaD(); return; }
  if (!d.preguntas) return;
  if (y.acabado) { if (!j.parado) esperaD(); return; }
  if (ahoraD(j) < y.ini) { cuentaD(); return; }
  if (j.fase !== 'juega') { j.fase = 'juega'; j.parado = false; clearInterval(j.reloj); j.reloj = setInterval(relojD, 200); preguntaD(); } else marcaD();
}
const cabD = (t, c, pie = '') => { $('#sesion').innerHTML = `<header class="s-cab"><button class="bt-ic" data-a="jsal" aria-label="${Tx`Salir`}">${ic('x')}</button><b class="d-tit">${t}</b><span class="s-num"></span></header><main class="s-cu" id="scu" tabindex="-1"><div class="ej">${c}</div></main><footer class="s-pie" ${pie ? '' : 'hidden'}>${pie}</footer>`; };
const fichaD = d => `<ul class="d-datos"><li>${ic(deLista(REGLAS, d.regla)[1])}${deLista(REGLAS, d.regla)[2]}</li><li>${deLista(TEMAS, d.tema)[1]}</li><li>${LG[d.curso].n} ${d.nivel}</li>${d.equipos ? `<li>${Tx`Por equipos`}</li>` : ''}</ul>`;
function salaD() {
  const j = JG, d = j.d, y = yoD(d), firma = JSON.stringify([d.estado, d.jugadores.map(x => [x.usuario, x.acepta])]); if (j.fase === 'sala' && j.firma === firma) return; j.fase = 'sala'; j.firma = firma;
  const listos = d.jugadores.filter(x => x.acepta).length, min = d.equipos ? 4 : 2;
  if (!d.vivo) { cabD(Tx('Duelo'), `<h1 class="enun">${Tx`¿Preparado?`}</h1>${fichaD(d)}<p>${deLista(REGLAS, d.regla)[3]}.</p><ul class="d-lista">${d.jugadores.map(filaJ).join('')}</ul>${d.mio && d.jugadores.length < d.maximo ? codigoD(d) : ''}`, `<div class="s-acc"><button class="bt pri" data-a="dempieza">${ic('play')}${Tx`Empezar`}</button></div>`); return; }
  cabD(Tx('Sala de espera'), `${fichaD(d)}${d.jugadores.length < d.maximo ? codigoD(d) : ''}<h2>${Tx`${listos} de ${d.maximo} en la sala`}</h2><ul class="d-lista" aria-live="polite">${d.jugadores.map(filaJ).join('')}</ul>${d.mio ? '' : `<p class="tr">${Tx`Empieza cuando lo diga quien ha creado el duelo. No cierres esta pantalla.`}</p>`}`, d.mio ? `<div class="s-acc"><button class="bt pri" data-a="dempieza" ${listos < min ? 'disabled' : ''}>${ic('play')}${listos < min ? Tx('Esperando a los demás') : Tx('Empezar')}</button></div>` : '');
}
const filaJ = x => `<li><span class="d-cara">${caraDe(x)}</span><b>${esc(nomDe(x))}</b><small>${x.acabado ? pl(x.puntos, 'punto') : x.acepta ? Tx('En la sala') : Tx('Invitado')}</small></li>`;
const codigoD = d => `<div class="d-cod"><span>${Tx`Código del duelo`}</span><b>${esc(d.codigo)}</b><button class="bt sec" data-a="dcomparte" data-v="${esc(d.codigo)}">${ic('copy')}${Tx`Enviar el enlace`}</button></div>`;
function cuentaD() { const j = JG, s = Math.max(1, Math.ceil((yoD(j.d).ini - ahoraD(j)) / 1000)); if (j.fase !== 'cuenta') { j.fase = 'cuenta'; cabD(deLista(REGLAS, j.d.regla)[2], `<div class="d-ya">${versusD(j.d)}<p class="d-num" id="dnum" role="status">${s}</p><p>${deLista(REGLAS, j.d.regla)[3]}.</p></div>`); } const n = $('#dnum'); if (n && n.textContent !== String(s)) n.textContent = s; clearTimeout(j.esp); j.esp = setTimeout(() => { if (JG === j) rutaD(); }, 150); }
/* marcador de arriba: dos caras, una barca o la lista del grupo */
function versusD(d) {
  const y = yoD(d), O = otrosD(d); if (d.regla === 'cuerda' && O[0]) { const v = tope(y.ok - O[0].ok, -5, 5); return `<div class="d-rio" role="img" aria-label="${Tx`Vas ${y.ok} a ${O[0].ok}`}"><span class="d-cara">${caraDe(y)}</span><i class="d-agua"><em style="left:${50 - v * 9}%">${ic('ship')}</em></i><span class="d-cara">${caraDe(O[0])}</span></div>`; }
  const m = x => d.regla === 'vidas' ? vidas(x.vidas) : `<small>${x.acabado ? Tx('Ha terminado') : Tx`Pregunta ${Math.min(x.i + 1, d.total)}`}</small>`;
  if (d.jugadores.length === 2) { const c = x => `<div class="${x.yo ? 'yo' : ''}"><span class="d-cara">${caraDe(x)}</span><span><b>${esc(nomDe(x))}</b><strong>${x.puntos}</strong>${m(x)}</span></div>`; return `<div class="d-vs">${c(y)}${O[0] ? c(O[0]) : ''}</div>`; }
  return `<ol class="d-grupo">${[...d.jugadores].sort((a, b) => (b.yo === true) - (a.yo === true) || b.puntos - a.puntos).map(x => `<li class="${x.yo ? 'yo' : ''} ${d.equipos ? 'e' + x.equipo : ''}"><span class="d-cara">${caraDe(x)}</span><b>${esc(nomDe(x))}</b><strong>${x.puntos}</strong></li>`).join('')}</ol>`;
}
function marcaD() { const j = JG, v = $('#dvs'); if (!v) return; const h = versusD(j.d); if (j.hv !== h) { j.hv = h; v.innerHTML = h; } }
const LIM = 20;
function preguntaD() {
  const j = JG, d = j.d, y = yoD(d), q = d.preguntas[y.i]; if (!q || y.acabado) { esperaD(); return; } let e; try { e = verP(q, j.l); if (e.ops.some(o => !o)) throw 0; } catch (x) { cierraJuego(); aviso(Tx('Este duelo usa palabras de una versión más nueva. Recarga la web.')); return; }
  j.e = e; j.q = q; j.parado = false; j.t = ahoraD(j); j.hv = '';
  marco(100, '', `<div id="dvs"></div><h1 class="enun">${esc(e.en)}</h1>${e.h}<div class="ops ${e.ops.some(o => o.length > 22) ? 'largas' : ''}">${e.ops.map((o, i) => `<button class="op" data-a="dop" data-i="${i}" ${lang(e.ol)}><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`); marcaD(); relojD(); if (e.aud) suena(j.l, e.aud);
}
function relojD() {
  const j = JG; if (!j || j.m !== 'duelo' || j.fase !== 'juega') return; const d = j.d, y = yoD(d), b = $('#jbarra i'), n = $('#jder'); if (!b) return; let s, p;
  if (d.regla === 'minuto') { s = Math.max(0, (y.ini + 60000 - ahoraD(j)) / 1000); p = s / 60; if (s <= 0 && !y.acabado) { y.acabado = true; clearTimeout(j.esp); j.parado = false; if (d.local) d.revisa(); rutaD(); return; } }
  else if (d.regla === 'cuerda') { s = Math.max(0, ((d.empieza || y.ini) + 180000 - ahoraD(j)) / 1000); p = s / 180; }
  else { if (j.parado) return; s = Math.max(0, LIM - (ahoraD(j) - j.t) / 1000); p = s / LIM; if (s <= 0) { respondeD(-1); return; } }
  b.style.width = p * 100 + '%'; n.textContent = `${Math.ceil(s)} s`; $('#jbarra').classList.toggle('prisa', p < .25);
}
function respondeD(i) {
  const j = JG; if (!j || j.m !== 'duelo' || j.parado || j.fase !== 'juega') return; const d = j.d, y = yoD(d), q = j.q, bien = i === q.r, n = y.i; if (y.acabado) return; j.parado = true; j.vista = false;
  apunta(bien, /^\d+\.\d+$/.test(q.k) && q.g !== 'gr' || q.k.startsWith('cu:') ? q.k : null); const de = $$('#scu .op'); de.forEach((b, x) => { b.disabled = true; if (x === q.r) b.classList.add('bien'); else if (x === i) b.classList.add('mal'); }); { const h = $('#scu .hueco'); if (h) { h.textContent = j.e.ops[q.r]; h.classList.add('lleno'); } }
  if (d.local) d.pon(y, bien); else { const g = puntosD(d.regla, bien, (ahoraD(j) - j.t) / 1000, y); y.i++; y.puntos += g; if (bien) { y.ok++; y.serie = (y.serie || 0) + 1; } else { y.serie = 0; if (d.regla === 'vidas') y.vidas--; } if (y.i >= d.total || (d.regla === 'vidas' && y.vidas <= 0)) y.acabado = true; j.cola.push([n, i]); envia(j); }
  pip(bien, y.serie); if (bien) gotasDe(de[i], 8); marcaD(); clearTimeout(j.esp); j.esp = setTimeout(() => { if (JG !== j || j.fin) return; j.parado = false; j.vista = true; if (j.d.estado !== 'juego' || yoD(j.d).acabado) rutaD(); else preguntaD(); }, bien ? 420 : 1300);
}
/* las respuestas se mandan en orden; si falla la red, se insiste */
async function envia(j) {
  if (j.enCola) return; j.enCola = true; let mal = 0;
  while (j.cola.length && JG === j) { const [n, i] = j.cola[0]; try { const r = await rpc('responder_duelo', { p_id: j.d.id, p_i: n, p_op: i }); mal = 0; j.cola.shift(); const y = yoD(j.d); if (r.fuera) { if (r.acabado) y.acabado = true; } else if (!j.cola.length) Object.assign(y, { puntos: r.puntos, ok: r.ok, vidas: r.vidas, acabado: r.acabado }); if (JG === j) marcaD(); } catch (e) { if (!['red', 'fallo'].includes(e.cod) || ++mal > 8) { if (JG === j) { cierraJuego(); aviso(txErr(e)); } break; } if (mal === 2) aviso(Tx('La conexión va mal. Seguimos intentándolo.')); await new Promise(f => setTimeout(f, 700 * mal)); } }
  j.enCola = false; if (JG === j && !j.cola.length && yoD(j.d).acabado) { clearTimeout(j.lat); late(j); }
}
function esperaD() {
  const j = JG, d = j.d, y = yoD(d); clearInterval(j.reloj); const h = JSON.stringify(d.jugadores.map(x => [x.usuario, x.acabado, x.puntos])); if (j.fase === 'espera' && j.firma === h) return; j.fase = 'espera'; j.firma = h;
  const faltan = otrosD(d).filter(x => !x.acabado), abierto = !d.vivo; cabD(Tx('Has terminado'), `<div class="d-ya">${gatoSuelto('feliz', 'g-vivo')}<h1>${pl(y.puntos, 'punto')}</h1><p>${pl(y.ok, 'acierto')}</p>${versusD(d)}<p class="tr" role="status">${abierto ? Tx('Te avisaremos aquí cuando terminen los demás.') : Tx`Esperando a ${faltan.map(nomDe).map(esc).join(', ') || '…'}`}</p>${abierto && d.mio && d.jugadores.length < d.maximo ? codigoD(d) : ''}</div>`, abierto ? `<div class="s-acc">${d.mio && d.maximo > 2 && d.jugadores.filter(x => x.acabado).length > 1 ? `<button class="bt sec" data-a="dcierra" data-v="${d.id}">${Tx`Terminar ya`}</button>` : ''}<button class="bt pri" data-a="jfin">${Tx`Continuar`}</button></div>` : '');
}
async function finD() {
  const j = JG, d = j.d, y = yoD(d); if (j.fin) return; j.fin = true; clearInterval(j.reloj); clearTimeout(j.esp); clearTimeout(j.lat); let premio = 0;
  if (d.local) { premio = y.resultado === 'g' ? 5 : 0; j.extraXP = y.ok * 2; } else if (!y.cobrado) { try { premio = await rpc('cobrar_duelo', { p_id: d.id }); } catch (e) { premio = 0; } if (premio) j.extraXP = y.ok * 2; }
  if (JG !== j && JG) return; const res = y.resultado || 'p', du = S.du = S.du || {}; logros = [];
  if (premio || d.local) { S.cantos += premio; if (d.local) { if (res === 'g') du['v' + d.bot] = (du['v' + d.bot] || 0) + 1; du.gato = (du.gato || 0) + 1; } else du[res] = (du[res] || 0) + 1; dia().ext = 1; if (j.extraXP) sumaXP(j.extraXP); else medallas(); planHecho(); }
  const pr = logros; logros = null; guardar(); if (!JG) return; const orden = [...d.jugadores].filter(x => x.puesto).sort((a, b) => a.puesto - b.puesto || b.puntos - a.puntos), gana = res === 'g'; if (gana) fanfarria(true); else pip(res === 'e');
  $('#sesion').innerHTML = `<main class="s-fin" tabindex="-1" id="scu">${escena(j.l, oscuro(), 'fondo-fin')}<div class="fin">${gatoSuelto(res === 'p' ? 'duda' : 'feliz', gana ? 'g-salta' : '')}<h1>${gana ? (d.equipos ? Tx('Ha ganado tu equipo') : Tx('Has ganado')) : res === 'e' ? Tx('Empate') : Tx('Esta vez no')}</h1><ol class="d-podio">${orden.map(x => `<li class="${x.yo ? 'yo' : ''} ${d.equipos ? 'e' + x.equipo : ''}"><i>${x.puesto}</i><span class="d-cara">${caraDe(x)}</span><b>${esc(nomDe(x))}</b><small>${pl(x.ok, 'acierto')}</small><strong>${x.puntos}</strong></li>`).join('')}</ol>${premio || j.extraXP ? trio([[j.extraXP || 0, Tx('puntos')], [premio, Tx('cantos')]]) : ''}${pr.length ? `<ul class="premios">${pr.map(x => `<li>${ic('award')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}<div class="s-acc"><button class="bt sec" data-a="drevancha">${ic('swords')}${Tx`Revancha`}</button><button class="bt pri" data-a="jfin" id="bfin">${Tx`Continuar`}</button></div></div></main>`; $('#bfin').focus({ preventScroll: true }); if (gana) celebra(true); DU.cuando = 0;
}

/* ---------- crear y entrar ---------- */
async function creaD(c) {
  if (c.con === 'gato') { abreDuelo(dueloGato(c)); return; }
  const g = c.con === 'grupo', cuerda = c.regla === 'cuerda', p = { regla: c.regla, tema: c.tema, curso: cu(S.curso), nivel: c.nivel, vivo: cuerda || c.vivo, equipos: g && c.equipos && !cuerda, maximo: g && !cuerda ? c.maximo : 2, rivales: c.rivales || (g || c.con === 'codigo' ? [] : [c.con.slice(1)]) };
  if (p.equipos && p.maximo < 4) p.maximo = 4; p.preguntas = haceTanda(p.curso, p.regla, p.tema, p.nivel); const d = await rpc('crear_duelo', { p }); abreDuelo(d);
}
async function entraD(cod) {
  const d = await rpc('unirse_duelo', { p_codigo: cod }); if (d.curso !== cu(S.curso)) { S.curso = vr(d.curso); if (d.curso === 'ca' && !S.vari) S.vari = 'ca'; C(); if (S.ses && cu(S.ses.l) !== d.curso) S.ses = null; guardar(); }
  if (d.estado === 'fin' || d.estado === 'nulo') { if (d.estado === 'nulo') throw falla('empezado'); } abreDuelo(d);
}
async function abreId(id) { const d = DU.lista?.find(x => x.id === id); if (!d) return; await entraD(d.codigo); }
const enlaceA = r => location.href.split('#')[0] + '#/duelos/' + r;
async function comparteEnlace(r, t) { const u = enlaceA(r); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ text: t, url: u }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${t}\n${u}`); aviso(Tx('Enlace copiado. Pégalo donde quieras.')); } catch (e) { modal(`<h2>${Tx`Enlace`}</h2><textarea rows="4" readonly>${esc(t + '\n' + u)}</textarea>`); } }

/* ---------- pantalla ---------- */
const tocaD = d => { const y = yoD(d); return (d.estado === 'espera' && !y.acepta) || (d.estado === 'juego' && !y.acabado) || (d.estado === 'fin' && y.resultado && !y.cobrado); };
const pendD = () => (DU.lista || []).filter(tocaD).length + (DU.amigos?.piden.length || 0);
async function miraDuelos() {
  if (!conCta()) return; const u = CTA.usuario, [d, a] = await Promise.all([rpc('mis_duelos'), rpc('mis_amigos')]); if (CTA?.usuario !== u) return; const f = JSON.stringify([d.map(x => ({ ...x, ahora: 0 })), a]); DU.cuando = Date.now(); DU.fallo = null; if (f === DU.firma) return; DU.firma = f; DU.lista = d; DU.amigos = a; pintaPend(); if (['duelos', 'inicio'].includes(ruta[0]) && libre()) { const y = scrollY; pinta(); scrollTo(0, y); }
}
function pintaPend() { const n = pendD(); $$('.n-du').forEach(x => { x.dataset.n = n || ''; }); }
const chipsD = (k, L, v, t) => `<fieldset class="d-op"><legend>${t}</legend><div class="chips">${L.map(([x, n]) => `<button type="button" data-a="dpon" data-k="${k}" data-v="${x}" aria-pressed="${String(v) === String(x)}">${n}</button>`).join('')}</div></fieldset>`;
const conOido = l => ['it', 'ca'].includes(cu(l));
function nuevoD() {
  const l = S.curso, c = DU, am = DU.amigos?.amigos || []; c.nivel = c.nivel || nivelAct(l); if (c.tema === 'oido' && !conOido(l)) c.tema = 'mixto'; if ((c.con !== 'gato' && !conCta()) || (c.con[0] === '@' && !am.some(a => '@' + a.usuario === c.con))) c.con = 'gato'; if (c.con === 'grupo' && c.regla === 'cuerda') c.regla = 'diez';
  const quien = [['gato', Tx('El gato')], ...(conCta() ? [...am.map(a => ['@' + a.usuario, esc(a.nombre || a.usuario)]), ['codigo', Tx('Alguien con enlace')], ['grupo', Tx('Un grupo')]] : [])];
  return `<section class="panel ancho d-nuevo"><h2>${Tx`Nuevo duelo`}</h2>${chipsD('con', quien, c.con, Tx('Contra quién'))}${c.con === 'gato' ? chipsD('gato', GATOS.map(g => [g[0], g[1]]), c.gato, Tx('Qué gato')) : ''}
  <fieldset class="d-op"><legend>${Tx`Cómo se juega`}</legend><div class="d-reglas">${REGLAS.filter(r => r[0] !== 'cuerda' || c.con !== 'grupo').map(([k, i, t, d]) => `<button type="button" data-a="dpon" data-k="regla" data-v="${k}" aria-pressed="${c.regla === k}">${ic(i)}<span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div></fieldset>
  ${chipsD('tema', TEMAS.filter(t => t[0] !== 'oido' || conOido(l)), c.tema, Tx('De qué'))}${c.tema === 'cultas' ? '' : chipsD('nivel', NIV.map(n => [n, n]), c.nivel, Tx('Nivel'))}
  ${c.con === 'gato' || c.regla === 'cuerda' ? '' : chipsD('vivo', [['true', Tx('A la vez, en directo')], ['false', Tx('Cada cual cuando pueda, en tres días')]], c.vivo, Tx('Cuándo'))}
  ${c.con === 'grupo' ? chipsD('maximo', [3, 4, 5, 6, 8].map(n => [n, n]), c.maximo, Tx('Cuántos, como mucho')) + (c.maximo >= 4 ? chipsD('equipos', [['false', Tx('Todos contra todos')], ['true', Tx('Dos equipos')]], c.equipos, Tx('Bandos')) : '') : ''}
  <button class="bt pri" data-a="dcrea">${ic('swords')}${c.con === 'gato' ? Tx('Jugar') : c.con === 'grupo' || c.con === 'codigo' ? Tx('Crear el duelo') : Tx('Retar')}</button></section>`;
}
const RES = { g: Tx('Ganado'), e: Tx('Empate'), p: Tx('Perdido') };
function filaD(d) {
  const y = yoD(d), O = otrosD(d), n = O.map(nomDe).map(esc).join(', ') || Tx('Nadie todavía'), t = tocaD(d), quedan = Math.max(0, d.caduca - Date.now()), h = Math.ceil(quedan / 36e5);
  const est = d.estado === 'fin' ? (y.resultado ? `${RES[y.resultado]}, ${d.jugadores.filter(x => x.puesto).sort((a, b) => b.yo - a.yo).map(x => x.puntos).join(' - ')}` : Tx('No jugaste')) : d.estado === 'espera' ? (y.acepta ? Tx('En la sala de espera') : Tx('Te está esperando en directo')) : y.acabado ? Tx('Esperando a los demás') : Tx`Te toca. ${h > 48 ? Tx`Quedan ${Math.ceil(h / 24)} días` : Tx`Quedan ${h} horas`}`;
  return `<li class="${t ? 'toca' : ''}"><span class="d-cara">${caraDe(O[0] || y)}</span><span class="d-n"><b>${n}</b><small>${deLista(REGLAS, d.regla)[2]}, ${LG[d.curso].en} ${d.nivel}</small><small>${est}</small></span>${d.estado !== 'fin' || t ? `<span class="s-acc">${d.estado !== 'fin' && !y.empezado ? `<button class="bt-ic" data-a="dsale" data-v="${d.id}" aria-label="${d.mio ? Tx`Cancelar el duelo` : Tx`Rechazar el duelo`}">${ic('x')}</button>` : ''}<button class="bt ${t ? 'pri' : 'sec'}" data-a="dabre" data-v="${d.id}">${d.estado === 'fin' ? Tx('Ver') : y.acabado ? Tx('Ver') : Tx('Jugar')}</button></span>` : ''}</li>`;
}
const sinCta = () => `<section class="panel ancho cta-n"><div class="cta-g">${gatoSuelto('normal', 'g-vivo')}</div><div><h2>${Tx`Reta a tus amigos`}</h2><p>${Tx`Con una cuenta puedes jugar uno contra uno o en grupos de hasta ocho, en directo o cuando os venga bien. Contra el gato puedes jugar ya.`}</p><div class="s-acc iz"><button class="bt pri" data-a="ctaform" data-v="crear">${Tx`Crear una cuenta`}</button><button class="bt sec" data-a="ctaform" data-v="entrar">${Tx`Ya tengo cuenta`}</button></div></div></section>`;
function vDuelos() {
  if (['unir', 'amigo'].includes(ruta[1])) { ponInv(ruta[1], ruta[2]); const a = ruta[1] === 'amigo'; history.replaceState(null, '', '#/duelos' + (a ? '/amigos' : '')); ruta = ['duelos', a ? 'amigos' : 'jugar']; }
  const sub = ['amigos', 'semana'].includes(ruta[1]) ? ruta[1] : 'jugar', piden = DU.amigos?.piden.length || 0, L = DU.lista || []; if (conCta() && Date.now() - DU.cuando > 8000) { DU.cuando = Date.now(); miraDuelos().catch(e => { DU.fallo = txErr(e); const p = $('#dfallo'); if (p) { p.textContent = DU.fallo; p.hidden = false; } }); }
  const cab = cabecera(Tx('Duelos'), Tx('Juega con lo que aprendes.'), selCurso()) + `<nav class="tabs" aria-label="${Tx`Secciones de Duelos`}">${[['jugar', Tx('Jugar')], ['amigos', Tx('Amigos') + (piden ? ` (${piden})` : '')], ['semana', Tx('Clasificación')]].map(([k, t]) => `<a href="#/duelos/${k}" ${sub === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><p class="caja exc" id="dfallo" role="alert" ${DU.fallo && conCta() ? '' : 'hidden'}>${DU.fallo || ''}</p>${CTA?.caducada ? `<div class="caja exc">${ic('circle-alert')}<div><p>${ERR.sesion}</p><button class="bt sec" data-a="ctaform" data-v="entrar">${Tx`Volver a entrar`}</button></div></div>` : ''}`;
  if (sub === 'jugar') { const T = L.filter(tocaD), V = L.filter(d => !tocaD(d) && d.estado !== 'fin'), F = L.filter(d => !tocaD(d) && d.estado === 'fin').slice(0, 8), b = (t, x) => x.length ? `<section class="panel ancho"><h2>${t}</h2><ul class="d-duelos">${x.map(filaD).join('')}</ul></section>` : ''; return cab + `<div class="rejilla dos">${b(Tx('Te toca'), T)}${nuevoD()}${conCta() ? `<section class="panel ancho"><h2>${Tx`¿Te han pasado un código?`}</h2><form class="d-unir" data-d="unir"><input id="dcod" type="text" maxlength="6" minlength="6" required autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${Tx`Código del duelo`}" placeholder="ABC234"><button class="bt sec" type="submit">${Tx`Entrar en el duelo`}</button></form></section>` : CTA ? '' : sinCta()}${b(Tx('En marcha'), V)}${b(Tx('Los últimos'), F)}</div>`; }
  if (!conCta()) return cab + `<div class="rejilla dos">${CTA ? '' : sinCta()}</div>`; const A = DU.amigos;
  if (sub === 'semana') { const yo = { yo: true, usuario: CTA.usuario, nombre: S.nombre, gato: S.puesto, p: S.sem?.w === semana() ? S.sem.xp : 0 }, R = [yo, ...(A?.amigos || []).map(a => ({ ...a, p: a.sem === semana() ? a.sem_xp : 0 }))].sort((a, b) => b.p - a.p); return cab + `<section class="panel ancho"><h2>${Tx`Puntos de esta semana`}</h2><p class="tr">${Tx`Cuenta todo lo que estudias. El lunes se empieza de cero.`}</p><ol class="d-podio">${R.map(x => `<li class="${x.yo ? 'yo' : ''}"><i>${R.findIndex(y => y.p === x.p) + 1}</i><span class="d-cara">${caraDe(x)}</span><b>${esc(nomDe(x))}</b><small>${x.yo ? '' : pl(x.racha, 'día') + ' ' + Tx('de racha')}</small><strong>${x.p}</strong></li>`).join('')}</ol>${R.length < 2 ? `<button class="bt sec" data-a="invita">${ic('users-round')}${Tx`Invitar a un amigo`}</button>` : ''}</section>`; }
  const mini = (x, der) => `<li><span class="d-cara">${caraDe(x)}</span><span class="d-n"><b>${esc(x.nombre || x.usuario)}</b><small>@${esc(x.usuario)}</small></span><span class="s-acc">${der}</span></li>`, bt = (a, u, t, c = 'sec') => `<button class="bt ${c}" data-a="${a}" data-v="${esc(u)}">${t}</button>`;
  return cab + `<div class="rejilla dos"><section class="panel ancho"><h2>${Tx`Añadir a un amigo`}</h2><form class="d-unir" data-d="amigo"><input id="damigo" type="text" maxlength="20" minlength="3" required autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${Tx`Usuario de tu amigo`}" placeholder="${Tx`Usuario de tu amigo`}"><button class="bt pri" type="submit">${Tx`Enviar solicitud`}</button></form><p class="tr">${Tx`Tu usuario es`} <b>${esc(CTA.usuario)}</b></p><button class="bt sec" data-a="invita">${ic('users-round')}${Tx`Enviar mi enlace`}</button></section>
  ${A?.piden.length ? `<section class="panel ancho"><h2>${Tx`Quieren ser tus amigos`}</h2><ul class="d-duelos">${A.piden.map(x => mini(x, bt('ano', x.usuario, Tx('Rechazar')) + bt('asi', x.usuario, Tx('Aceptar'), 'pri'))).join('')}</ul></section>` : ''}
  <section class="panel ancho"><h2>${Tx`Tus amigos`}</h2>${!A ? `<p class="tr">${Tx`Cargando`}</p>` : A.amigos.length ? `<ul class="d-duelos">${A.amigos.map(x => `<li><button class="d-ficha" data-a="aver" data-v="${esc(x.usuario)}"><span class="d-cara">${caraDe(x)}</span><span class="d-n"><b>${esc(x.nombre || x.usuario)}</b><small>${x.gano + x.pierdo ? Tx`Vais ${x.gano} a ${x.pierdo}` : Tx('Aún no habéis jugado')}</small></span></button>${bt('areta', x.usuario, Tx('Retar'))}</li>`).join('')}</ul>` : `<p>${Tx`Todavía no tienes amigos aquí. Envíales tu enlace o búscalos por su usuario.`}</p>`}</section>
  ${A?.pedidos.length ? `<section class="panel ancho"><h2>${Tx`Esperando respuesta`}</h2><ul class="d-duelos">${A.pedidos.map(x => mini(x, bt('ano', x.usuario, Tx('Cancelar')))).join('')}</ul></section>` : ''}
  ${A?.bloqueados.length ? `<section class="panel ancho"><h2>${Tx`Bloqueados`}</h2><ul class="d-duelos">${A.bloqueados.map(u => mini({ usuario: u }, bt('alibre', u, Tx('Desbloquear')))).join('')}</ul></section>` : ''}</div>`;
}
/* una invitación se recuerda hasta que se pueda responder: quien llega nuevo elige antes curso y cuenta */
let INV = null, invVista = false; const guardaInv = () => { try { if (INV) sessionStorage.setItem('lvinv', JSON.stringify(INV)); else sessionStorage.removeItem('lvinv'); } catch (e) { /* solo dura esta visita */ } };
function ponInv(q, v) { INV = [q, String(v || '').replace(/\W/g, '').slice(0, 20)]; invVista = false; guardaInv(); }
try { INV = JSON.parse(sessionStorage.getItem('lvinv')); } catch (e) { INV = null; } { const m = location.hash.match(/^#\/duelos\/(unir|amigo)\/(\w+)/); if (m) ponInv(m[1], m[2]); }
function enseñaInv() {
  if (!conCta() && invVista) return; setTimeout(() => { if (!INV || $('#modal').open || JG || SES) return; const [q, v] = INV; invVista = true;
    if (!conCta()) { modal(`<h2>${q === 'unir' ? Tx`Te han invitado a un duelo` : Tx`Te han invitado a LinguaViva`}</h2><p>${Tx`Crea una cuenta o entra en la tuya para seguir. Solo hacen falta un usuario y una contraseña.`}</p><div class="s-acc"><button class="bt sec" data-a="ctaform" data-v="entrar">${Tx`Ya tengo cuenta`}</button><button class="bt pri" data-a="ctaform" data-v="crear">${Tx`Crear una cuenta`}</button></div>`); return; }
    INV = null; guardaInv(); if (v === CTA.usuario) return;
    if (q === 'unir') pregunta(Tx('Te han invitado a un duelo'), Tx`Código: ${esc(v)}`, Tx('Entrar en el duelo'), () => haz(() => entraD(v))); else pregunta(Tx('Añadir a un amigo'), Tx`¿Enviar una solicitud a «${esc(v)}»?`, Tx('Enviar solicitud'), () => haz(() => pideA(v)));
  }, 0);
}
async function haz(f, b) { if (b) b.disabled = true; try { await f(); } catch (e) { if (!e.cod) console.error(e); aviso(txErr(e)); } finally { if (b && b.isConnected) b.disabled = false; } }
async function refresca() { DU.firma = ''; await miraDuelos(); }
async function pideA(u) { const r = await rpc('pedir_amistad', { p_usuario: u }); aviso(r === 'pedido' ? Tx('Solicitud enviada.') : r === 'amigos' ? Tx('Ya sois amigos.') : Tx('Ya erais amigos.')); await refresca(); }
function verAmigo(u) {
  const x = DU.amigos?.amigos.find(a => a.usuario === u); if (!x) return; const nv = Object.entries(x.niveles || {}).filter(([l, n]) => LG[l] && NIV.includes(n));
  modal(`<div class="d-perfil"><span class="d-cara gr">${caraDe(x)}</span><div><h2>${esc(x.nombre || x.usuario)}</h2><p class="tr">@${esc(x.usuario)}</p></div></div><dl class="cifras"><div><dt>${Tx`Puntos`}</dt><dd>${x.xp}</dd></div><div><dt>${Tx`Racha`}</dt><dd>${pl(x.racha, 'día')}</dd></div><div><dt>${Tx`Palabras`}</dt><dd>${x.palabras}</dd></div><div><dt>${Tx`Medallas`}</dt><dd>${x.medallas}</dd></div><div><dt>${Tx`Duelos entre vosotros`}</dt><dd>${x.gano} - ${x.pierdo}</dd></div><div><dt>${Tx`Niveles`}</dt><dd>${nv.map(([l, n]) => `${LG[l].n} ${n}`).join(', ') || Tx('Ninguno aún')}</dd></div></dl><div class="s-acc iz"><button class="bt pri" data-a="areta" data-v="${esc(u)}">${ic('swords')}${Tx`Retar`}</button><button class="bt sec" data-a="aquita" data-v="${esc(u)}">${Tx`Quitar de amigos`}</button><button class="bt peligro" data-a="abloquea" data-v="${esc(u)}">${Tx`Bloquear`}</button></div>`);
}
document.addEventListener('submit', e => { const f = e.target.closest('form[data-d]'); if (!f) return; e.preventDefault(); const b = $('button', f), v = $('input', f).value.trim(); haz(async () => { if (f.dataset.d === 'unir') await entraD(v); else { await pideA(v); const i = $('#damigo'); if (i) i.value = ''; } }, b); });
const ACCDU = {
  dop: b => respondeD(+b.dataset.i), dpon: b => { const k = b.dataset.k, v = b.dataset.v, y = scrollY; DU[k] = v === 'true' ? true : v === 'false' ? false : k === 'maximo' ? +v : v; pinta(); scrollTo(0, y); $(`[data-a=dpon][data-k=${k}][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  dcrea: b => haz(() => creaD({ con: DU.con, gato: DU.gato, regla: DU.regla, tema: DU.tema, nivel: DU.nivel, vivo: DU.vivo, maximo: DU.maximo, equipos: DU.equipos && DU.maximo >= 4 }), b),
  dabre: b => haz(() => abreId(b.dataset.v), b), dempieza: b => haz(async () => { const j = JG, d = await rpc('empezar_duelo', { p_id: j.d.id }); if (JG !== j) return; poneD(j, d); rutaD(); }, b),
  dsale: b => haz(async () => { await rpc('salir_duelo', { p_id: b.dataset.v }); await refresca(); }, b), dcierra: b => haz(async () => { const j = JG; await rpc('cerrar_duelo', { p_id: b.dataset.v }); if (JG === j) { clearTimeout(j.lat); late(j); } }, b),
  dcomparte: b => comparteEnlace('unir/' + b.dataset.v, Tx`Te reto en LinguaViva. Código: ${b.dataset.v}`),
  drevancha: b => { const d = JG.d; if (d.local) { cierraJuego(false); creaD(d.cfg); return; } haz(async () => { const am = new Set((DU.amigos?.amigos || []).map(a => a.usuario)), O = otrosD(d).map(x => x.usuario), riv = O.filter(u => am.has(u)), c = { con: 'grupo', regla: d.regla, tema: d.tema, nivel: d.nivel, vivo: d.vivo, maximo: d.maximo, equipos: d.equipos, rivales: riv }; if (d.maximo === 2) c.con = 'codigo'; cierraJuego(false); try { await creaD(c); } catch (e) { pinta(); throw e; } }, b); },
  areta: b => { cierraModal(); DU.con = '@' + b.dataset.v; ir('duelos'); setTimeout(() => $('.d-nuevo')?.scrollIntoView({ block: 'start' }), 60); }, aver: b => verAmigo(b.dataset.v),
  asi: b => haz(async () => { await rpc('responder_amistad', { p_usuario: b.dataset.v, p_si: true }); await refresca(); }, b), ano: b => haz(async () => { await rpc('responder_amistad', { p_usuario: b.dataset.v, p_si: false }); await refresca(); }, b),
  aquita: b => { const u = b.dataset.v; pregunta(Tx('Quitar de amigos'), Tx`«${esc(u)}» dejará de ver tu progreso y tú el suyo.`, Tx('Quitar'), () => haz(async () => { await rpc('responder_amistad', { p_usuario: u, p_si: false }); await refresca(); }), true); },
  abloquea: b => { const u = b.dataset.v; pregunta(Tx('Bloquear'), Tx`«${esc(u)}» no podrá enviarte solicitudes ni entrar en tus duelos.`, Tx('Bloquear'), () => haz(async () => { await rpc('bloquear', { p_usuario: u, p_si: true }); await refresca(); }), true); },
  alibre: b => haz(async () => { await rpc('bloquear', { p_usuario: b.dataset.v, p_si: false }); await refresca(); }, b)
};
/* tarjeta para Inicio y Practicar */
const tiraDuelos = () => { const n = pendD(); return `<a class="t-du ${n ? 'toca' : ''}" href="#/duelos${n && !(DU.lista || []).some(tocaD) ? '/amigos' : ''}">${ic('swords')}<span><b>${Tx`Duelos`}</b><small>${n ? Tx`Tienes ${pl(n, 'cosa pendiente', 'cosas pendientes')}` : Tx('Contra el gato, un amigo o un grupo')}</small></span>${ic('chevron-right')}</a>`; };
