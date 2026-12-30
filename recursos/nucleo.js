'use strict';
/* LinguaViva: datos, progreso, audio y corrección */
const LG = {
  it: { n: Tx('Italiano'), en: Tx('italiano'), rio: Tx('el Arno'), voz: 'it-IT', letras: 'àèéìòù', art: /^(il |lo |la |i |gli |le |un |uno |una |l'|un')/ },
  arn: { n: Tx('Aranés'), en: Tx('aranés'), rio: Tx('el Garona'), letras: 'àèéíòóúç', art: /^(eth |er |era |es |un |ua )/ },
  ca: { n: Tx('Catalán'), en: Tx('catalán'), rio: Tx('el Ter'), voz: 'ca-ES', letras: 'àèéíòóúïüç·', art: /^(el |la |els |les |un |una |l')/ },
  va: { n: Tx('Valenciano'), en: Tx('valenciano'), rio: Tx('el Xúquer'), letras: 'àèéíòóúïüç·', art: /^(el |la |els |les |un |una |l')/ },
  arg: { n: Tx('Aragonés'), en: Tx('aragonés'), rio: Tx('el Cinca'), letras: 'áéíóúüñ', art: /^(lo |la |los |las |o |a |os |as |un |una |l')/ },
  cas: { n: Tx('Español'), en: Tx('español'), rio: Tx('el Duero'), voz: 'es-ES', letras: 'áéíóúñü', art: /^(el |la |los |las |un |una )/ },
  es: { n: Tx('Castellano'), en: Tx('castellano'), art: /^(el |la |los |las |un |una )/ }
};
/* cinco cursos y seis formas: el catalán se estudia en su variedad oriental (ca) u occidental, la valenciana (va), con un solo progreso.
   «es» es el castellano de los significados; «cas», el español como curso. Comparten palabras y frases. */
const CURSOS = ['it', 'arn', 'ca', 'arg', 'cas'], FORMAS = ['it', 'arn', 'ca', 'va', 'arg', 'cas'];
{ const f = o => { o.cas = o.es; }; LV.u.forEach(u => { u.w.forEach(w => f(w.e)); u.d.forEach(f); }); LV.l.forEach(x => x.s.forEach(f)); LV.b.forEach(b => b.w.forEach(f)); }
const cu = l => l === 'va' ? 'ca' : l, vr = l => l === 'ca' && S.vari === 'va' ? 'va' : l;
const VARI = { ca: Tx('Oriental'), va: Tx('Occidental (valenciano)') };
/* las lenguas de una comparación: el catalán sale una vez y solo se desdobla si las dos variedades difieren */
const filasL = (f, sin) => CURSOS.flatMap(x => {
  if (x !== 'ca') return x === sin || !f(x) || (x === 'cas' && LS(sin || S.curso) === 'es') ? [] : [[x, LG[x].n]];
  const a = vr('ca'), dos = { ca: Tx('Catalán oriental'), va: LG.va.n }, dif = f('ca') !== f('va');
  return (dif ? ['ca', 'va'].map(v => [v, dos[v]]) : [[a, LG.ca.n]]).filter(([v]) => f(v) && v !== sin && (dif || cu(v) !== cu(sin)));
});
const NIV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const TRAMO = { A1: Tx('Nacimiento'), A2: Tx('Torrente'), B1: Tx('Valle'), B2: Tx('Llanura'), C1: Tx('Desembocadura'), C2: Tx('Mar abierto') };
const CAT = { n: Tx('sustantivo'), v: Tx('verbo'), adj: Tx('adjetivo'), adv: Tx('adverbio'), i: Tx('expresión'), b: Tx('básico'), f: Tx('frase útil') };
const ICT = ['handshake', 'users-round', 'house', 'cooking-pot', 'building-2', 'cloud-sun-rain', 'person-standing', 'paw-print', 'map', 'train-front', 'mountain', 'heart-pulse', 'hammer', 'graduation-cap', 'heart', 'monitor-smartphone', 'drama', 'landmark', 'castle', 'feather', 'messages-square', 'flask', 'coins', 'pen-line'];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const baraja = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const toma = (a, n) => baraja(a).slice(0, n);
const pl = (n, s, p) => `${n} ${Tx(n === 1 ? s : p || s + 's')}`;
const hoy = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const masDias = (n, d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); return hoy(x); };
const semana = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return hoy(d); };
/* títulos del curso en el idioma de la interfaz */
if (UI !== 'es') { LV.u.forEach(u => { u.t = Tx(u.t); u.tema = Tx(u.tema); }); [...LV.l, ...LV.b, ...Object.values(LV.g).flat()].forEach(x => { x.t = Tx(x.t); }); }
const DSEM = Tx('D L M X J V S').split(' '), MESC = Tx('ene feb mar abr may jun jul ago sep oct nov dic').split(' ');
/* un título dentro de una frase: el artículo inicial, en minúscula */
const enFrase = t => t.replace(/^(El|La|Los|Las|Els|Les|Lo|Il|Gli|Le|I|Eth|Er|Era|Es|L')(?=[ ']|\p{L})/u, (m, a, i, s) => /^L'/.test(m) || s[m.length] === ' ' ? m.toLowerCase() : m);
const U = LV.u, unidad = n => U[n - 1], tema = (l, n) => LV.g[l][n - 1];
/* las claves con punto (3.5) son del curso; con dos puntos (num:4), de los básicos */
const LECT = [...LV.l].sort((a, b) => NIV.indexOf(a.nivel) - NIV.indexOf(b.nivel) || a.n - b.n);
const PACK = Object.fromEntries(LV.b.map(b => [b.id, b])), BAS = {};
LV.b.forEach(b => b.w.forEach((w, i) => { const o = { es: w.es, cat: b.f ? 'f' : 'b', pack: b.id }; FORMAS.forEach(l => { if (w[l]) o[l] = [w[l], '', w.f ? w.f[l] : '']; }); BAS[b.id + ':' + i] = o; }));
/* palabras cultas: claves «cu:n», en el orden de contenido/cultas.txt (el número se guarda con el progreso: las nuevas van al final del archivo) */
PACK.cu = { id: 'cu', t: Tx('Palabras cultas'), ic: 'gem', f: true, w: [] };
LV.k.forEach(t => t.w.forEach(w => { const e = {}; for (const l in w.e) e[l] = w.e[l].replace(/\[([^/]+)\/[^\]]+\]/, '$1'); e.es = e.cas; const o = { es: w.m.es, m: w.m, cat: 'c', pack: 'cu', tema: t.id, t: w.t, r: w.r, o: w.o, s: w.e, e }; FORMAS.forEach(l => { if (w[l]) o[l] = w[l]; }); BAS['cu:' + PACK.cu.w.length] = o; PACK.cu.w.push(o); }));
const palabra = k => { if (k.includes(':')) return BAS[k]; const [u, i] = k.split('.'); return unidad(+u).w[+i]; };
const uDe = k => k && !k.includes(':') ? +k.split('.')[0] : 0;
const clavesPack = (l, id) => PACK[id].w.map((_, i) => id + ':' + i).filter(k => BAS[k][l]);
const ENT = [...U.flatMap(u => u.w), ...Object.values(BAS).filter(w => w.cat === 'b')];
const CLAVES = U.flatMap(u => u.w.map((_, i) => u.n + '.' + i));

/* ---------- progreso ---------- */
const CLAVE = 'linguaviva1';
const vacioCurso = () => ({ xp: 0, lec: {}, pr: {}, ex: {}, pal: {}, gram: {}, lect: {}, dial: {}, err: [], ult: null, ini: 0, rec: {}, hab: {}, listas: [], notas: {}, oculta: null });
const vacio = () => ({ v: 1, curso: null, tema: 'auto', meta: 50, xp: 0, cantos: 0, prot: 0, icono: 'sprout', iconos: ['sprout'], dias: {}, cur: {}, med: {}, sem: null, ses: null, sonido: true, vel: 1, auto: true, letra: 'normal', estricto: false, nombre: '', vari: null, desde: null, noche: ['21:00', '07:00'], vol: 1, contraste: false, quieto: false, sigue: false, pistas: true, fon: true, otras: true, nrep: 20, vibra: true, ret: .9, ropa: [], puesto: {}, bien: false, dictado: false, compi: true, gotas: true, ui: UI, ep: 0, du: {} });
let S = vacio(), sinGuardar = false;
/* las copias de cuando catalán y valenciano eran dos cursos: se queda lo mejor de cada uno */
function uneCatalan(s) {
  const a = s.cur.ca, b = s.cur.va, usado = c => c && (c.xp > 0 || c.ini > 0);
  if (s.vari !== 'ca' && s.vari !== 'va') s.vari = cu(s.curso) === 'ca' ? s.curso : usado(a) ? 'ca' : usado(b) ? 'va' : null;
  if (cu(s.curso) === 'ca') s.vari = s.curso;
  if (!b) return; delete s.cur.va; b.err.forEach(e => { e.l = e.l || 'va'; });
  if (b.oculta) b.oculta.d = ''; if (!a) { s.cur.ca = b; return; }
  const mej = (x, y) => x === undefined ? y : y === undefined ? x : x && typeof x === 'object' ? (y && y.ok && !x.ok ? y : x) : x > y ? x : y, une = (x, y, f = mej) => { for (const k in y) x[k] = f(x[k], y[k]); };
  a.xp += b.xp; a.ini = Math.max(a.ini, b.ini); a.ult = a.ult || b.ult; for (const k of ['lec', 'pr', 'ex', 'gram', 'lect', 'dial']) une(a[k], b[k]);
  const men = Object.fromEntries(['memo', 'cruci'].filter(k => a.rec[k] && b.rec[k]).map(k => [k, Math.min(a.rec[k], b.rec[k])])); une(a.rec, b.rec); Object.assign(a.rec, men);
  une(a.pal, b.pal, (x, y) => { if (!x) return y; const z = y.ok + y.ko > x.ok + x.ko ? y : x; if (x.fav || y.fav) z.fav = x.fav || y.fav; return z; });
  une(a.hab, b.hab, (x, y) => x ? [x[0] + y[0], x[1] + y[1]] : y); une(a.notas, b.notas, (x, y) => x || y); a.listas.push(...b.listas); a.err = [...a.err, ...b.err].slice(-40);
  if (a.oculta && b.oculta) { const o = a.oculta, p = b.oculta; o.d = ''; o.jug += p.jug; o.gan += p.gan; o.sr = Math.max(o.sr, p.sr); o.dist = o.dist.map((n, i) => n + p.dist[i]); } else a.oculta = a.oculta || b.oculta;
}
function sano(o) { if (!o || typeof o !== 'object' || o.v !== 1 || typeof o.cur !== 'object' || !o.cur) return null; const s = Object.assign(vacio(), o); for (const l in s.cur) { if (!LG[l]) { delete s.cur[l]; continue; } s.cur[l] = Object.assign(vacioCurso(), s.cur[l]); } if (!FORMAS.includes(s.curso)) s.curso = null; uneCatalan(s); if (s.curso && o.bien === undefined) s.bien = true; if (!UIS.some(x => x[0] === o.ui)) s.ui = 'es'; if (!FORMAS.includes(s.desde) || s.desde === 'cas') s.desde = null; if (!o.ropa && Array.isArray(o.iconos) && o.iconos.length > 1) s.cantos += (o.iconos.length - 1) * 15; /* los iconos antiguos se devuelven en cantos */ if (!Array.isArray(s.ropa)) s.ropa = []; if (!s.puesto || typeof s.puesto !== 'object') s.puesto = {}; if (!(s.ret >= .8 && s.ret <= .97)) s.ret = .9; if (!s.dias || typeof s.dias !== 'object') s.dias = {}; if (!Array.isArray(s.noche) || !s.noche.every(x => /^\d\d:\d\d$/.test(x)) || s.noche.length !== 2) s.noche = vacio().noche; if (!(s.vol >= 0 && s.vol <= 1)) s.vol = 1; return s; }
function leer() {
  for (const k of [CLAVE, CLAVE + 'copia']) { try { const o = sano(JSON.parse(localStorage.getItem(k))); if (o) return o; } catch (e) { /* se prueba la copia */ } }
  return vacio();
}
S = leer(); if (!S.curso) S.ui = UI;
if (S.ui !== UI) { const de = S.ui; cargaIdi(de).then(() => { pasaEstado(S, de, UI); S.ui = UI; guardar(); }, () => { }); }
function guardar(sube = true) {
  try { const t = JSON.stringify(S); localStorage.setItem(CLAVE, t); localStorage.setItem(CLAVE + 'copia', t); sinGuardar = false; if (sube && typeof alGuardar === 'function') alGuardar(); }
  catch (e) { if (!sinGuardar) { sinGuardar = true; aviso(Tx('El navegador no deja guardar el progreso. Sal del modo privado o libera espacio.')); } }
}
/* si hay otra pestaña abierta, se queda el progreso más reciente */
addEventListener('storage', e => { if (e.key === CLAVE && e.newValue) { try { const o = sano(JSON.parse(e.newValue)); if (o) { S = o; if (!window.SES && !JG) pinta(); } } catch (x) { } } });
const C = (l = S.curso) => S.cur[cu(l)] || (S.cur[cu(l)] = vacioCurso());
/* los fallos guardan su frase: solo salen los de la variedad que se estudia */
const fallos = l => C(l).err.filter(e => !e.l || e.l === l);
const dia = () => S.dias[hoy()] || (S.dias[hoy()] = { xp: 0, seg: 0, ej: 0, ok: 0 });
function sem() {
  if (!S.sem || S.sem.w !== semana()) S.sem = { w: semana(), xp: 0, pal: 0, rep: 0, lec: 0, per: 0, aud: 0, dia: 0, hecho: {} };
  return S.sem;
}
function sumaXP(n) {
  const d = dia(), antes = d.xp; d.xp += n; S.xp += n; C().xp += n; sem().xp += n;
  if (antes < S.meta && d.xp >= S.meta) { S.cantos += 5; aviso(Tx('Objetivo diario cumplido: ganas 5 cantos')); }
  retos().forEach(r => { if (r.v >= r.m && !sem().hecho[r.id]) { sem().hecho[r.id] = 1; S.cantos += 20; aviso(Tx`Reto semanal superado: ${r.t}. Ganas 20 cantos`); } });
  medallas();
}
const nivelXP = () => Math.floor(Math.sqrt(S.xp / 50)) + 1;
const xpDe = n => 50 * (n - 1) * (n - 1);
function racha() {
  let n = 0, i = 0; const vale = k => S.dias[k] && (S.dias[k].xp > 0 || S.dias[k].prot);
  if (!vale(masDias(0))) i = -1;
  while (vale(masDias(i))) { if (!S.dias[masDias(i)].prot) n++; i--; }
  return n;
}
/* si ayer se falló y hay protector, se gasta solo */
(function protege() {
  const a = masDias(-1), b = masDias(-2);
  if (S.prot > 0 && !S.dias[a] && S.dias[b] && S.dias[b].xp > 0) { S.prot--; S.dias[a] = { xp: 0, seg: 0, ej: 0, ok: 0, prot: 1 }; }
})();
const RETOS = [
  { id: 'xp', t: Tx('Consigue 300 puntos'), m: 300, k: 'xp' }, { id: 'pal', t: Tx('Aprende 30 palabras nuevas'), m: 30, k: 'pal' },
  { id: 'rep', t: Tx('Repasa 40 palabras'), m: 40, k: 'rep' }, { id: 'lec', t: Tx('Termina 5 lecciones'), m: 5, k: 'lec' },
  { id: 'per', t: Tx('Haz 2 sesiones sin fallos'), m: 2, k: 'per' }, { id: 'dia', t: Tx('Completa 3 lecturas o conversaciones'), m: 3, k: 'dia' }];
function retos() { const s = sem(), k = Math.floor(Date.parse(s.w) / 6048e5) || 0; return [0, 2, 3].map(j => RETOS[(k + j) % 6]).map(r => ({ ...r, v: Math.min(s[r.k], r.m) })); }
const totPal = () => CURSOS.reduce((a, l) => a + (S.cur[l] ? Object.keys(S.cur[l].pal).length : 0), 0);
const MED = [
  ['gota', 'droplet', Tx('Primera gota'), Tx('Termina tu primera lección'), () => algun(c => Object.keys(c.lec).length)],
  ['r3', 'flame', Tx('Tres días seguidos'), Tx('Llega a una racha de 3 días'), () => racha() >= 3],
  ['r7', 'flame', Tx('Una semana'), Tx('Llega a una racha de 7 días'), () => racha() >= 7],
  ['r30', 'flame', Tx('Un mes'), Tx('Llega a una racha de 30 días'), () => racha() >= 30],
  ['p50', 'library', Tx('50 palabras'), Tx('Estudia 50 palabras'), () => totPal() >= 50],
  ['p200', 'library', Tx('200 palabras'), Tx('Estudia 200 palabras'), () => totPal() >= 200],
  ['p500', 'library', Tx('500 palabras'), Tx('Estudia 500 palabras'), () => totPal() >= 500],
  ['uni', 'flag', Tx('Unidad superada'), Tx('Aprueba la prueba de una unidad'), () => algun(c => Object.values(c.pr).some(x => x >= 80))],
  ['gr5', 'book-open-text', Tx('Buen gramático'), Tx('Domina 5 temas de gramática'), () => algun(c => Object.values(c.gram).filter(x => x >= 80).length >= 5)],
  ['a1', 'award', Tx('Nivel A1'), Tx('Aprueba un examen de A1'), () => algun(c => aprob(c, 'A1'))],
  ['b1', 'award', Tx('Nivel B1'), Tx('Aprueba un examen de B1'), () => algun(c => aprob(c, 'B1'))],
  ['c1', 'trophy', Tx('Hasta el mar'), Tx('Aprueba un examen de C1'), () => algun(c => aprob(c, 'C1'))],
  ['dos', 'languages', Tx('Dos orillas'), Tx('Estudia dos idiomas'), () => CURSOS.filter(l => S.cur[l] && S.cur[l].xp > 0).length >= 2],
  ['c2', 'trophy', Tx('Mar abierto'), Tx('Aprueba un examen de C2'), () => algun(c => aprob(c, 'C2'))],
  ['cinco', 'waves', Tx('Cinco ríos'), Tx('Estudia los cinco idiomas'), () => CURSOS.every(l => S.cur[l] && S.cur[l].xp > 0)],
  ['lee', 'book-open-text', Tx('Lector'), Tx('Completa 10 lecturas de un idioma'), () => algun(c => Object.keys(c.lect).length >= 10)],
  ['bas', 'hash', Tx('Con lo básico'), Tx('Estudia 5 paquetes de básicos enteros'), () => CURSOS.some(l => S.cur[l] && LV.b.filter(b => clavesPack(l, b.id).every(k => S.cur[l].pal[k])).length >= 5)],
  ['rap', 'timer', Tx('Aguas rápidas'), Tx('Acierta 20 en la contrarreloj'), () => algun(c => c.rec.contra >= 20)],
  ['sup', 'shield', Tx('Contra corriente'), Tx('Llega a 30 en supervivencia'), () => algun(c => c.rec.super >= 30)],
  ['plan', 'circle-check', Tx('Plan redondo'), Tx('Completa el plan del día 5 veces'), () => Object.values(S.dias).filter(d => d.plan).length >= 5],
  ['tea', 'drama', Tx('En escena'), Tx('Representa 10 conversaciones de un idioma'), () => algun(c => U.filter(u => c.dial[u.n]).length >= 10)],
  ['ocu', 'scan-eye', Tx('Buen olfato'), Tx('Descubre 7 palabras ocultas'), () => algun(c => c.oculta && c.oculta.gan >= 7)],
  ['cru', 'columns', Tx('Todo encaja'), Tx('Completa un crucigrama'), () => algun(c => c.rec.cruci)],
  ['du1', 'swords', Tx('Primer asalto'), Tx('Juega un duelo'), () => ['g', 'p', 'e', 'gato'].some(k => S.du?.[k])],
  ['du10', 'crown', Tx('Rey del río'), Tx('Gana 10 duelos a otras personas'), () => (S.du?.g || 0) >= 10],
  ['lin', 'swords', Tx('Más listo que un lince'), Tx('Gana un duelo al Lince'), () => (S.du?.vlince || 0) >= 1],
  ['xp5', 'star', Tx('5.000 puntos'), Tx('Suma 5.000 puntos'), () => S.xp >= 5000]];
const algun = f => CURSOS.some(l => S.cur[l] && f(S.cur[l]));
const aprob = (c, n) => !!(c.ex[n] && c.ex[n].ok);
function medallas() { for (const [id, , n, , f] of MED) if (!S.med[id] && f()) { S.med[id] = hoy(); aviso(Tx`Medalla nueva: ${n}`); } }
/* nivel MECR: solo por exámenes, y sin saltarse ninguno */
/* la prueba de nivel (ini) abre tramos, pero no da ningún nivel por aprobado */
function nivelDe(l) { const c = S.cur[cu(l)]; let r = null; for (const n of NIV) { if (c && aprob(c, n)) r = n; else if (NIV.indexOf(n) >= (c?.ini || 0)) break; } return r; }
const saltada = (l, u) => NIV.indexOf(unidad(u).nivel) < C(l).ini;
const nivelAct = l => { const i = NIV.indexOf(nivelDe(l)); return NIV[Math.min(NIV.length - 1, Math.max(i + 1, S.cur[cu(l)]?.ini || 0))]; };
const abiertoNivel = (l, n) => NIV.indexOf(n) <= NIV.indexOf(nivelAct(l));
const pasada = (l, u) => (C(l).pr[u] || 0) >= 80;
function abiertaUnidad(l, u) {
  const n = unidad(u).nivel; if (!abiertoNivel(l, n)) return false;
  if (aprob(C(l), n) || saltada(l, u)) return true;
  return (u - 1) % 4 === 0 || pasada(l, u - 1);
}
const lecHecha = (l, u, k) => !!C(l).lec[u + '.' + k];
function abiertaLec(l, u, k) { return abiertaUnidad(l, u) && (k === 1 || lecHecha(l, u, k - 1) || pasada(l, u) || saltada(l, u) || aprob(C(l), unidad(u).nivel)); }
function siguiente(l) {
  for (const u of U) { if (!abiertaUnidad(l, u.n)) break; if (aprob(C(l), u.nivel) || saltada(l, u.n)) continue; for (let k = 1; k <= 3; k++) if (!lecHecha(l, u.n, k)) return { u: u.n, k }; if (!pasada(l, u.n)) return { u: u.n, k: 4 }; }
  const n = nivelAct(l); return aprob(C(l), n) ? null : { ex: n };
}
const NOMLEC = ['', Tx('Palabras, primera parte'), Tx('Palabras, segunda parte'), Tx('Gramática y diálogo'), Tx('Prueba de la unidad')];
const pctNivel = (l, n) => { const c = C(l); if (aprob(c, n)) return 100; let h = 0; U.filter(u => u.nivel === n).forEach(u => { for (let k = 1; k <= 3; k++) h += lecHecha(l, u.n, k); h += pasada(l, u.n); }); return Math.round(h / 17 * 100); };
const pctCurso = l => Math.round(NIV.reduce((a, n) => a + pctNivel(l, n), 0) / NIV.length);

/* ---------- repetición espaciada: FSRS 5 ----------
   s: estabilidad en días, f: dificultad de 1 a 10, u: último repaso, a: día en que se aprendió.
   i, n, e y d se mantienen para el resto de la web y para las copias antiguas. */
const FS = [.40255, 1.18385, 3.173, 15.69105, 7.1949, .5345, 1.4604, .0046, 1.54575, .1192, 1.01925, 1.9395, .11, .29605, 2.2698, .2315, 2.9898, .51655, .6621];
const entreDias = (a, b) => Math.round((Date.parse(b + 'T12:00Z') - Date.parse(a + 'T12:00Z')) / 864e5);
const recuerdo = (t, s) => Math.pow(1 + 19 / 81 * t / s, -.5);
const dif0 = g => FS[4] - Math.exp(FS[5] * (g - 1)) + 1, tope = (x, a, b) => Math.min(b, Math.max(a, x));
function aFSRS(p) { /* palabras estudiadas con el sistema anterior */
  if (p.s || !(p.ok + p.ko)) return p; p.s = Math.max(.5, p.i || 0); p.f = tope(10 - ((p.e || 2.3) - 1.3) * 6, 1, 10);
  const u = masDias(-(p.i || 0), new Date((p.d || hoy()) + 'T12:00')); p.u = u > hoy() ? hoy() : u; return p;
}
/* nota: 1 no la sabía, 2 con ayuda o con una tilde mal, 3 bien */
function repasa(l, k, bien, nota = bien ? 3 : 1) {
  const P = C(l).pal, p = P[k] || (P[k] = { i: 0, e: 2.3, n: 0, ko: 0, ok: 0, d: hoy() }), nueva = p.ok + p.ko === 0;
  if (nueva) sem().pal++; else if (p.d <= hoy()) sem().rep++;
  let sube = nueva || p.i === 0;
  if (nueva) { const g = bien ? 2 : 1; p.s = FS[g - 1]; p.f = tope(dif0(g), 1, 10); p.a = hoy(); } /* se acaba de enseñar: mañana toca verla otra vez */
  else {
    aFSRS(p); const t = Math.max(0, entreDias(p.u, hoy())), r = recuerdo(t, p.s);
    if (t > 0) { sube = true; p.s = bien ? p.s * (1 + Math.exp(FS[8]) * (11 - p.f) * Math.pow(p.s, -FS[9]) * (Math.exp(FS[10] * (1 - r)) - 1) * (nota === 2 ? FS[15] : 1)) : Math.min(p.s, FS[11] * Math.pow(p.f, -FS[12]) * (Math.pow(p.s + 1, FS[13]) - 1) * Math.exp(FS[14] * (1 - r))); }
    else if (!bien) p.s *= Math.exp(FS[17] * (FS[18] - 2));
    if (t > 0 || !bien) { const f = p.f - FS[6] * (nota - 3) * (10 - p.f) / 9; p.f = tope(FS[7] * dif0(4) + (1 - FS[7]) * f, 1, 10); }
  }
  p.s = tope(p.s, .2, 3650); p.u = hoy(); p.e = +(1.3 + (10 - p.f) / 6).toFixed(2);
  if (bien) { p.ok++; if (sube) { p.n++; p.i = tope(Math.round(p.s * 81 / 19 * (Math.pow(S.ret, -2) - 1)), 1, 365); p.d = masDias(p.i); } }
  else { p.ko++; p.n = 0; p.i = 0; p.d = hoy(); }
}
/* probabilidad de recordar hoy una palabra, de 0 a 1 */
const fuerza = (l, k) => { const p = C(l).pal[k]; if (!p || !(p.ok + p.ko)) return null; const q = p.s ? p : aFSRS({ ...p }); return recuerdo(Math.max(0, entreDias(q.u, hoy())), q.s); };
const retenidas = l => Math.round(Object.keys(C(l).pal).filter(k => palabra(k)?.[l]).reduce((a, k) => a + (fuerza(l, k) || 0), 0));
const estado = (l, k) => { const p = C(l).pal[k]; if (!p || !(p.ok + p.ko)) return 'pend'; if (p.d <= hoy()) return 'rep'; return p.i >= 7 ? 'apr' : 'cur'; };
const NEST = { pend: Tx('Pendiente'), rep: Tx('Por repasar'), apr: Tx('Aprendida'), cur: Tx('En curso') };
const porRepasar = l => Object.keys(C(l).pal).filter(k => palabra(k)?.[l]).filter(k => estado(l, k) === 'rep').sort((a, b) => C(l).pal[a].e - C(l).pal[b].e);
const cuenta = (l, e) => (e === 'pend' ? CLAVES : Object.keys(C(l).pal)).filter(k => estado(l, k) === e).length;

/* ---------- texto ---------- */
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/·/g, '');
/* idioma de los significados: el de la web, salvo que sea el del curso (o catalán y valenciano entre sí): entonces, castellano.
   En el curso de español con la web en español, la lengua que se haya elegido */
const LSde = (u, l) => l === 'cas' ? (u === 'es' ? S.desde || 'ca' : u) : u === 'es' || u === l || (/^(ca|va)$/.test(u) && /^(ca|va)$/.test(l)) ? 'es' : u, LS = l => LSde(UI, l);
const enL = (o, k) => o.m ? o.m[k] || o.es : k === 'es' ? o.es : (Array.isArray(o[k]) ? o[k][0] : o[k]) || o.es, sg = (o, l) => enL(o, o.m ? UI : LS(l));
const norma = s => s.toLowerCase().normalize('NFC').replace(/l[.•‧]l/g, 'l·l').replace(/[’‘´`]/g, "'").replace(/[.,;:!?¡¿«»"“”()…]/g, ' ').replace(/\s+/g, ' ').trim();
const piezas = s => norma(s).replace(/'/g, "' ").replace(/-/g, ' -').split(' ').filter(Boolean);
const lev = (a, b) => { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return m[b.length]; };
/* vocabulario de cada lengua, sacado de todo el contenido verificado */
const TODAS = ['it', 'ca', 'va', 'arn', 'arg', 'es', 'cas'], LEX = {}, PROPIOS = new Set(), AUD = {}, CONJ = {};
const TIEMPO = { it: { 1: Tx('presente'), 4: Tx('presente'), 8: 'imperfetto', 9: Tx('futuro'), 10: 'condizionale', 12: 'imperativo', 13: 'congiuntivo presente', 19: 'passato remoto' }, x: { 1: Tx('presente'), 4: Tx('presente'), 8: Tx('imperfecto'), 9: Tx('futuro'), 10: Tx('pasado simple'), 13: Tx('subjuntivo presente'), 14: Tx('condicional'), 15: Tx('subjuntivo imperfecto') } };
/* nombre de cada audio: primeros 8 dígitos del MD5 del texto */
const huella = t => {
  const b = [...new TextEncoder().encode(t)], n = b.length; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 0; i < 8; i++) b.push(i < 4 ? (n * 8 >>> 8 * i) & 255 : 0);
  const R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let p = 0; p < b.length; p += 64) {
    let [x, y, z, w] = h;
    for (let i = 0; i < 64; i++) {
      const k = i >> 4, f = [(y & z) | (~y & w), (w & y) | (~w & z), y ^ z ^ w, z ^ (y | ~w)][k], g = [i, (5 * i + 1) % 16, (3 * i + 5) % 16, 7 * i % 16][k] * 4 + p, m = b[g] | b[g + 1] << 8 | b[g + 2] << 16 | b[g + 3] << 24;
      const q = (x + f + m + Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296)) | 0, r = R[k * 4 + i % 4]; x = w; w = z; z = y; y = (y + (q << r | q >>> (32 - r))) | 0;
    }
    h[0] = (h[0] + x) | 0; h[1] = (h[1] + y) | 0; h[2] = (h[2] + z) | 0; h[3] = (h[3] + w) | 0;
  }
  return [0, 8, 16, 24].map(i => (h[0] >>> i & 255).toString(16).padStart(2, '0')).join('');
};
(function indice() {
  TODAS.forEach(l => LEX[l] = new Set()); ['it', 'ca', 'va', 'cas'].forEach(l => AUD[l] = new Set());
  const mete = (l, s) => { piezas(s).forEach(p => LEX[l].add(p)); s.replace(/^[¡¿]?\S+/, '').replace(/[.!?] +[¡¿]?\S+/g, '').match(/\p{Lu}[\p{L}'·]+/gu)?.forEach(p => PROPIOS.add(p)); };
  const frase = o => TODAS.forEach(l => { mete(l, o[l]); AUD[l]?.add(o[l]); });
  U.forEach(u => { u.w.forEach(w => { TODAS.forEach(l => { const t = l === 'es' ? w.es : w[l][0]; mete(l, t); AUD[l]?.add(t); }); frase(w.e); }); u.d.forEach(frase); });
  LV.l.forEach(x => x.s.forEach(frase));
  PACK.cu.w.forEach(w => FORMAS.forEach(l => { if (w[l]) { mete(l, w[l][0]); AUD[l]?.add(w[l][0]); mete(l, w.e[l]); AUD[l]?.add(w.e[l]); mete(l, w.s[l].replace(/.*\/|\].*/g, '')); } }));
  LV.b.forEach(b => b.w.forEach(w => TODAS.forEach(l => { if (w[l]) { mete(l, w[l]); AUD[l]?.add(w[l]); } })));
  FORMAS.forEach(l => {
    CONJ[l] = [];
    LV.g[l].forEach(g => {
      g.E.forEach(e => { mete(l, e[0]); mete('es', e[1]); AUD[l]?.add(e[0]); });
      g.Q.forEach(q => mete(l, q[0] === 'q' ? q[1].replace(/\[([^/\]]+)[^\]]*\]/, '$1') : q[2]));
      const t = (l === 'it' ? TIEMPO.it : TIEMPO.x)[g.n], cab = g.B[0];
      if (t && cab[0] === 'persona') for (let j = 1; j < cab.length; j++) {
        let v = cab[j]; if (v === 'presente' && l === 'arg') v = 'estar'; if (!/(r|re)$/.test(v) || v === 'pronombre') continue;
        const f = g.B.slice(1).map(r => [r[0], r[j].split(/, /)]); CONJ[l].push({ v, t, g: g.n, f }); f.forEach(x => x[1].forEach(y => mete(l, y)));
      }
    });
  });
})();
/* los ejemplos de la gramática del español son frases del curso: su traducción está en ellas */
{ const s = LS('cas'), M = new Map([...U.flatMap(u => [...u.w.map(w => w.e), ...u.d]), ...LV.l.flatMap(x => x.s)].map(o => [o.es, o])), t = x => M.has(x) ? enL(M.get(x), s) : ''; LV.g.cas.forEach(g => { g.E = g.E.map(e => [e[0], t(e[0])]); g.Q = g.Q.map(q => q[0] === 'q' ? ['q', q[1], t(q[2]), q[3]] : q); }); }
/* explicaciones, frases de la gramática, lecturas, cultura, variedades y sonidos, en el idioma de la web */
if (UI !== 'es') {
  const D = (window.IDG || {})[UI] || {}, t = s => D[s] ?? s, m = a => a.map(t);
  const COLT = { it: { 3: 1, 20: 1 }, ca: { 3: 2, 5: 1 }, va: { 3: 2, 5: 1 }, arg: { 3: 2, 5: 1, 20: 2 } }, GLO = { arn: 0, arg: 0, ca: 2, va: 2 }, FILARG = [1, 2, 11, 16, 17, 18, 19, 21, 24], FILCAS = [18, 19, 21]; /* columnas en castellano, además de la primera fila y la primera columna */
  FORMAS.forEach(l => {
    const s = LS(l) !== 'es' && l !== 'cas';
    LV.g[l].forEach(g => {
      g.T = m(g.T); g.R = m(g.R); g.C = m(g.C); g.X = m(g.X); if (s) g.E = g.E.map(e => [e[0], t(e[1])]); g.Q = g.Q.map(q => [q[0], q[1], s && q[0] === 'q' ? t(q[2]) : q[2], t(q[3])]);
      g.B = g.B.map((f, r) => f.map((c, k) => g.n === 20 && GLO[l] === k ? (s ? t(c) : r ? c : Tx(c)) : r === 0 || (k === 0 && (l === 'arg' ? FILARG : l === 'cas' ? FILCAS : g.n === 22 || g.n === 23 ? [] : [g.n]).includes(g.n)) || (COLT[l] && COLT[l][g.n] === k) ? t(c) : c));
    });
    LV.c[l] = LV.c[l].map(x => [t(x[0]), x[1], t(x[2])]); LV.p[l] = LV.p[l].map(r => [t(r[0]), t(r[1]), t(r[2]), r[3]]);
    const v = LV.v[l]; v.intro = t(v.intro); v.fuentes = m(v.fuentes); v.tabla.cab = m(v.tabla.cab); v.tabla.filas = v.tabla.filas.map(f => f.map((c, k) => k === 0 || l === 'it' || l === 'va' || (l === 'arg' && k === 3) ? t(c) : c)); v.lista.forEach(x => { x.n = t(x.n); x.z = t(x.z); x.p = m(x.p); x.m = m(x.m); x.l = m(x.l); });
  });
  LV.l.forEach(x => { x.p = x.p.map(m); });
}
const conoce = (l, p) => LEX[l].has(p.replace(/^-/, '')) || LEX[l].has(p) || /^\d+$/.test(p) || LEX[l].has(p + "'");
const deOtra = (l, p) => { if (conoce(l, p) || p.length < 2) return null; const o = ['es', 'ca', 'va', 'it', 'arn', 'arg'].filter(x => x !== l && (x !== 'es' || l !== 'cas') && LEX[x].has(p)); return o.length ? o : null; };
/* equivalente en l de una palabra de otra lengua del diccionario */
function equiv(l, p, o) { const w = ENT.find(w => w[l] && w[o] && norma(o === 'es' ? w.es : w[o][0]) === p); return w ? w[l][0] : null; }
const buscaConj = (l, p) => CONJ[l] ? CONJ[l].flatMap(c => c.f.filter(f => f[1].some(x => norma(x) === p)).map(f => ({ v: c.v, t: c.t, p: f[0], g: c.g }))) : [];

/* ---------- corrección ---------- */
const quitaArt = (l, s) => s.replace(LG[l].art, '');
const suj = /^(yo|tu|tú|él|ella|nosotros|nosotras|vosotros|vosotras|ellos|ellas|usted|ustedes|io|lui|lei|noi|voi|loro|jo|ell|nosaltres|vosaltres|ells|elles|vostè|vosté|vostès|vostés|nosati|vosati|eri|eres|nusatros|vusatros|vusté) /;
const FEM = { it: ['la', 'le', "l'", 'una', "un'"], arn: ['era', 'es', 'ua'], ca: ['la', 'les', "l'", 'una'], va: ['la', 'les', "l'", 'una'], arg: ['la', 'las', 'a', 'as', "l'", 'una'], cas: ['la', 'las', 'una'] };
const MAS = { it: ['il', 'lo', 'i', 'gli', "l'", 'un', 'uno'], arn: ['eth', 'er', 'es', 'un'], ca: ['el', 'els', "l'", 'un'], va: ['el', 'els', "l'", 'un'], arg: ['lo', 'los', 'o', 'os', "l'", 'un'], cas: ['el', 'los', 'un'] };
/* una palabra suelta vale también con su artículo, si el género es el suyo */
function artDeMas(l, r, n) {
  const c = quitaArt(l, r); if (c === r || c !== n) return false; if (l === 'es') return true;
  if (l === 'cas' && /^(agua|hambre)$/.test(c)) return /^(el|un) /.test(r);
  const art = r.slice(0, r.length - c.length).trim(), g = U.flatMap(u => u.w).filter(w => norma(w[l][0]) === n).map(w => w[l][1]);
  return !g.length ? false : g.some(x => x === 'f' ? FEM[l].includes(art) : x === 'm' ? MAS[l].includes(art) : false);
}
function corrige(resp, sols, l, sig = l === 'es') { /* sig: se corrige un significado, no la lengua del curso */
  const r = norma(resp); if (!r) return { ok: false, vacio: true };
  const igual = (x, y) => x === y || artDeMas(l, x, y) || (sig && x.replace(suj, '') === y.replace(suj, '') && y.includes(' '));
  for (const s of sols) if (igual(r, norma(s))) return { ok: true, sol: s };
  /* solo falta una tilde: vale con aviso, salvo que lo escrito sea otra palabra (e / è, parlo / parlò) */
  for (const s of sols) { const n = norma(s); if (plano(r) === plano(n)) { const a = piezas(r), b = piezas(n), otra = l !== 'es' && a.length === b.length && a.some((x, i) => x !== b[i] && LEX[l].has(limpia(x))); if (!otra) return { ok: true, casi: true, sol: s }; } }
  return { ok: false, sol: sols[0] };
}
/* compara pieza a pieza y devuelve parejas [escrito, esperado] */
function alinea(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) T[i][j] = i === 0 ? j : j === 0 ? i : Math.min(T[i - 1][j] + 1, T[i][j - 1] + 1, T[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : plano(a[i - 1]) === plano(b[j - 1]) ? .4 : lev(a[i - 1], b[j - 1]) <= 2 ? .8 : 1.1));
  const o = []; let i = n, j = m;
  while (i || j) {
    const c = i && j ? (a[i - 1] === b[j - 1] ? 0 : plano(a[i - 1]) === plano(b[j - 1]) ? .4 : lev(a[i - 1], b[j - 1]) <= 2 ? .8 : 1.1) : 9;
    if (i && j && Math.abs(T[i][j] - T[i - 1][j - 1] - c) < 1e-9) { o.unshift([a[--i], b[--j]]); }
    else if (i && Math.abs(T[i][j] - T[i - 1][j] - 1) < 1e-9) o.unshift([a[--i], null]); else o.unshift([null, b[--j]]);
  }
  return o;
}
const limpia = p => p.replace(/^-/, '');
function explica(resp, sol, l) {
  const a = piezas(resp), b = piezas(sol), r = [];
  if (!a.length) return [Tx('No has escrito nada.')];
  if (a.length === b.length && [...a].sort().join() === [...b].sort().join()) return [Tx('Las palabras son correctas, pero el orden cambia.')];
  if (b.length === 1 && a.length > 2) return [Tx`Aquí basta con una palabra: «${b[0]}».`];
  if (a.length > 1 && !a.some(x => b.includes(x)) && b.length > 2) r.push(Tx('La frase se aleja bastante del modelo. Compárala palabra por palabra.'));
  const ART = { it: ['il', 'lo', 'la', 'i', 'gli', 'le', "l'", 'un', 'uno', 'una', "un'"], arn: ['eth', 'er', 'era', 'es', 'un', 'ua'], ca: ['el', 'la', 'els', 'les', "l'", 'un', 'una'], va: ['el', 'la', 'els', 'les', "l'", 'un', 'una'], arg: ['lo', 'la', 'los', 'las', 'o', 'a', 'os', 'as', "l'", 'un', 'una'], es: ['el', 'la', 'los', 'las', 'un', 'una'], cas: ['el', 'la', 'los', 'las', 'un', 'una'] }[l];
  for (const [x, y] of alinea(a, b)) {
    if (x === y || r.length >= 3) continue;
    if (!x) { r.push(Tx`Falta «${limpia(y)}».`); continue; }
    if (!y) { const o = deOtra(l, x); r.push(o ? Tx`Sobra «${limpia(x)}», que además es ${LG[o[0]].en}.` : Tx`Sobra «${limpia(x)}».`); continue; }
    if (plano(x) === plano(y)) { r.push(l !== 'es' && LEX[l].has(limpia(x)) ? Tx`«${limpia(x)}» y «${limpia(y)}» son palabras distintas. Aquí va «${limpia(y)}», con su tilde.` : Tx`Cambia la tilde o el signo: se escribe «${limpia(y)}», no «${limpia(x)}».`); continue; }
    if (ART.includes(x) && ART.includes(y)) { r.push(Tx`El artículo o determinante no concuerda: aquí va «${y}», no «${x}».`); continue; }
    const cx = l === 'es' ? [] : buscaConj(l, x), cy = l === 'es' ? [] : buscaConj(l, y), par = cx.find(p => cy.some(q => q.v === p.v));
    if (par) { const q = cy.find(q => q.v === par.v); r.push(Tx`«${x}» es ${par.t} de «${par.v}» (${par.p}). Aquí hace falta «${y}»: ${q.t}, ${q.p}.`); continue; }
    const o = deOtra(l, x);
    if (o) { r.push(Tx`«${limpia(x)}» es ${o.slice(0, 2).map(k => LG[k].en).join(' y ')}. En ${LG[l].en} se dice «${limpia(y)}».`); continue; }
    if (x.length > 2 && x.slice(0, 3) === y.slice(0, 3) && x.length > 3) { r.push(Tx`Es la palabra adecuada, pero con otra terminación: «${limpia(y)}», no «${limpia(x)}».`); continue; }
    if (lev(x, y) <= 1) { r.push(Tx`Falla una letra: «${limpia(y)}», no «${limpia(x)}».`); continue; }
    r.push(Tx`Has puesto «${limpia(x)}» y la palabra es «${limpia(y)}».`);
  }
  return r.length ? r : [Tx('Compara tu respuesta con la solución.')];
}

/* ---------- audio ---------- */
let audioEl = null;
/* el español no tiene grabaciones propias: lo dice la voz española del dispositivo, si la hay */
const vozCas = () => { if (!window.speechSynthesis) return null; const v = speechSynthesis.getVoices().filter(x => /^es\b/i.test(x.lang)); return v.find(x => x.localService && /^es[-_]ES/i.test(x.lang)) || v.find(x => x.localService) || null; };
if (window.speechSynthesis) { speechSynthesis.getVoices(); let n = 0; speechSynthesis.addEventListener?.('voiceschanged', () => { if (!n++ && S.curso === 'cas' && $('#sesion').hidden && !$('#modal').open) pinta(); }); }
const conVoz = l => l === 'cas' ? !!vozCas() : !!AUD[l];
const tieneAudio = (l, t) => !!(AUD[l] && AUD[l].has(t)) && (l !== 'cas' || !!vozCas());
function suena(l, t, lento, boton, alAcabar) {
  if (!tieneAudio(l, t)) return Promise.resolve(false);
  if (!audioEl) audioEl = new Audio();
  if (l === 'cas') return new Promise(si => {
    audioEl.pause(); $$('.sonando').forEach(b => b.classList.remove('sonando')); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), v = vozCas(); u.voice = v; u.lang = v.lang; u.volume = S.vol; u.rate = lento ? .6 : S.vel;
    if (boton) boton.classList.add('sonando'); let h = false; const f = () => { if (h) return; h = true; if (boton) boton.classList.remove('sonando'); if (alAcabar) alAcabar(); };
    u.onend = f; u.onerror = e => { if (/canceled|interrupted/.test(e.error)) { h = true; if (boton) boton.classList.remove('sonando'); } else f(); }; speechSynthesis.speak(u); si(true);
  });
  if (window.speechSynthesis) speechSynthesis.cancel();
  const a = audioEl; a.pause(); $$('.sonando').forEach(b => b.classList.remove('sonando'));
  a.src = `recursos/audio/${l}/${huella(t)}.mp3`; a.playbackRate = a.defaultPlaybackRate = lento ? .7 : S.vel; a.volume = S.vol;
  const fin = () => boton && boton.classList.remove('sonando');
  a.onended = a.onpause = fin; a.onerror = () => { fin(); if (a.getAttribute('src')) aviso(navigator.onLine ? Tx('No se ha podido cargar el audio.') : Tx('Este audio no está descargado. Descárgalo desde Perfil cuando tengas conexión.')); };
  if (boton) boton.classList.add('sonando');
  if (alAcabar) { const f = alAcabar; a.onended = () => { fin(); f(); }; }
  return a.play().then(() => true, () => { fin(); return false; });
}
const btAudio = (l, t, c = '') => tieneAudio(l, t) ? `<button class="bt-son ${c}" data-a="son" data-l="${l}" data-t="${esc(t)}" aria-label="${Tx`Escuchar`}">${ic('volume-2')}</button>` : '';
/* sonidos breves de acierto y fallo, hechos con el propio navegador */
let ctx = null;
/* notas: [frecuencia, comienzo, duración, onda, fuerza] */
function toca_(N) {
  if (!S.sonido || !S.vol) return; try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    N.forEach(([f, d, L, o = 'sine', v = .12]) => { const x = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d; x.type = o; x.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * S.vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + L); x.connect(g).connect(ctx.destination); x.start(t); x.stop(t + L + .03); });
  } catch (e) { }
}
/* el acierto sube de tono con la serie, sobre una escala pentatónica */
const ESC = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5];
function pip(ok, serie = 0) {
  if (!ok) { if (S.vibra && navigator.vibrate) navigator.vibrate(60); toca_([[233, 0, .2, 'triangle'], [185, .11, .3, 'triangle']]); return; }
  const i = Math.min(serie, ESC.length - 3); toca_([[ESC[i], 0, .22], [ESC[i + 2], .08, .34], [ESC[i] * 2, .08, .3, 'sine', .035]]);
}
const tic_ = () => toca_([[740, 0, .06, 'sine', .05]]);
const fanfarria = bien => toca_(bien ? [[523.3, 0, .2], [659.3, .11, .2], [784, .22, .2], [1046.5, .33, .7], [784, .33, .7, 'sine', .06], [659.3, .33, .7, 'sine', .06]] : [[440, 0, .25], [392, .16, .25], [349.2, .32, .5]]);
/* ---------- avisos ---------- */
let logros = null; /* al acabar una sesión los premios se enseñan dentro del resumen */
function aviso(t) { if (logros) { logros.push(t); return; } const c = $('#avisos'); if (!c || [...c.children].some(x => x.textContent === t)) return; const d = document.createElement('div'); d.className = 'aviso'; d.textContent = t; c.append(d); while (c.children.length > 3) c.firstChild.remove(); setTimeout(() => d.remove(), 4200); }
/* ---------- tiempo de estudio ---------- */
let ultimo = Date.now();
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, () => ultimo = Date.now(), { passive: true, capture: true }));
setInterval(() => { if (document.visibilityState === 'visible' && S.curso && Date.now() - ultimo < 6e4) { dia().seg += 5; guardar(); } }, 5000);
