'use strict';
/* Zona de práctica, juegos, buscador, comparador y prueba de nivel */
const oscuro = () => document.documentElement.dataset.tema === 'oscuro';
const PASOS = l => { const d = dia(), n = porRepasar(l).length; return { lec: !!d.lec, rep: !!d.rep && !n || !n && !!d.lec, ext: !!d.ext, n }; };
function planHecho() { const d = dia(), p = PASOS(S.curso); if (!d.plan && p.lec && p.rep && p.ext) { d.plan = 1; S.cantos += 10; aviso(Tx('Plan de hoy completo: ganas 10 cantos')); } }

/* ---------- con qué palabras se practica ---------- */
let ambito = 'mias';
function ambitos(l) {
  const n = Object.keys(C(l).pal).filter(k => palabra(k)?.[l]).length;
  return [['mias', n >= 12 ? Tx`Las que he estudiado (${n})` : Tx('Las primeras del curso')], ...C(l).listas.map((x, i) => ['l' + i, Tx`Lista: ${x.n} (${x.k.length})`]), ...NIV.filter(x => abiertoNivel(l, x)).map(x => [x, Tx`Todo el nivel ${x}`]), ...LV.b.filter(b => !b.f).map(b => ['b' + b.id, b.t])];
}
function reserva(l) {
  let k = []; const c = C(l);
  if (NIV.includes(ambito)) k = CLAVES.filter(x => unidad(uDe(x)).nivel === ambito);
  else if (ambito[0] === 'l') k = (c.listas[+ambito.slice(1)]?.k || []).filter(x => palabra(x)?.[l]);
  else if (ambito[0] === 'b' && PACK[ambito.slice(1)]) k = clavesPack(l, ambito.slice(1));
  else k = Object.keys(c.pal).filter(x => palabra(x)?.[l] && !'fc'.includes(palabra(x).cat));
  if (k.length < 12) k = [...new Set([...k, ...CLAVES.slice((NIV.indexOf(nivelAct(l)) * 4) * 16)])].slice(0, 32);
  return k;
}
function mixta(l) { /* repaso inteligente: lo que toca, lo que se falla y la destreza más floja */
  const c = C(l), due = porRepasar(l).slice(0, 10), q = due.length ? repaso(l, due).q : repaso(l, toma(Object.keys(c.pal).filter(k => palabra(k)?.[l]), 8)).q;
  q.push(...errores(l).q.slice(0, 5));
  const h = Object.entries(c.hab).filter(x => x[1][1] >= 5).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0], ks = reserva(l), ti = U.filter(u => lecHecha(l, u.n, 3)).map(u => u.n);
  if (h && h[0] === 'aud' && conVoz(l)) q.push(...ejOido(l, ks).q.slice(0, 4)); else if (h && h[0] === 'fra') q.push(...toma(ks, 4).map(k => G.tf(l, k, true))); else if (ti.length) q.push(...toma(ti, 2).flatMap(g => [G.gr(l, g, 0), G.gr(l, g, 1)]));
  return { id: 'm', tipo: 'repaso', l, titulo: Tx('Repaso inteligente'), q: ok1(q).slice(0, 20) };
}

/* ---------- pantalla Practicar ---------- */
const MODOS = [['tarjetas', 'layers', Tx('Tarjetas'), Tx('Dale la vuelta y di si la sabías')], ['escribir', 'pencil', Tx('Escribir'), Tx('Palabras y frases completas')], ['oido', 'ear', Tx('Oído'), Tx('Escucha y escribe lo que oyes')], ['libres', 'headphones', Tx('Manos libres'), Tx('Palabras y ejemplos seguidos, como una radio')], ['pronunciar', 'mic', Tx('Pronunciar'), Tx('Grábate y compárate')], ['verbosj', 'notebook-pen', Tx('Verbos'), Tx('Diez formas conjugadas')]];
const seg = v => `${Math.floor(v / 60)} min ${v % 60} s`;
const JUEGOS = [['cruci', Tx('Crucigrama'), Tx('Nuevo cada vez, con tus palabras'), v => Tx`Mejor: ${seg(v)}`], ['pesca', Tx('Pesca'), Tx('Atrapa la palabra antes de que pase'), v => Tx`Récord: ${v}`], ['contra', Tx('Contrarreloj'), Tx('60 segundos, todas las que puedas'), v => Tx`Récord: ${v}`], ['super', Tx('Supervivencia'), Tx('Tres vidas y cada vez más difícil'), v => Tx`Récord: ${v}`], ['memo', Tx('Memoria'), Tx('Encuentra las seis parejas'), v => Tx`Mejor: ${v} turnos`], ['lengua', Tx('¿De qué lengua es?'), Tx('Distingue las cinco'), v => Tx`Récord: ${v} de 10`]];
function vPracticar() {
  const l = S.curso, sub = ruta[1] || 'modos', c = C(l);
  if (sub === 'basicos' && PACK[ruta[2]]) return vPack(l, ruta[2]);
  const tabs = `<nav class="tabs" aria-label="${Tx`Secciones de Practicar`}">${[['modos', Tx('Modos')], ['basicos', Tx('Lo básico')], ['cultas', Tx('Palabras cultas')], ['sonidos', Tx('Pronunciación')], ['comparar', Tx('Comparar lenguas')]].map(([k, t]) => `<a href="#/practicar/${k}" ${sub === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (sub === 'basicos') return cabecera(Tx('Lo básico'), Tx('Números, días, colores y frases para salir del paso.'), selCurso()) + tabs + vBasicos(l);
  if (sub === 'cultas') return cabecera(Tx('Palabras cultas'), Tx('Para decir lo mismo con más precisión.'), selCurso()) + tabs + vCultas(l);
  if (sub === 'sonidos') return cabecera(Tx('Pronunciación'), Tx`Cómo se lee el ${LG[l].en}, letra por letra.`, selCurso()) + tabs + vSonidos(l);
  if (sub === 'comparar') return cabecera(Tx('Comparar lenguas'), Tx('La misma palabra en todas, lado a lado.'), selCurso()) + tabs + vComparar();
  const n = porRepasar(l).length, hay = Object.keys(c.pal).length;
  return `${cabecera(Tx('Practicar'), Tx('Entrena lo que quieras, sin tocar el recorrido.'), selCurso())}${tabs}
  <section class="intel"><div><h2>${Tx`Repaso inteligente`}</h2><p>${hay ? Tx`Mezcla ${n ? pl(Math.min(n, 10), 'palabra') + Tx(' que toca repasar') : Tx('palabras que ya conoces')}${fallos(l).length ? Tx(', tus últimos fallos') : ''} y lo que peor llevas.` : Tx('Se activa al terminar la primera lección.')}</p></div><div class="s-acc iz"><button class="bt inv" data-a="mixta" ${hay ? '' : 'disabled'}>${ic('brain')}${Tx`Empezar`}</button>${fallos(l).length ? `<button class="bt lin" data-a="errores">${Tx`Solo mis fallos (${fallos(l).length})`}</button>` : ''}</div></section>
  <div class="tira una">${tiraDuelos()}</div>
  <label class="ambito"><span>${Tx`Practicar con`}</span><select id="fambito">${ambitos(l).map(([v, t]) => `<option value="${v}" ${ambito === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
  <div class="zonas"><section><h2>${Tx`Juegos`}</h2><ul class="juegos">${(o => `<li class="gran"><button data-a="modo" data-v="oculta">${arte('oculta')}<span><b>${Tx`Palabra oculta de hoy`}</b><small>${o && o.d === hoy() && o.fin ? (o.fin === 1 ? Tx`Descubierta en ${pl(o.g.length, 'intento')}. Mañana hay otra` : Tx('Se te ha escapado. Mañana hay otra')) : Tx('Seis intentos para dar con ella. Cambia cada día y en cada lengua')}</small><em>${o && o.jug ? Tx`${pl(o.gan, 'acertada')} de ${o.jug}` : Tx('Sin jugar')}</em></span></button></li>`)(c.oculta)}${JUEGOS.map(([k, t, d, r]) => `<li><button data-a="modo" data-v="${k}">${arte(k)}<span><b>${t}</b><small>${d}</small><em>${c.rec[k] ? r(c.rec[k]) : Tx('Sin jugar')}</em></span></button></li>`).join('')}</ul></section>
  <section><h2>${Tx`A tu ritmo`}</h2><ul class="modos"><li><a href="#/aprender/leer">${ic('drama')}<span><b>${Tx`Conversaciones en escena`}</b><small>${Tx`${U.filter(u => c.dial[u.n]).length} de ${U.length} representadas`}</small></span></a></li>${MODOS.filter(m => m[0] !== 'libres' || conVoz(l)).map(([k, i, t, d]) => `<li><button data-a="modo" data-v="${k}">${ic(k === 'oido' && !conVoz(l) ? 'eye' : i)}<span><b>${k === 'oido' && !conVoz(l) ? Tx('Sonido y letra') : t}</b><small>${k === 'oido' && !conVoz(l) ? Tx('Relaciona la fonética con la palabra') : k === 'pronunciar' && !conVoz(l) ? Tx('Grábate leyendo la fonética') : d}</small></span></button></li>`).join('')}</ul></section></div>`;
}
const vistosPack = (l, id) => clavesPack(l, id).filter(k => C(l).pal[k]).length;
function vBasicos(l) {
  const b = f => `<ul class="packs">${LV.b.filter(x => !!x.f === f).map(x => { const n = clavesPack(l, x.id).length, v = vistosPack(l, x.id); return `<li><a href="#/practicar/basicos/${x.id}">${ic(v === n ? 'check' : x.ic)}<span><b>${esc(x.t)}</b><small>${v ? Tx`${v} de ${n} vistas` : pl(n, f ? 'frase' : 'palabra')}</small></span><i class="mini-b"><em style="width:${v / n * 100}%"></em></i></a></li>`; }).join('')}</ul>`;
  return `<section class="gn"><h2>${Tx`Palabras`}</h2>${b(false)}</section><section class="gn"><h2>${Tx`Frases útiles`}</h2>${b(true)}</section>`;
}
function vPack(l, id) {
  const b = PACK[id], k = clavesPack(l, id), f = b.w.length - k.length;
  return `<a class="atras" href="#/practicar/basicos">${ic('arrow-left')}${Tx`Lo básico`}</a><header class="cab"><div><h1>${esc(b.t)}</h1><p>${Tx`${vistosPack(l, id)} de ${k.length} vistas en ${LG[l].en}.`}</p></div><button class="bt pri" data-a="basico" data-v="${id}">${ic('play')}${Tx`Practicar`}</button></header>
  <ul class="pals ${b.f ? 'frases' : ''}">${k.map(x => { const w = palabra(x); return `<li><button class="pal" data-a="pal" data-k="${x}"><i class="pt ${estado(l, x)}" title="${NEST[estado(l, x)]}"></i><span><b ${lang(l)}>${esc(w[l][0])}</b><small>${esc(sg(w, l))}</small></span></button>${btAudio(l, w[l][0])}</li>`; }).join('')}</ul>${f ? `<p class="tr nota-p">${Tx`${pl(f, 'entrada no aparece', 'entradas no aparecen')} porque su forma en ${LG[l].en} está pendiente de revisión.`}</p>` : ''}`;
}
function vSonidos(l) {
  return `${sinVoz(l)}<div class="s-acc iz sep"><button class="bt pri" data-a="modo" data-v="sonidos">${ic('ear')}${Tx`Practicar sonidos`}</button><button class="bt sec" data-a="modo" data-v="pronunciar">${ic('mic')}${Tx`Grabarme`}</button></div><ul class="sonidos">${LV.p[l].map(r => `<li><div class="letra"><b ${lang(l)}>${esc(r[0])}</b><span class="fon">${esc(r[1])}</span></div><div><p>${esc(r[2])}</p><ul class="ejs">${r[3].map(e => `<li>${btAudio(l, e[0])}<span><b ${lang(l)}>${esc(e[0])}</b> <span class="fon">[${esc(e[1])}]</span></span></li>`).join('')}</ul></div></li>`).join('')}</ul><p class="tr">${Tx`Transcripción orientativa en el alfabeto fonético internacional.`}</p>`;
}
let comp = { q: '', t: '1' };
function filasComp() {
  const q = plano(comp.q.toLowerCase().trim()), F = CURSOS.filter(x => x !== 'cas').map(vr), otraV = (w, l) => { const o = l === 'ca' ? 'va' : 'ca'; return cu(l) === 'ca' && w[o] && w[o][0] !== w[l][0] ? `<small class="ov">${o === 'va' ? LG.va.n : VARI.ca}: ${esc(w[o][0])}</small>` : ''; }, L = q ? ENT.filter(w => [w.es, ...FORMAS.map(l => w[l]?.[0])].some(x => x && plano(x.toLowerCase()).includes(q))).slice(0, 30) : PACK[comp.t] ? BAS && LV.b.find(b => b.id === comp.t).w.map((_, i) => BAS[comp.t + ':' + i]) : unidad(+comp.t).w;
  if (!L.length) return `<div class="vacio">${gato('duda')}<p>${Tx`Ninguna palabra coincide con «${esc(comp.q)}».`}</p></div>`;
  return `<div class="cmp" role="table" aria-label="${Tx`Comparación`}"><div class="cmp-c" role="row"><span role="columnheader">${Tx`Castellano`}</span>${F.map(l => `<span role="columnheader" style="--agua:var(--${l})">${LG[cu(l)].n}</span>`).join('')}</div>${L.map(w => `<div class="cmp-f" role="row"><b role="rowheader">${esc(w.es)}</b>${F.map(l => `<span role="cell" style="--agua:var(--${l})"><small aria-hidden="true">${LG[cu(l)].n}</small>${w[l] ? `<span ${lang(l)}>${esc(w[l][0])}${otraV(w, l)}</span>${btAudio(l, w[l][0], 'peq')}` : `<span class="tr">${Tx`sin verificar`}</span>`}</span>`).join('')}</div>`).join('')}</div>`;
}
function vComparar() {
  return `<div class="filtros"><label class="busca">${ic('search')}<input id="bcompara" type="search" placeholder="${Tx`Busca en cualquier lengua`}" value="${esc(comp.q)}" aria-label="${Tx`Buscar en todas las lenguas`}" autocapitalize="off" autocorrect="off" spellcheck="false"></label><select id="tcompara" aria-label="${Tx`Tema`}">${opTemas(comp.t)}</select></div><div class="s-acc iz sep"><button class="bt sec" data-a="modo" data-v="lengua">${ic('languages')}${Tx`Jugar a «¿De qué lengua es?»`}</button></div><div id="fcompara">${filasComp()}</div>`;
}
const opTemas = v => `<optgroup label="${Tx`Temas del curso`}">${U.map(u => `<option value="${u.n}" ${String(v) === String(u.n) ? 'selected' : ''}>${esc(u.tema)}</option>`).join('')}</optgroup><optgroup label="${Tx`Lo básico`}">${LV.b.map(b => `<option value="${b.id}" ${v === b.id ? 'selected' : ''}>${esc(b.t)}</option>`).join('')}</optgroup>`;

/* ---------- juegos ---------- */
let JG = null;
function abreJuego(j) { if (audioEl) audioEl.pause(); JG = { l: S.curso, ok: 0, n: 0, t0: Date.now(), ...j }; const s = $('#sesion'); document.body.classList.add('en-sesion'); s.hidden = false; $('#app').inert = true; s.style.setProperty('--agua', `var(--${JG.l})`); s.style.setProperty('--agua-t', `var(--${JG.l}-t)`); }
function cierraJuego(p = true) { seca(); if (!JG) return; clearInterval(JG.reloj); clearTimeout(JG.esp); if (JG.cierra) JG.cierra(); sueltaMicro(); if (audioEl) audioEl.pause(); JG = null; document.body.classList.remove('en-sesion'); $('#sesion').hidden = true; $('#sesion').innerHTML = ''; $('#app').inert = false; if (p) pinta(); }
const marco = (pct, der, cuerpo, pie = '') => { $('#sesion').innerHTML = `<header class="s-cab"><button class="bt-ic" data-a="jsal" aria-label="${Tx`Salir`}">${ic('x')}</button><div class="barra" id="jbarra"><i style="width:${pct}%"></i></div>${btTema('s-tema')}<span class="s-num" id="jder">${der}</span></header><main class="s-cu" id="scu" tabindex="-1"><div class="ej">${cuerpo}</div></main><footer class="s-pie" id="spie" ${pie ? '' : 'hidden'}>${pie}</footer>`; };
function apunta(ok, k) { const d = dia(), l = JG.l; JG.n++; d.ej++; if (ok) { JG.ok++; d.ok++; } if (k && C(l).pal[k]) repasa(l, k, ok); const h = C(l).hab; h.voc = h.voc || [0, 0]; h.voc[1]++; if (ok) h.voc[0]++; }
function finJuego(tit, txt, xp, rec) { /* rec: [clave, valor, menorEsMejor] */
  const j = JG, c = C(j.l); clearInterval(j.reloj); clearTimeout(j.esp); sueltaMicro(); let nuevo = false; if (rec) { const v = c.rec[rec[0]]; if (rec[1] > 0 && (!v || (rec[2] ? rec[1] < v : rec[1] > v))) { c.rec[rec[0]] = rec[1]; nuevo = true; } }
  dia().ext = 1; logros = []; if (xp) sumaXP(xp); else medallas(); planHecho(); const pr = logros; logros = null; guardar(); j.fin = true; j.tecla = null; fanfarria(true);
  $('#sesion').innerHTML = `<main class="s-fin" tabindex="-1" id="scu">${escena(j.l, oscuro(), 'fondo-fin')}<div class="fin">${gatoSuelto('feliz', 'g-salta')}<h1>${tit}</h1><p>${txt}</p>${nuevo ? `<p class="nuevo">${Tx`Nuevo récord`}</p>` : ''}${trio([[xp, Tx('puntos')], [racha(), racha() === 1 ? Tx('día de racha') : Tx('días de racha')]])}${j.extra || ''}${pr.length ? `<ul class="premios">${pr.map(x => `<li>${ic('award')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}<div class="s-acc"><button class="bt sec" data-a="modo" data-v="${j.m}">${Tx`Otra vez`}</button><button class="bt pri" data-a="jfin" id="bfin">${Tx`Continuar`}</button></div></div></main>`; $('#bfin').focus({ preventScroll: true }); celebra(true);
}
const preguntaJ = e => `<h1 class="enun">${esc(e.en)}</h1>${e.aud ? `<div class="altavoces"><button class="bt-aud" data-a="son" data-l="${e.l}" data-t="${esc(e.aud)}" aria-label="${Tx`Escuchar`}">${ic('volume-2')}</button></div>` : `<div class="preg"><p ${lang(e.ql)}>${esc(e.q)}</p></div>`}<div class="ops ${e.ops.some(o => o.length > 22) ? 'largas' : ''}">${e.ops.map((o, i) => `<button class="op" data-a="jop" data-i="${i}" ${lang(e.ol)}><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`;
function nuevaOp(l, k) { for (let i = 0; i < 6; i++) { const e = G.op(l, k); if (e && e.t === 'op' && !e.aud) return e; k = toma(JG.pool, 1)[0]; } return null; }
const MOD = {
  escribir: l => empieza(ejEscribe(l, reserva(l))), oido: l => empieza(ejOido(l, reserva(l))), verbosj: l => empieza(verbos(l)), sonidos: l => empieza(sonidos(l)),
  tarjetas(l) { const p = reserva(l), due = p.filter(k => ['rep', 'pend'].includes(estado(l, k))); abreJuego({ m: 'tarjetas', q: baraja([...toma(due, 15), ...toma(p.filter(k => !due.includes(k)), Math.max(0, 15 - due.length))]), i: 0, dorso: false }); tarjeta(); },
  contra(l) { abreJuego({ m: 'contra', pool: baraja(reserva(l)), i: 0, ms: 60000, u: Date.now() }); JG.reloj = setInterval(tic, 200); ronda(); },
  super(l) { abreJuego({ m: 'super', pool: baraja(reserva(l)).sort((a, b) => Math.floor(uDe(a) / 4) - Math.floor(uDe(b) / 4)), i: 0, vidas: 3 }); ronda(); },
  memo(l) { abreJuego({ m: 'memo', turnos: 0, hechas: 0, ab: [] }); const w = [], v = new Set(); for (const k of baraja(reserva(l))) { const p = palabra(k), a = p[l][0], b = sg(p, l); if (norma(a) === norma(b) || v.has(a) || v.has(b) || a.length > 16 || b.length > 16) continue; v.add(a); v.add(b); w.push(k); if (w.length === 6) break; } JG.c = baraja(w.flatMap(k => [{ k, t: palabra(k)[l][0], l }, { k, t: sg(palabra(k), l), l: LS(l) }])); memoria(); },
  lengua() { abreJuego({ m: 'lengua', i: 0 }); JG.q = tandaLengua(); deQue(); },
  pronunciar(l) { abreJuego({ m: 'pronunciar', i: 0, q: toma(reserva(l), 8), url: null }); pronuncia(); }
};
function tic() { const j = JG; if (!j || j.fin) return; const a = Date.now(); j.ms -= Math.min(400, document.visibilityState === 'visible' && !$('#modal').open ? a - j.u : 0); j.u = a; const s = Math.max(0, Math.ceil(j.ms / 1000)); const b = $('#jbarra i'), d = $('#jder'); if (b) b.style.width = j.ms / 600 + '%'; if (d) d.textContent = `${s} s`; $('#jbarra')?.classList.toggle('prisa', s <= 10); if (j.ms <= 0) finJuego(Tx('Tiempo'), Tx`${pl(j.ok, 'acierto')} de ${pl(j.n, 'respuesta')} en un minuto.`, j.ok * 2, ['contra', j.ok]); }
const vidas = n => `<span class="vidas" role="img" aria-label="${pl(n, 'vida')}">${[0, 1, 2].map(i => ic('heart', i < n ? 'llena' : 'gastada')).join('')}</span>`;
function ronda() {
  const j = JG, e = nuevaOp(j.l, j.pool[j.i % j.pool.length]); if (!e) { finJuego(Tx('Sin palabras'), Tx('No hay palabras suficientes en esta selección.'), 0); return; } j.e = e; j.parado = false;
  marco(j.m === 'contra' ? j.ms / 600 : Math.min(100, j.ok * 100 / Math.max(10, C(j.l).rec.super || 10)), j.m === 'contra' ? `${Math.ceil(j.ms / 1000)} s` : vidas(j.vidas), `<p class="marcador" role="status"><b>${j.ok}</b> ${j.ok === 1 ? 'acierto' : Tx('aciertos')}</p>` + preguntaJ(e));
}
function jop(i) {
  const j = JG; if (!j || j.parado || j.fin) return;
  if (j.m === 'lengua') { eligeLengua(i); return; }
  const e = j.e, ok = i === e.ok; j.parado = true; j.i++; apunta(ok, e.k); j.serie = ok ? (j.serie || 0) + 1 : 0; pip(ok, j.serie); if (ok) gotasDe($$('.op')[i], 8); $$('.op').forEach((b, n) => { b.disabled = true; if (n === e.ok) b.classList.add('bien'); else if (n === i) b.classList.add('mal'); });
  if (j.m === 'super' && !ok) { j.vidas--; $('#jder').innerHTML = vidas(j.vidas); }
  j.esp = setTimeout(() => { if (JG !== j || j.fin) return; if (j.m === 'super' && j.vidas <= 0) finJuego(Tx('Hasta aquí'), Tx`Has aguantado ${pl(j.ok, 'acierto')}. La última era «${esc(e.ops[e.ok])}».`, j.ok * 2, ['super', j.ok]); else ronda(); }, ok ? 380 : 1300);
}
function tarjeta() {
  const j = JG, l = j.l; if (j.i >= j.q.length) { finJuego(Tx('Mazo terminado'), Tx`Sabías ${j.ok} de ${j.n}.`, 5 + j.ok); return; }
  const k = j.q[j.i], w = palabra(k), t = w[l], d = j.dorso;
  marco(j.i / j.q.length * 100, Tx`${j.i + 1} de ${j.q.length}`, `<div class="mazo"><button class="naipe ${d ? 'vuelto' : ''}" data-a="gira" id="naipe" aria-label="${d ? Tx('Ver la palabra') : Tx('Ver el significado')}">${d ? `<span class="nn">${esc(sg(w, l))}</span><span class="ne" ${lang(l)}>${esc(w.e ? w.e[l] : t[0])}</span>${w.e ? `<span class="tr">${esc(sg(w.e, l))}</span>` : ''}` : `<span class="nn" ${lang(l)}>${esc(t[0])}</span>${t[2] ? `<span class="fon">[${esc(t[2])}]</span>` : ''}<span class="tr">${Tx`Toca para darle la vuelta`}</span>`}</button>${btAudio(l, t[0])}</div>`,
    d ? `<div class="s-acc"><button class="bt sec" data-a="sabia" data-v="0">${ic('x')}${Tx`No la sabía`}</button><button class="bt pri" data-a="sabia" data-v="1">${ic('check')}${Tx`La sabía`}</button></div>` : `<div class="s-acc"><button class="bt pri" data-a="gira">${Tx`Darle la vuelta`}</button></div>`);
  if (!d && S.auto) suena(l, t[0]); $('#naipe').focus({ preventScroll: true });
}
function memoria() { const j = JG; marco(0, Tx`${j.turnos} turnos`, `<h1 class="enun">${Tx`Encuentra las parejas`}</h1><div class="memo">${j.c.map((x, i) => `<button class="mc" data-a="mcarta" data-i="${i}" aria-label="${Tx`Carta ${i + 1}, tapada`}">${ic('waves')}</button>`).join('')}</div>`); }
function carta(i) {
  const j = JG, x = j.c[i]; if (j.ab.length === 2 || j.ab.includes(i) || x.ok) return; const b = $$('.mc')[i]; b.classList.add('ab'); b.setAttribute('aria-label', x.t); b.innerHTML = `<span ${lang(x.l)}>${esc(x.t)}</span>`; if (x.l === JG.l) suena(x.l, x.t); j.ab.push(i); if (j.ab.length < 2) return;
  j.turnos++; $('#jder').textContent = pl(j.turnos, 'turno'); const [a, c] = j.ab, ok = j.c[a].k === j.c[c].k; apunta(ok, ok ? x.k : null);
  j.esp = setTimeout(() => { if (JG !== j) return; [a, c].forEach(n => { const q = $$('.mc')[n]; if (ok) { j.c[n].ok = 1; q.classList.add('ok'); q.disabled = true; } else { q.classList.remove('ab'); q.innerHTML = ic('waves'); q.setAttribute('aria-label', Tx`Carta ${n + 1}, tapada`); } }); j.ab = []; if (ok) { pip(true); j.hechas++; $('#jbarra i').style.width = j.hechas / 6 * 100 + '%'; if (j.hechas === 6) finJuego(Tx('Seis parejas'), Tx`Las has encontrado en ${j.turnos} turnos.`, Math.max(5, 26 - j.turnos), ['memo', j.turnos, true]); } }, ok ? 450 : 1000);
}
/* solo entran formas que no coinciden con las de ninguna otra lengua del curso */
function tandaLengua() {
  const r = [], uso = {}; for (const w of baraja(U.filter(u => abiertoNivel(S.curso, u.nivel) || u.n < 9).flatMap(u => u.w))) for (const l of baraja(CURSOS.map(vr))) {
    if ((uso[l] || 0) >= 3) continue; const fr = r.length % 2 === 1, f = x => norma(fr ? w.e[x] : w[x][0]), t = f(l);
    if (FORMAS.some(x => cu(x) !== cu(l) && f(x) === t) || (!fr && FORMAS.some(x => cu(x) !== cu(l) && LEX[x].has(t)))) continue;
    uso[l] = (uso[l] || 0) + 1; r.push({ w, l, fr }); break; }
  return baraja(r.slice(0, 10));
}
function deQue() {
  const j = JG; if (j.i >= j.q.length) { finJuego(Tx('Oído de políglota'), Tx`Has reconocido ${j.ok} de ${j.q.length}.`, j.ok * 3, ['lengua', j.ok]); return; }
  const x = j.q[j.i], t = x.fr ? x.w.e[x.l] : x.w[x.l][0]; j.parado = false;
  marco(j.i / j.q.length * 100, Tx`${j.i + 1} de ${j.q.length}`, `<h1 class="enun">${Tx`¿De qué lengua es?`}</h1><div class="preg"><p>${esc(t)}</p></div><div class="lenguas">${CURSOS.map(vr).map((l, i) => `<button class="op" data-a="jop" data-i="${i}" style="--agua:var(--${l});--agua-t:var(--${l}-t)">${chapa(l)}<span>${LG[cu(l)].n}</span></button>`).join('')}</div>`);
}
function eligeLengua(i) {
  const j = JG, x = j.q[j.i], ok = CURSOS[i] === cu(x.l), f = l => x.fr ? x.w.e[l] : x.w[l][0]; j.parado = true; apunta(ok); pip(ok); $$('.op').forEach((b, n) => { b.disabled = true; if (CURSOS[n] === cu(x.l)) b.classList.add('bien'); else if (n === i) b.classList.add('mal'); });
  const p = $('#spie'); p.hidden = false; p.className = 's-pie ' + (ok ? 'ok' : 'ko'); p.innerHTML = `<div class="res" role="status"><h2>${ic(ok ? 'check' : 'x')}${ok ? Tx('Correcto') : Tx`Es ${LG[cu(x.l)].en}`}</h2><p>${esc(sg(x.fr ? x.w.e : x.w))}</p><dl class="cinco">${filasL(f).map(([l, n]) => `<div><dt>${n}</dt><dd ${lang(l)}>${esc(f(l))}</dd></div>`).join('')}</dl></div><div class="s-acc"><button class="bt pri" data-a="jsig" id="bsig">${Tx`Continuar`}</button></div>`; $('#bsig').focus({ preventScroll: true });
}
/* pronunciar: la grabación no sale del dispositivo ni se guarda */
let micro = null, graba = null;
function sueltaMicro() { if (graba && graba.state === 'recording') { graba.onstop = null; graba.stop(); } graba = null; if (micro) { micro.getTracks().forEach(t => t.stop()); micro = null; } if (JG && JG.url) { URL.revokeObjectURL(JG.url); JG.url = null; } }
function pronuncia() {
  const j = JG, l = j.l; if (j.i >= j.q.length) { finJuego(Tx('Buena práctica'), Tx`Has dicho ${pl(j.n, 'palabra')} en voz alta.`, 5 + j.n); return; }
  const w = palabra(j.q[j.i]), t = w[l], puede = !!(navigator.mediaDevices && window.MediaRecorder);
  marco(j.i / j.q.length * 100, Tx`${j.i + 1} de ${j.q.length}`, `<h1 class="enun">${Tx`Dilo en voz alta`}</h1><div class="grande"><h2 ${lang(l)}>${esc(t[0])}</h2>${btAudio(l, t[0])}</div>${t[2] ? `<p class="fon">[${esc(t[2])}]${t[3] ? ` <span>${Tx`acento: ${esc(t[3])}`}</span>` : ''}</p>` : ''}<p>${esc(sg(w, l))}</p>${puede ? `<div class="grabar"><button class="bt-aud" id="bgraba" data-a="graba" aria-label="${Tx`Grabar`}">${ic('mic')}</button><p id="gtxt">${Tx`Toca para grabarte`}</p></div><p class="tr">${Tx`La grabación se queda en este dispositivo y se borra al pasar de palabra.`}</p>` : `<p class="tr">${Tx`Este navegador no permite grabar. Escucha el modelo y repítelo en voz alta.`}</p>`}${puedeDictar(l) ? `<div class="grabar"><button class="bt-aud lento" id="bdicta" data-a="dicta" aria-label="${Tx`Comprobar mi pronunciación`}">${ic('audio-lines')}</button><p id="dtxt" role="status">${Tx`Comprobar si se entiende`}</p></div>` : ''}${conVoz(l) ? '' : `<p class="tr">${Tx`En ${LG[l].en} no hay voz modelo. Guíate por la fonética.`}</p>`}`, `<div class="s-acc"><button class="bt sec" data-a="dicha" data-v="0">${Tx`Repasarla`}</button><button class="bt pri" data-a="dicha" data-v="1">${Tx`Me ha salido bien`}</button></div>`);
  if (S.auto) suena(l, t[0]);
}
async function grabar() {
  const j = JG, b = $('#bgraba'), tx = $('#gtxt'); if (graba && graba.state === 'recording') { graba.stop(); return; } if (j.pide) return; j.pide = true;
  try { micro = micro || await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { j.pide = false; if (JG === j && tx.isConnected) tx.textContent = Tx('Sin acceso al micrófono. Actívalo en los permisos del navegador para grabarte.'); return; } j.pide = false;
  if (JG !== j || !b.isConnected) { sueltaMicro(); return; } if (audioEl) audioEl.pause();
  const tr = []; graba = new MediaRecorder(micro); graba.ondataavailable = e => tr.push(e.data);
  graba.onstop = () => { if (JG !== j || !b.isConnected) return; if (j.url) URL.revokeObjectURL(j.url); j.url = URL.createObjectURL(new Blob(tr, { type: graba.mimeType })); b.classList.remove('rec'); b.innerHTML = ic('mic'); b.setAttribute('aria-label', Tx('Grabar otra vez')); const w = palabra(j.q[j.i])[j.l][0]; tx.innerHTML = `<button class="bt sec" data-a="oyeme">${ic('play')}${Tx`Tu voz`}</button>${tieneAudio(j.l, w) ? `<button class="bt sec" data-a="son" data-l="${j.l}" data-t="${esc(w)}">${ic('volume-2')}${Tx`Modelo`}</button>` : ''}`; };
  graba.start(); b.classList.add('rec'); b.innerHTML = ic('square'); b.setAttribute('aria-label', Tx('Parar')); tx.textContent = Tx('Grabando. Toca para parar.'); j.esp = setTimeout(() => { if (graba && graba.state === 'recording') graba.stop(); }, 8000);
}
function oyeme() { if (!JG || !JG.url) return; if (!audioEl) audioEl = new Audio(); audioEl.pause(); audioEl.onended = audioEl.onpause = null; audioEl.src = JG.url; audioEl.playbackRate = 1; audioEl.play().catch(() => { }); }

/* ---------- prueba de nivel ---------- */
function finNivel() {
  const s = SES, l = s.l, h = Math.min(s.hasta || 0, NIV.length - 1), n = NIV[h]; S.ses = null; guardar(); fase = 'fin';
  $('#sesion').innerHTML = `<main class="s-fin" tabindex="-1" id="scu">${escena(l, oscuro(), 'fondo-fin')}<div class="fin">${gato('feliz')}<h1>${Tx`Empieza en ${n}`}</h1><p>${Tx`Has acertado ${s.ok} de ${s.res.length}. ${h ? Tx`Se abren los tramos anteriores a ${n} para que entres donde quieras.` : Tx('Lo mejor es empezar por el nacimiento del río.')}`}</p><p class="tr">${Tx`Es una recomendación. El nivel solo se consigue aprobando su examen.`}</p><div class="s-acc">${h ? `<button class="bt sec" data-a="cierra">${Tx`Empezar desde A1`}</button>` : ''}<button class="bt pri" data-a="ponini" data-v="${h}" id="bfin">${Tx`Empezar en ${n}`}</button></div></div></main>`; $('#bfin').focus({ preventScroll: true });
}

/* ---------- lecturas ---------- */
/* formas de las lecturas que vienen de una palabra del curso, revisadas una a una */
const FAM = {"it":{"vivo":"vivere","maestra":"maestro","cugine":"cugino","nonni":"nonno","vivono":"vivere","fredda":"freddo","apre":"aprire","mangia":"mangiare","nevicato":"nevicare","tutta":"tutto","strade":"strada","bianche":"bianco","bambini":"bambino","giocavano":"giocare","mangiato":"mangiare","tutti":"tutto","orecchie":"orecchio","lunghe":"lungo","arrivati":"arrivare","valigie":"valigia","arriveremo":"arrivare","molti":"molto","viveva":"vivere","trovò":"trovare","ferito":"ferita","curò":"curare","giovani":"giovane","trovassero":"trovare","funzioni":"funzionare","piccole":"piccolo","aziende":"azienda","vicini":"vicino","scrivo":"scrivere","perdiamo":"perdere","perdoni":"perdonare","costruito":"costruire","pochi":"poco","documenti":"documento"},"arn":{"viui":"víuer","mèstra":"mèstre","cosines":"cosin","pairins":"pairin","viuen":"víuer","daurís":"daurir","minge":"minjar","nheuèc":"nheuar","carrèrs":"carrèr","blanqui":"blanc","barrada":"barrar","mainatges":"mainatge","jogauen":"jogar","mingèrem":"minjar","tarde":"tard","gessec":"gésser","perdut":"pèrder","aurelhes":"aurelha","longues":"long","arribèrem":"arribar","maletes":"maleta","arribem":"arribar","viuie":"víuer","trapèc":"trapar","herit":"herida","suenhèc":"suenhar","joeni":"joen","volerien":"voler","trapèssen":"trapar","foncione":"foncionar","petites":"petit","empreses":"empresa","ajudes":"ajudar","vesins":"vesin","escrigui":"escríuer","perdam":"pèrder","sentí":"sénter","demori":"demorar","perdones":"perdonar","bastit":"bastir","documents":"document","parlen":"parlar","destruïc":"destruïr","perdent":"pèrder"},"ca":{"mestra":"mestre","cosines":"cosí","avis":"àvia","viuen":"viure","freda":"fred","obre":"obrir","menja":"menjar","carrers":"carrer","blancs":"blanc","tancada":"tancar","nens":"nena","jugaven":"jugar","tarda":"tard","perdut":"perdre","orelles":"orella","llargues":"llarg","hores":"hora","maletes":"maleta","arribem":"arribar","molts":"molt","ferit":"ferida","cantava":"cantar","joves":"jove","voldrien":"voler","trobessin":"trobar","funcioni":"funcionar","empreses":"empresa","petites":"petit","ajudes":"ajudar","escric":"escriure","espero":"esperar","perdonis":"perdonar","construït":"construir","documents":"document","perdent":"perdre"},"va":{"mestra":"mestre","cosines":"cosí","iaios":"iaio","viuen":"viure","freda":"fred","obri":"obrir","menja":"menjar","carrers":"carrer","blancs":"blanc","tancada":"tancar","xiquets":"xiquet","jugaven":"jugar","perdut":"perdre","orelles":"orella","llargues":"llarg","hores":"hora","maletes":"maleta","arribem":"arribar","molts":"molt","ferit":"ferida","cantava":"cantar","jóvens":"jove","voldrien":"voler","trobaren":"trobar","funcione":"funcionar","empreses":"empresa","ajudes":"ajudar","escric":"escriure","perdones":"perdonar","construït":"construir","documents":"document","perdent":"perdre"},"arg":{"vivo":"vivir","mayestra":"mayestro","primas":"primo","lolos":"lolo","viven":"vivir","ubre":"ubrir","mincha":"minchar","bebe":"beber","nevó":"nevar","carreras":"carrera","blancas":"blanco","zarrada":"zarrar","ninos":"nino","chugaban":"chugar","minchemos":"minchar","salió":"salir","perdiu":"perder","orellas":"orella","largas":"largo","pleguemos":"plegar","horas":"hora","maletas":"maleta","cuan":"cuán","muitos":"muito","viviba":"vivir","feriu":"ferida","cudió":"cudiar","cantaba":"cantar","chóvens":"choven","funcione":"funcionar","interpresas":"interpresa","chicotas":"chicot","aduyas":"aduyar","vecinos":"vecino","escribo":"escribir","perdamos":"perder","sentié":"sentir","aspero":"asperar","perdones":"perdonar","construyiu":"construyir","pocos":"poco","documentos":"documento","charran":"charrar","destruyó":"destruyir","vende":"vender","perdendo":"perder","sentiu":"sentir"}};
function glosaDe(l, crudo) {
  const p = piezas(crudo).sort((a, b) => b.length - a.length)[0]; if (!p) return null; const q = limpia(p);
  const w = ENT.find(w => w[l] && piezas(w[l][0]).length <= 2 && piezas(quitaArt(l, norma(w[l][0]))).join(' ') === q); if (w) return { t: w[l][0], s: sg(w, l), f: w[l][2] };
  const c = buscaConj(l, q)[0]; if (c) { const v = ENT.find(w => w[l] && norma(w[l][0]) === norma(c.v)); return { t: q, s: `${v ? Tx`de «${c.v}», ${sg(v, l)}` : Tx`forma de «${c.v}»`} (${c.t}, ${c.p})` }; }
  const m = FAM[l]?.[q]; if (m) { const v = ENT.find(w => w[l] && w[l][0] === m); if (v) return { t: q, s: Tx`de la familia de «${m}», ${sg(v, l)}` }; }
  return null;
}
function toca(b) {
  const e = SES.q[SES.i], g = $('#glosa'), t = b.textContent.replace(/[.,;:!?¡¿«»"“”()…]/g, ''), f = LV.l[e.x - 1].s[+b.dataset.s], x = glosaDe(e.l, t); $$('.tk.on').forEach(k => k.classList.remove('on')); b.classList.add('on');
  g.hidden = false; g.innerHTML = `<div>${x && tieneAudio(e.l, x.t) ? btAudio(e.l, x.t) : ''}<p><b ${lang(e.l)}>${esc(t)}</b>${x ? ` <span>${esc(x.s)}</span>` : ''}</p></div><p class="tr">${x ? Tx('En esta frase: ') : Tx('Está en esta frase: ')}${esc(sg(f, e.l))}</p>`;
}
function oirTodo(b) {
  const e = SES.q[SES.i], F = LV.l[e.x - 1].s, para = () => { $$('.texto .lee').forEach(p => p.classList.remove('lee')); b.innerHTML = ic('play') + `<span>${Tx`Escuchar todo`}</span>`; delete b.dataset.on; };
  if (b.dataset.on) { if (audioEl) audioEl.pause(); para(); return; } b.dataset.on = 1; b.innerHTML = ic('pause') + `<span>${Tx`Parar`}</span>`;
  const va = i => { if (!b.isConnected || !b.dataset.on) return; $$('.texto .lee').forEach(p => p.classList.remove('lee')); if (i >= F.length) { para(); return; } const p = $(`.texto p[data-s="${i}"]`); p.classList.add('lee'); p.scrollIntoView({ block: 'nearest' }); suena(e.l, F[i][e.l], false, null, () => va(i + 1)).then(x => { if (!x && b.isConnected) para(); }); }; va(0);
}
function pista() {
  const e = SES.q[SES.i], s = Array.isArray(e.sol) ? e.sol[0] : e.sol || e.q; e.pi = Math.min(3, (e.pi || 0) + 1); let p = $('#pista'); if (!p) { p = document.createElement('p'); p.id = 'pista'; p.className = 'pista'; p.setAttribute('role', 'status'); $('.ej').append(p); }
  const w = s.split(' '); p.innerHTML = `${ic('lightbulb')}<span>${e.t === 'or' || w.length > 3 ? Tx`Empieza por «${esc(w.slice(0, e.pi).join(' '))}»` : `${esc([...s].map((c, i) => i < e.pi || /[\s'’-]/.test(c) ? c : '_').join(' '))}`}</span>`; p.scrollIntoView({ block: 'nearest' }); $('#resp')?.focus({ preventScroll: true });
}

/* ---------- buscador ---------- */
function abreBusca() { if (SES || JG || !S.curso) return; modal(`<label class="busca">${ic('search')}<input id="bglobal" type="search" placeholder="${Tx`Palabra, tema, lectura`}" aria-label="${Tx`Buscar en todo el curso`}" autocapitalize="off" autocorrect="off" spellcheck="false"></label><div id="rglobal">${resultados('')}</div>`, 'ancho buscador'); $('#bglobal').focus(); }
function resultados(q) {
  const l = S.curso, p = plano(q.toLowerCase().trim()), h = (...t) => t.some(x => x && plano(x.toLowerCase()).includes(p)); if (!p) return `<p class="tr">${Tx`Busca en ${LG[l].en} o en ${LG[LS(l)].en}. También encuentra gramática, lecturas, unidades y cultura.`}</p>`;
  const o = k => { const w = palabra(k), a = plano(w[l][0].toLowerCase()), b = plano(sg(w, l).toLowerCase()); return a === p || b === p ? 0 : a.startsWith(p) || b.startsWith(p) ? 1 : 2; };
  const G1 = [[Tx('Palabras'), todasClaves(l).filter(k => h(palabra(k)[l][0], sg(palabra(k), l))).sort((a, b) => o(a) - o(b)).slice(0, 8).map(k => ['pal', `data-k="${k}"`, 'library', palabra(k)[l][0], sg(palabra(k), l)])],
  [Tx('Gramática'), LV.g[l].filter(g => h(g.t, ...g.R)).slice(0, 4).map(g => ['tema', `data-v="${g.n}"`, 'book-open-text', g.t, Tx`Tema ${g.n}, nivel ${U[g.n - 1].nivel}`])],
  [Tx('Unidades'), U.filter(u => h(u.t, u.tema)).slice(0, 3).map(u => ['irunidad', `data-v="${u.n}"`, 'waves', u.t, Tx`Unidad ${u.n}, nivel ${u.nivel}`])],
  [Tx('Básicos'), LV.b.filter(b => h(b.t)).slice(0, 3).map(b => ['irpack', `data-v="${b.id}"`, b.ic, b.t, Tx('Lo básico')])],
  [Tx('Lecturas'), LV.l.filter(x => h(x.t)).slice(0, 3).map(x => abiertoNivel(l, x.nivel) ? ['lectura', `data-v="${x.n}"`, 'feather', x.t, Tx`Lectura de ${x.nivel}`] : ['aviso', `data-v="${Tx`Esa lectura se abre en ${x.nivel}.`}"`, 'lock', x.t, Tx`Se abre en ${x.nivel}`])],
  [Tx('Cultura'), LV.c[l].map((x, i) => [x, i]).filter(([x]) => h(x[0])).slice(0, 3).map(([x, i]) => ['cultura', `data-v="${i}"`, 'landmark', x[0], Tx('Cultura')])]].filter(g => g[1].length);
  return G1.length ? G1.map(([t, r]) => `<section><h3>${t}</h3><ul class="recos">${r.map(x => `<li><button data-a="${x[0]}" ${x[1]}>${ic(x[2])}<span><b>${esc(x[3])}</b><small>${esc(x[4])}</small></span></button></li>`).join('')}</ul></section>`).join('') : `<div class="vacio">${gato('duda')}<p>${Tx`Nada coincide con «${esc(q)}».`}</p></div>`;
}

/* ---------- diploma y recordatorio ---------- */
const baja = (b, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); };
async function diploma(n) {
  const l = S.curso, e = C(l).ex[n]; if (!e || !e.ok) return; const W = 1600, H = 1130, c = document.createElement('canvas'), x = c.getContext('2d'), p = PAL[l]; c.width = W; c.height = H;
  await Promise.all(['700 80px Bricolage', '400 34px Andika', '700 34px Andika'].map(f => document.fonts.load(f, 'Aàñ').catch(() => { })));
  const im = async (svg, X, Y, A, B) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); x.drawImage(i, X, Y, A, B); };
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); await im(escena(l, false).replace('<svg ', '<svg width="1600" height="587" '), 0, H - 587, W, 587); const g = x.createLinearGradient(0, H - 587, 0, H - 420); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, H - 588, W, 170);
  x.save(); x.beginPath(); x.arc(175, 155, 75, 0, 7); x.clip(); await im(gato('feliz').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" '), 100, 80, 150, 150); x.restore();
  const t = (s, f, y, col = '#12343b', X = 100) => { x.font = f; x.fillStyle = col; let k = 1; while (x.measureText(s).width > W - X - 100 && k > .5) { k -= .05; x.font = f.replace(/(\d+)px/, (_, z) => Math.round(z * k) + 'px'); } x.fillText(s, X, y); };
  t('LinguaViva', '700 54px Bricolage', 172, '#12343b', 280); t(Tx`${LG[l].n}, nivel ${n}`, '700 104px Bricolage', 350, mezclaC(p.w, '#12343b', .35)); t(S.nombre ? Tx`${S.nombre} ha superado el examen con un ${e.pct} %.` : Tx`Examen superado con un ${e.pct} %.`, '400 42px Andika', 425); t(Tx`${e.f.split('-').reverse().join('/')}. Diploma personal de LinguaViva, sin validez oficial.`, '400 28px Andika', 478, '#48646a');
  c.toBlob(b => { if (b) { baja(b, `diploma-${LG[l].en.normalize('NFD').replace(/[^a-z]/g, '')}-${n}.png`); aviso(Tx('Diploma guardado en tus descargas.')); } }, 'image/png');
}
function recordatorio() {
  const dias = $('#adias')?.value || '', h = ($('#ahora')?.value || '19:00').replace(':', ''); let i = +h > new Date().getHours() * 100 + new Date().getMinutes() ? 0 : 1; while (dias && !dias.split(',').includes(['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][new Date(masDias(i) + 'T12:00').getDay()])) i++;
  const f = masDias(i).replace(/-/g, '');
  baja(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LinguaViva//ES', 'BEGIN:VEVENT', `UID:linguaviva-${f}-${h}@local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${f}T${h}00`, 'DURATION:PT10M', dias ? `RRULE:FREQ=WEEKLY;BYDAY=${dias}` : 'RRULE:FREQ=DAILY', Tx('SUMMARY:Estudiar en LinguaViva'), 'BEGIN:VALARM', 'ACTION:DISPLAY', Tx('DESCRIPTION:Estudiar en LinguaViva'), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' }), 'recordatorio-linguaviva.ics'); aviso(Tx('Abre el archivo descargado para añadirlo a tu calendario.'));
}
