'use strict';
/* Palabra oculta, crucigrama, pesca de palabras y manos libres */
const letras = t => plano(t.toLowerCase()).replace(/[^a-z]/g, '');
const suelta = t => /^[\p{L}·]+$/u.test(t);
const FILAS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const teclado = (est = {}) => `<div class="kt" role="group" aria-label="${Tx`Teclado`}">${FILAS.map((f, i) => `<div>${i === 2 ? `<button class="k an" data-a="tecla" data-t="Enter" aria-label="${Tx`Comprobar`}">${ic('check')}</button>` : ''}${[...f].map(c => `<button class="k ${est[c] || ''}" data-a="tecla" data-t="${c}" aria-label="${c.toUpperCase()}${est[c] ? { bi: Tx(', en su sitio'), ca: Tx(', en otro sitio'), no: Tx(', no está') }[est[c]] : ''}">${c.toUpperCase()}</button>`).join('')}${i === 2 ? `<button class="k an" data-a="tecla" data-t="Backspace" aria-label="${Tx`Borrar`}">${ic('delete')}</button>` : ''}</div>`).join('')}</div>`;

/* ---------- palabra oculta: una al día en cada lengua ---------- */
const diaN = (h = hoy()) => { const [a, m, d] = h.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const POZO = {};
const pozo = l => POZO[l] || (POZO[l] = CLAVES.filter(k => { const t = palabra(k)[l][0]; return suelta(t) && letras(t).length >= 4 && letras(t).length <= 7 && !t.includes('·'); }));
/* en catalán, solo palabras iguales en las dos variedades: así se puede cambiar a medias */
function ocultaHoy(l, d = diaN()) { /* nunca la misma palabra en dos lenguas el mismo día */
  const ya = new Set(); for (const x of CURSOS) { const p = x === 'ca' ? pozo(x).filter(k => palabra(k).ca[0] === palabra(k).va[0]) : pozo(x); let i = (d * 131 + FORMAS.indexOf(x) * 47) % p.length; while (ya.has(palabra(p[i]).es)) i = (i + 1) % p.length; if (x === cu(l)) return p[i]; ya.add(palabra(p[i]).es); }
}
const OC = l => C(l).oculta || (C(l).oculta = { d: '', g: [], fin: 0, jug: 0, gan: 0, sr: 0, ult: '', dist: [0, 0, 0, 0, 0, 0] });
function marcasO(g, s) { const r = Array(s.length).fill('no'), q = [...s]; [...g].forEach((c, i) => { if (s[i] === c) { r[i] = 'bi'; q[i] = 0; } }); [...g].forEach((c, i) => { if (r[i] === 'bi') return; const x = q.indexOf(c); if (x >= 0) { r[i] = 'ca'; q[x] = 0; } }); return r; }
function oculta(l, libre) {
  const o = OC(l); if (!libre && o.d !== hoy()) { Object.assign(o, { d: hoy(), g: [], fin: 0 }); guardar(); }
  const k = libre ? toma(pozo(l).filter(x => C(l).pal[x] || uDe(x) < 5), 1)[0] : ocultaHoy(l); abreJuego({ m: 'oculta', libre, k, s: letras(palabra(k)[l][0]), g: libre ? [] : [...o.g], ac: '', tecla: teclaO }); if (!libre && o.fin) finO(true); else pintaO();
}
function rejO(j, gira = -1) { return `<div class="rejo" style="--n:${j.s.length}" role="img" aria-label="${Tx`${pl(j.g.length, 'intento')} de 6`}">${Array.from({ length: 6 }, (_, f) => { const g = j.g[f], m = g && marcasO(g, j.s), t = g || (f === j.g.length ? j.ac : ''); return `<div class="fo_ ${f === gira ? 'gira' : ''}">${Array.from({ length: j.s.length }, (_, i) => `<i class="${m ? m[i] : t[i] ? 'll' : ''}" style="--i:${i}">${(t[i] || '').toUpperCase()}</i>`).join('')}</div>`; }).join('')}</div>`; }
function pintaO(gira) {
  const j = JG, l = j.l, w = palabra(j.k), e = {}; j.g.forEach(g => marcasO(g, j.s).forEach((m, i) => { const c = g[i], v = { no: 1, ca: 2, bi: 3 }; if (!e[c] || v[m] > v[e[c]]) e[c] = m; }));
  const pi = j.g.length >= 4 ? Tx`Significa «${esc(sg(w, l))}».` : j.g.length >= 2 ? Tx`Tema: ${esc(unidad(uDe(j.k)).tema.toLowerCase())}. Es ${{ n: Tx('un sustantivo'), v: Tx('un verbo'), adj: Tx('un adjetivo'), adv: Tx('un adverbio'), i: Tx('una expresión') }[w.cat]}.` : Tx`${j.s.length} letras, sin contar tildes. Hay pistas al segundo y al cuarto fallo.`;
  marco(j.g.length / 6 * 100, Tx`${Math.min(6, j.g.length + 1)} de 6`, `<h1 class="enun">${j.libre ? Tx('Palabra oculta') : Tx`Palabra oculta de hoy en ${LG[l].en}`}</h1><p class="tr" id="opista" role="status">${pi}</p>${rejO(j, gira)}${teclado(e)}`); $('#sesion .ej').classList.add('jo'); $('#scu').focus({ preventScroll: true });
}
function teclaO(t) {
  const j = JG; if (j.quieto) return; const fila = () => { const f = $$('.fo_')[j.g.length]; $$('i', f).forEach((c, i) => { c.textContent = (j.ac[i] || '').toUpperCase(); c.className = j.ac[i] ? 'll' : ''; }); };
  if (/^[a-z]$/.test(t)) { if (j.ac.length < j.s.length) { j.ac += t; tic_(); fila(); } return; } if (t === 'Backspace') { j.ac = j.ac.slice(0, -1); fila(); return; } if (t !== 'Enter') return;
  if (j.ac.length < j.s.length) { $$('.fo_')[j.g.length].classList.remove('niega'); void $('.rejo').offsetWidth; $$('.fo_')[j.g.length].classList.add('niega'); aviso(Tx`Faltan letras: son ${j.s.length}.`); return; }
  const g = j.ac, l = j.l; j.g.push(g); j.ac = ''; const ok = g === j.s, fin = ok || j.g.length === 6, o = OC(l); if (!j.libre) { o.g = [...j.g]; }
  if (fin && !j.libre) { o.fin = ok ? 1 : 2; o.jug++; if (ok) { o.gan++; o.dist[j.g.length - 1]++; o.sr = o.ult === masDias(-1) ? o.sr + 1 : 1; o.ult = hoy(); } else o.sr = 0; }
  if (fin) { const p = C(l).pal[j.k]; if (p) repasa(l, j.k, ok); const d = dia(); d.ej++; if (ok) d.ok++; } guardar(); pintaO(j.g.length - 1); const esp = sinMov() ? 100 : 260 + j.s.length * 110; j.quieto = true;
  j.esp = setTimeout(() => { if (JG !== j) return; j.quieto = false; if (fin) finO(false); else toca_([[330, 0, .12, 'triangle', .08]]); }, fin ? esp + 500 : esp);
}
function finO(ya) {
  const j = JG, l = j.l, w = palabra(j.k), ok = j.g.at(-1) === j.s, o = OC(l), t = w[l][0];
  j.extra = `${rejO(j)}<div class="sol-o">${btAudio(l, t)}<div><b ${lang(l)}>${esc(t)}</b><p>${esc(sg(w, l))}</p><p class="tr" ${lang(l)}>${esc(w.e[l])}</p></div></div>${j.libre ? '' : `<p class="tr">${Tx`${pl(o.gan, 'acertada')} de ${o.jug}. Días seguidos: ${o.sr}. Mañana hay otra palabra.`}</p><button class="bt sec" data-a="ocomp">${ic('share-2')}${Tx`Compartir el resultado`}</button>`}<button class="bt lin" data-a="olibre">${Tx`Jugar otra que no cuenta`}</button>`;
  if (ya) { $('#sesion').innerHTML = `<main class="s-fin" tabindex="-1" id="scu">${escena(l, oscuro(), 'fondo-fin')}<div class="fin">${gatoSuelto(ok ? 'feliz' : 'duda')}<h1>${ok ? Tx('Ya la has descubierto') : Tx('Hoy se te ha escapado')}</h1>${j.extra}<div class="s-acc"><button class="bt pri" data-a="jfin" id="bfin">${Tx`Continuar`}</button></div></div></main>`; j.fin = true; j.tecla = null; $('#bfin').focus({ preventScroll: true }); return; }
  finJuego(ok ? Tx('La has descubierto') : Tx('Se te ha escapado'), ok ? Tx`En ${pl(j.g.length, 'intento')}.` : Tx('Ahora ya sabes una palabra más.'), ok ? (j.libre ? 6 : 22 - j.g.length * 2) : 3); $('#sesion [data-a=modo]')?.remove();
}
async function comparteO() {
  const j = JG, l = j.l, t = Tx`LinguaViva, palabra oculta en ${LG[l].en}, ${hoy().split('-').reverse().slice(0, 2).join('/')}: ${j.g.at(-1) === j.s ? j.g.length : 'X'}/6\n${j.g.map(g => marcasO(g, j.s).map(m => ({ bi: '🟩', ca: '🟨', no: '⬜' }[m])).join('')).join('\n')}`; comparte({ text: t }, t);
}
async function comparte(d, texto) {
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches && (!d.files || navigator.canShare?.(d))) { await navigator.share(d); return true; } } catch (e) { if (e.name === 'AbortError') return true; }
  if (texto) { try { await navigator.clipboard.writeText(texto); aviso(Tx('Resultado copiado. Pégalo donde quieras.')); } catch (e) { modal(`<h2>${Tx`Tu resultado`}</h2><textarea rows="8" readonly>${esc(texto)}</textarea>`); } } return false;
}

/* ---------- crucigrama: se genera con tus palabras ---------- */
function creaCruci(l, ks, max = 10, nmax = 9) {
  const W = [], v = new Set(); for (const k of baraja(ks)) { const t = palabra(k)[l][0], a = letras(t); if (!suelta(t) || t.includes('·') || a.length < 3 || a.length > max || v.has(a) || v.has(sg(palabra(k), l)) || norma(sg(palabra(k), l)) === norma(t)) continue; v.add(a); v.add(sg(palabra(k), l)); W.push({ k, a }); if (W.length === 40) break; }
  let mejor = null; for (let z = 0; z < 40; z++) {
    const G = {}, P = [], q = baraja(W).slice(0, 22).sort((a, b) => b.a.length - a.a.length); let m = [0, 0, 0, 0]; const en = (x, y) => G[x + ',' + y];
    const cabe = (a, x, y, h) => { const L = a.length, X = [Math.min(m[0], x), Math.min(m[1], y), Math.max(m[2], x + (h ? L - 1 : 0)), Math.max(m[3], y + (h ? 0 : L - 1))]; if (P.length && (X[2] - X[0] >= max || X[3] - X[1] >= max)) return 0; let c = 0; if (en(h ? x - 1 : x, h ? y : y - 1) || en(h ? x + L : x, h ? y : y + L)) return 0; for (let i = 0; i < L; i++) { const p = h ? x + i : x, r = h ? y : y + i, o = en(p, r); if (o) { if (o !== a[i]) return 0; c++; } else if (en(h ? p : p - 1, h ? r - 1 : r) || en(h ? p : p + 1, h ? r + 1 : r)) return 0; } return c === L ? 0 : c; };
    const pon = (w, x, y, h) => { [...w.a].forEach((c, i) => { G[(h ? x + i : x) + ',' + (h ? y : y + i)] = c; }); const L = w.a.length; m = P.length ? [Math.min(m[0], x), Math.min(m[1], y), Math.max(m[2], x + (h ? L - 1 : 0)), Math.max(m[3], y + (h ? 0 : L - 1))] : [x, y, x + (h ? L - 1 : 0), y + (h ? 0 : L - 1)]; P.push({ ...w, x, y, h }); };
    if (!q.length) return null; pon(q[0], 0, 0, true); let cr = 0;
    for (const w of q.slice(1)) { if (P.length >= nmax) break; let b = null; for (const p of P) [...p.a].forEach((c, i) => [...w.a].forEach((d, n) => { if (c !== d) return; const h = !p.h, x = p.h ? p.x + i : p.x - n, y = p.h ? p.y - n : p.y + i, s = cabe(w.a, x, y, h); if (s && (!b || s > b[3])) b = [x, y, h, s]; })); if (b) { pon(w, b[0], b[1], b[2]); cr += b[3]; } }
    const pt = P.length * 10 + cr; if (!mejor || pt > mejor.pt) mejor = { pt, P, m, G };
  }
  if (!mejor || mejor.P.length < 4) return null; const { P, m, G } = mejor, A = m[2] - m[0] + 1, H = m[3] - m[1] + 1; P.forEach(p => { p.x -= m[0]; p.y -= m[1]; }); const cel = Object.fromEntries(Object.entries(G).map(([q, c]) => { const [x, y] = q.split(',').map(Number); return [(x - m[0]) + ',' + (y - m[1]), c]; }));
  P.sort((a, b) => a.y - b.y || a.x - b.x); const num = {}; let n = 0; P.forEach(p => { const q = p.x + ',' + p.y; p.n = num[q] || (num[q] = ++n); }); return { P, A, H, cel, num };
}
const casillas = p => [...p.a].map((_, i) => (p.h ? p.x + i : p.x) + ',' + (p.h ? p.y : p.y + i));
function cruci(l) {
  const c = creaCruci(l, [...reserva(l), ...CLAVES.slice(0, 64)].filter(k => !k.includes(':'))); if (!c) { aviso(Tx('No hay palabras suficientes para un crucigrama.')); return; }
  abreJuego({ m: 'cruci', c, v: {}, bien: {}, w: 0, p: 0, pis: 0, tecla: teclaC }); pintaC();
}
function pintaC() {
  const j = JG, c = j.c, l = j.l, li = h => `<section><h2>${h ? Tx('Horizontales') : Tx('Verticales')}</h2><ol>${c.P.map((p, i) => p.h === h ? `<li><button data-a="cpal" data-v="${i}"><b>${p.n}</b><span>${esc(sg(palabra(p.k), l))}</span></button></li>` : '').join('')}</ol></section>`;
  marco(0, Tx`0 de ${c.P.length}`, `<h1 class="oculto">${Tx`Crucigrama en ${LG[l].en}`}</h1><div class="cruz"><div class="cr-g" style="--c:${c.A};--f:${c.H}">${Array.from({ length: c.H }, (_, y) => Array.from({ length: c.A }, (_, x) => { const q = x + ',' + y; return c.cel[q] ? `<button class="cc" data-a="ccel" data-q="${q}" tabindex="-1">${c.num[q] ? `<small>${c.num[q]}</small>` : ''}<span></span></button>` : '<i></i>'; }).join('')).join('')}</div><div class="cr-l">${li(true)}${li(false)}</div></div>`, `<div class="cr-p"><div class="cr-i"><button class="bt-ic" data-a="cmueve" data-v="-1" aria-label="${Tx`Pista anterior`}">${ic('arrow-left')}</button><p id="cpista" role="status"></p><button class="bt-ic" data-a="cletra" aria-label="${Tx`Descubrir una letra`}" title="${Tx`Descubrir una letra`}">${ic('lightbulb')}</button><button class="bt-ic" data-a="cmueve" data-v="1" aria-label="${Tx`Pista siguiente`}">${ic('arrow-right')}</button></div>${teclado()}</div>`);
  $('#sesion .ej').classList.add('jc'); marcaC(); $('#scu').focus({ preventScroll: true });
}
function marcaC() {
  const j = JG, l = j.l, c = j.c, p = c.P[j.w], qs = casillas(p); $$('.cc').forEach(b => { const q = b.dataset.q, i = qs.indexOf(q); b.className = 'cc' + (j.bien[q] ? ' ok' : '') + (i >= 0 ? ' en' : '') + (i === j.p ? ' cur' : ''); b.lastElementChild.textContent = (j.v[q] || '').toUpperCase(); b.setAttribute('aria-label', Tx`Casilla${j.v[q] ? ' ' + j.v[q].toUpperCase() : Tx(' vacía')}`); });
  $('#cpista').innerHTML = `<b>${p.n} ${p.h ? Tx('horizontal') : Tx('vertical')}</b> ${esc(sg(palabra(p.k), l))} <span class="tr">(${p.a.length})</span>`; $$('[data-a=cpal]').forEach(b => { b.classList.toggle('on', +b.dataset.v === j.w); b.classList.toggle('ok', !!c.P[+b.dataset.v].ok); }); const n = c.P.filter(x => x.ok).length; $('#jbarra i').style.width = n / c.P.length * 100 + '%'; $('#jder').textContent = Tx`${n} de ${c.P.length}`;
}
function ponC(ch) { const j = JG, p = j.c.P[j.w], qs = casillas(p), q = qs[j.p]; if (!j.bien[q]) j.v[q] = ch; let n = j.p + 1; while (n < qs.length && j.bien[qs[n]]) n++; j.p = Math.min(n, qs.length - 1); tic_(); compC(); }
function compC() {
  const j = JG, c = j.c; let nuevo = null; c.P.forEach(p => { if (p.ok) return; const qs = casillas(p); if (qs.every(q => j.v[q])) { if (qs.every((q, i) => j.v[q] === p.a[i])) { p.ok = true; nuevo = p; qs.forEach(q => j.bien[q] = 1); if (C(j.l).pal[p.k]) repasa(j.l, p.k, !p.ay, p.ay ? 1 : 3); const d = dia(); d.ej++; d.ok++; } } });
  const p = c.P[j.w], qs = casillas(p); if (nuevo) { pip(true, c.P.filter(x => x.ok).length); suena(j.l, palabra(nuevo.k)[j.l][0]); if (c.P.every(x => x.ok)) { marcaC(); j.tecla = null; j.esp = setTimeout(() => { if (JG === j) { const s = Math.round((Date.now() - j.t0) / 1000); finJuego(Tx('Todo encaja'), Tx`${pl(c.P.length, 'palabra')} en ${Math.floor(s / 60)} min ${s % 60} s${j.pis ? Tx`, con ${pl(j.pis, 'ayuda')}` : Tx(' y sin ayuda')}.`, Math.max(8, c.P.length * 3 - j.pis), ['cruci', s, true]); } }, 900); return; } if (p.ok) mueveC(1, true); }
  marcaC(); if (nuevo) gotasDe($(`.cc[data-q="${casillas(nuevo)[Math.floor(nuevo.a.length / 2)]}"]`), 10); else if (!p.ok && qs.every(q => j.v[q])) { $$('.cc.en:not(.ok)').forEach(b => b.classList.add('mal')); }
}
function mueveC(d, callado) { const j = JG, P = j.c.P; let i = j.w; for (let n = 0; n < P.length; n++) { i = (i + d + P.length) % P.length; if (!P[i].ok || P.every(x => x.ok)) break; } j.w = i; const qs = casillas(P[i]), v = qs.findIndex(q => !j.v[q]); j.p = Math.max(0, v); if (!callado) marcaC(); }
function teclaC(t) {
  const j = JG, p = j.c.P[j.w], qs = casillas(p); if (/^[a-z]$/.test(t)) { ponC(t); return; } if (t === 'Enter' || t === 'Tab') { mueveC(1); return; }
  if (t === 'Backspace') { if (!j.v[qs[j.p]] || j.bien[qs[j.p]]) j.p = Math.max(0, j.p - 1); if (!j.bien[qs[j.p]]) delete j.v[qs[j.p]]; marcaC(); return; }
  const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t]; if (!f) return; const [x, y] = qs[j.p].split(',').map(Number), q = (x + f[0]) + ',' + (y + f[1]); if (j.c.cel[q]) elC(q, !!f[0]);
}
function elC(q, h) { const j = JG, P = j.c.P, c = P.map((p, i) => [p, i, casillas(p).indexOf(q)]).filter(x => x[2] >= 0); let x = h === undefined ? (c.length > 1 && c.some(a => a[1] === j.w) && casillas(P[j.w])[j.p] === q ? c.find(a => a[1] !== j.w) : c.find(a => a[1] === j.w) || c[0]) : c.find(a => a[1] === j.w) || c.find(a => a[0].h === h) || c[0]; j.w = x[1]; j.p = x[2]; marcaC(); }
function letraC() { const j = JG, p = j.c.P[j.w], qs = casillas(p); if (p.ok) return; const i = j.v[qs[j.p]] === p.a[j.p] ? qs.findIndex((q, n) => j.v[q] !== p.a[n]) : j.p; j.pis++; p.ay = 1; j.v[qs[i]] = p.a[i]; j.bien[qs[i]] = 1; j.p = Math.min(i + 1, qs.length - 1); compC(); }

/* ---------- pesca: las palabras bajan por el río ---------- */
function pesca(l) {
  const w = [], v = new Set(); for (const k of baraja(reserva(l))) { const p = palabra(k); if (p[l][0].length > 15 || v.has(sg(p, l)) || v.has(p[l][0]) || norma(sg(p, l)) === norma(p[l][0])) continue; v.add(sg(p, l)); v.add(p[l][0]); w.push(k); }
  if (w.length < 8) { aviso(Tx('No hay palabras suficientes en esta selección.')); return; } abreJuego({ m: 'pesca', pool: w, vidas: 3, r: 0, cierra: () => cancelAnimationFrame(JG && JG.raf) }); redada();
}
function redada() {
  const j = JG, l = j.l, q = toma(j.pool, 5), k = j.pool[j.r % j.pool.length], ks = baraja([k, ...q.filter(x => x !== k)].slice(0, Math.min(5, 3 + Math.floor(j.ok / 4)))), carr = baraja([0, 1, 2, 3, 4]).slice(0, ks.length); j.k = k; j.r++; j.hecho = false;
  marco(Math.min(100, j.ok / Math.max(15, C(l).rec.pesca || 15) * 100), vidas(j.vidas), `<div class="pes-c"><p class="marcador" role="status"><b>${j.ok}</b> ${j.ok === 1 ? 'pescada' : Tx('pescadas')}</p><h1 class="enun">${Tx`Pesca «${esc(sg(palabra(k), l))}»`}</h1></div><div class="rio-p" id="riop" style="background:${paleta(l, oscuro()).w}"><svg class="olas" aria-hidden="true"><defs><pattern id="ola" width="120" height="58" patternUnits="userSpaceOnUse"><path d="M8 30q15 -10 30 0t30 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></pattern></defs><rect width="200%" height="100%" fill="url(#ola)"/></svg>${ks.map((x, i) => `<button class="barca-p" data-a="pez" data-k="${x}" style="--y:${carr[i]}" ${lang(l)}>${esc(palabra(x)[l][0])}</button>`).join('')}</div>`);
  $('#sesion .ej').classList.add('jp'); const R = $('#riop'), W = R.clientWidth, B = $$('.barca-p', R), T = Math.max(3600, 9000 - j.ok * 190), paso = sinMov(); B.forEach((b, i) => { b.a = b.offsetWidth; b.ini = paso ? 12 + (W - b.a - 24) * Math.random() : 24 - b.a - (i % 2 ? 60 : 0) - Math.random() * 40; b.style.transform = `translateX(${b.ini}px)`; });
  j.t = 0; let u = performance.now(); const f = t => { if (JG !== j || j.fin || j.hecho || !R.isConnected) return; const d = Math.min(60, t - u); u = t; if (document.visibilityState === 'visible' && !$('#modal').open) j.t += d; const p = j.t / T; if (!paso) B.forEach((b, i) => { b.style.transform = `translate(${(b.ini + p * (W - b.ini + 10)).toFixed(1)}px,${(Math.sin(j.t / 420 + i * 2) * 4).toFixed(1)}px) rotate(${(Math.sin(j.t / 520 + i) * 1.6).toFixed(2)}deg)`; }); if (p >= 1) { saca(null); return; } j.raf = requestAnimationFrame(f); }; j.raf = requestAnimationFrame(f);
}
function saca(b) {
  const j = JG; if (!j || j.hecho || j.fin) return; const l = j.l, ok = !!b && b.dataset.k === j.k; j.hecho = true; cancelAnimationFrame(j.raf); apunta(ok, j.k); j.serie = ok ? (j.serie || 0) + 1 : 0; pip(ok, j.serie); const B = $$('.barca-p').find(x => x.dataset.k === j.k); B.classList.add('bien'); if (b && !ok) b.classList.add('mal'); if (!ok) { j.vidas--; $('#jder').innerHTML = vidas(j.vidas); const W = $('#riop').clientWidth; B.style.transform = `translateX(${Math.max(8, Math.min(W - B.a - 8, W / 2 - B.a / 2))}px)`; B.style.zIndex = 2; } else gotasDe(b, 14);
  if (!ok || S.auto) suena(l, palabra(j.k)[l][0]); j.esp = setTimeout(() => { if (JG !== j || j.fin) return; if (j.vidas <= 0) finJuego(Tx('Recoges las redes'), Tx`Has pescado ${pl(j.ok, 'palabra')}. La última era «${esc(palabra(j.k)[l][0])}».`, j.ok * 2, ['pesca', j.ok]); else redada(); }, ok ? 420 : 1500);
}

/* ---------- manos libres: escucha seguida ---------- */
const vozEs = l => { const b = { es: 'es', it: 'it', ca: 'ca', va: 'ca' }[LS(l)]; return b && window.speechSynthesis ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(b) && v.localService) : null; };
const diceSig = l => !!(AUD[LS(l)] || vozEs(l)); /* el significado se dice con el audio grabado o, si no lo hay, con la voz del dispositivo */
function libres(l) {
  if (!conVoz(l)) { modal(vozInfo(l)); return; } const ks = [...new Set([...porRepasar(l), ...baraja(reserva(l))])].filter(k => tieneAudio(l, palabra(k)[l][0])).slice(0, 40);
  abreJuego({ m: 'libres', q: ks, i: 0, paso: 0, on: true, es: diceSig(l), oidas: 0, cierra: () => { clearTimeout(esperaL); if (window.speechSynthesis) speechSynthesis.cancel(); if (navigator.mediaSession) { navigator.mediaSession.playbackState = 'none'; for (const a of ['play', 'pause', 'nexttrack', 'previoustrack']) try { navigator.mediaSession.setActionHandler(a, null); } catch (e) { } } if (JG && JG.sue) JG.sue.release().catch(() => { }); }, tecla: t => { if (t === ' ' || t === 'Enter') pausaL(); else if (t === 'ArrowRight') vaL(1); else if (t === 'ArrowLeft') vaL(-1); } });
  if (navigator.wakeLock) { const j = JG; navigator.wakeLock.request('screen').then(w => { if (JG === j) j.sue = w; else w.release(); }).catch(() => { }); }
  if (navigator.mediaSession) for (const [a, f] of [['play', () => JG && !JG.on && pausaL()], ['pause', () => JG && JG.on && pausaL()], ['nexttrack', () => vaL(1)], ['previoustrack', () => vaL(-1)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch (e) { }
  pintaL(); cicloL();
}
let esperaL = 0;
function pintaL() {
  const j = JG, l = j.l, w = palabra(j.q[j.i]), t = w[l];
  marco(j.i / j.q.length * 100, Tx`${j.i + 1} de ${j.q.length}`, `<div class="lib"><div class="lib-g">${gatoSuelto('normal', 'g-vivo')}<span class="ondas" aria-hidden="true">${'<i></i>'.repeat(5)}</span></div><h1 ${lang(l)}>${esc(t[0])}</h1><p class="sig">${esc(sg(w, l))}</p>${w.e ? `<div class="lib-e"><p ${lang(l)}>${esc(w.e[l])}</p><p class="tr">${esc(sg(w.e, l))}</p></div>` : ''}<div class="lib-b"><button class="bt-ic" data-a="lva" data-v="-1" aria-label="${Tx`Anterior`}">${ic('skip-back')}</button><button class="bt-aud" data-a="lpausa" id="lpausa" aria-label="${j.on ? Tx('Pausa') : Tx('Seguir')}">${ic(j.on ? 'pause' : 'play')}</button><button class="bt-ic" data-a="lva" data-v="1" aria-label="${Tx`Siguiente`}">${ic('skip-forward')}</button></div>${diceSig(l) ? `<label class="aj">${Tx`Decir también la traducción`}<input type="checkbox" role="switch" id="les" ${j.es ? 'checked' : ''}></label>` : ''}<p class="tr">${Tx`Dos veces la palabra y una el ejemplo, con pausas para que la repitas. Puedes dejar el móvil a un lado.`}</p></div>`);
  $('#sesion .ej').classList.toggle('para', !j.on); if (navigator.mediaSession && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: t[0], artist: sg(w, l), album: Tx`LinguaViva, ${LG[l].en}` }); navigator.mediaSession.playbackState = j.on ? 'playing' : 'paused'; }
}
function cicloL() {
  const j = JG; if (!j || j.m !== 'libres' || !j.on) return; clearTimeout(esperaL); ultimo = Date.now(); const l = j.l, w = palabra(j.q[j.i]), n = j.paso, sig = ms => { esperaL = setTimeout(() => { if (JG === j && j.on) { j.paso++; cicloL(); } }, ms); }, di = (t, ms, q = l) => suena(q, t, false, null, () => { if (JG === j && j.on && j.paso === n) sig(ms); }).then(ok => { if (!ok && JG === j && j.on && j.paso === n && audioEl.paused) sig(2500); });
  if (n === 0) di(w[l][0], 1500); else if (n === 1) { const z = sg(w, l); if (j.es && tieneAudio(LS(l), z)) { di(z, 700, LS(l)); return; } const v = j.es && vozEs(l); if (!v) { sig(0); return; } const u = new SpeechSynthesisUtterance(z); u.voice = v; u.lang = v.lang; u.volume = S.vol; let h = false; const f = () => { if (!h && JG === j) { h = true; sig(500); } }; u.onend = u.onerror = f; speechSynthesis.cancel(); speechSynthesis.speak(u); esperaL = setTimeout(f, 6000); }
  else if (n === 2) di(w[l][0], 1200); else if (n === 3) { if (w.e && tieneAudio(l, w.e[l])) di(w.e[l], 1900); else sig(0); }
  else { j.oidas++; j.paso = 0; j.i++; if (j.i >= j.q.length) { j.i = 0; finL(); return; } pintaL(); cicloL(); }
}
function finL() { const j = JG; finJuego(Tx('Buen paseo'), Tx`Has escuchado ${pl(j.oidas, 'palabra')} con sus ejemplos.`, Math.max(2, Math.round(j.oidas / 2))); }
function pausaL() { const j = JG; j.on = !j.on; clearTimeout(esperaL); if (!j.on) { if (audioEl) { audioEl.onended = null; audioEl.pause(); } if (window.speechSynthesis) speechSynthesis.cancel(); } pintaL(); if (j.on) cicloL(); $('#lpausa').focus({ preventScroll: true }); }
function vaL(d) { const j = JG; if (!j || j.m !== 'libres') return; clearTimeout(esperaL); if (audioEl) { audioEl.onended = null; audioEl.pause(); } if (window.speechSynthesis) speechSynthesis.cancel(); j.i = (j.i + d + j.q.length) % j.q.length; j.paso = 0; pintaL(); if (j.on) cicloL(); }

/* ---------- comprobar la pronunciación con el navegador (opcional) ---------- */
const DICTA = window.SpeechRecognition || window.webkitSpeechRecognition;
const puedeDictar = l => S.dictado && !!DICTA && (l === 'it' || l === 'ca' || l === 'cas');
function dictar() {
  const j = JG, b = $('#bdicta'), s = $('#dtxt'), w = palabra(j.q[j.i])[j.l][0]; if (j.dic) { j.dic.stop(); return; } if (audioEl) audioEl.pause(); const r = j.dic = new DICTA(); r.lang = LG[j.l].voz; r.maxAlternatives = 5; r.interimResults = false; let hay = false; b.classList.add('rec'); s.textContent = Tx('Te escucho.');
  r.onresult = e => { hay = true; if (JG !== j || !s.isConnected) return; const A = [...e.results[0]].map(x => x.transcript), n = letras(w), d = A.map(x => [lev(letras(x), n), x]).sort((a, c) => a[0] - c[0])[0], ok = d[0] === 0, casi = !ok && d[0] <= Math.max(1, Math.floor(n.length / 4)); s.innerHTML = ok ? `<b class="bu">${Tx`Se ha entendido «${esc(w)}».`}</b>` : `${Tx`${casi ? Tx('Casi. ') : ''}El navegador ha entendido «`}<span ${lang(j.l)}>${esc(d[1])}</span>».`; pip(ok || casi, ok ? 3 : 0); if (ok) gotasDe(b, 14); };
  r.onerror = e => { hay = true; if (s.isConnected) s.textContent = { 'not-allowed': Tx('Sin acceso al micrófono. Actívalo en los permisos del navegador.'), network: Tx('El reconocimiento de voz necesita conexión.'), 'language-not-supported': Tx`Este navegador no reconoce el ${LG[j.l].en}.` }[e.error] || Tx('No te he oído bien. Prueba otra vez.'); };
  r.onend = () => { j.dic = null; if (b.isConnected) b.classList.remove('rec'); if (!hay && s.isConnected) s.textContent = Tx('No te he oído. Prueba otra vez.'); }; try { r.start(); } catch (e) { j.dic = null; b.classList.remove('rec'); }
}

const ACCJ = {
  tecla: b => { if (JG && JG.tecla) JG.tecla(b.dataset.t); }, ocomp: comparteO, olibre: () => { cierraJuego(false); oculta(S.curso, true); },
  cpal: b => { JG.w = +b.dataset.v; const p = JG.c.P[JG.w], v = casillas(p).findIndex(q => !JG.v[q]); JG.p = Math.max(0, v); marcaC(); }, ccel: b => elC(b.dataset.q), cmueve: b => mueveC(+b.dataset.v), cletra: letraC,
  pez: saca, lva: b => vaL(+b.dataset.v), lpausa: pausaL, dicta: dictar
};
Object.assign(MOD, { oculta: l => oculta(l), cruci, pesca, libres, teatro: () => charla(ultT), semana: () => semanaVista() });
