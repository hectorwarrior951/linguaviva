/* Construye recursos/idiomas/g-xx.js: gramática, tablas, lecturas, cultura, variedades y pronunciación en cada idioma.
   Uso, desde la carpeta recursos: node contenido/gramatica.js        (con «lista» enseña las palabras catalanas que cambian en valenciano y aún no están)
   interfaz/numeradas.txt: textos de la gramática con su número. interfaz/gramatica/*.txt: número|it|arn|ca|arg
   «-» = la frase ya está en los datos o es la propia lengua del curso. {a~b}: cambia según el curso (ca/va). <a~b>: cambia según el idioma de la web (ca/va). */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), I = path.join(__dirname, 'interfaz'), lee = f => fs.readFileSync(path.join(I, f), 'utf8').split('\n').map(x => x.replace(/\r$/, '')).filter(Boolean);
global.window = {}; eval(fs.readFileSync(path.join(R, 'datos/datos.js'), 'utf8')); const LV = window.LV, COL = ['it', 'arn', 'ca', 'arg'], D = { it: {}, arn: {}, ca: {}, va: {}, arg: {} }, AV = [];
const cur = (s, k) => s.replace(/\{([^{}~]*)~([^{}~]*)\}/g, (m, a, b) => k ? b : a).replace(/  +/g, " ").trim(), web = (s, k) => s.replace(/<([^<>~]*)~([^<>~]*)>/g, (m, a, b) => k ? b : a);
const VA = Object.fromEntries(fs.readFileSync(path.join(I, 'valenciano.txt'), 'utf8').split(/\s+/).filter(Boolean).map(p => p.split('=')));
const PAL = /[\p{L}·]+(?:-(?:lo|la|los|les|se|me|te|ho|hi|ne))?/gu, usadas = {}, enlace = [['d\'avui', 'de hui'], ['d\'aquest', 'd\'este'], ['l\'avi', 'el iaio'], ['L\'avi', 'El iaio'], ['l\'àvia', 'la iaia'], ['L\'àvia', 'La iaia'], ['l\'ocell', 'el pardal'], ['si us plau', 'per favor'], ['Si us plau', 'Per favor'], ['aviat', 'prompte']];
/* pasa al valenciano lo que no va entre comillas ni es un ejemplo del propio curso (palabras que ya están en el texto castellano) */
function va(s, es, frase) {
  const ej = new Set(frase ? [] : (es.match(PAL) || []));
  return s.split(/(«[^»]*»)/).map((t, i) => i % 2 ? t : enlace.reduce((x, [a, b]) => x.replace(new RegExp(a + '(?!\\p{L})', 'gu'), b), t).replace(PAL, w => { if (ej.has(w) && !['a', 'per'].includes(w)) return w; const m = w.toLowerCase(), v = VA[m]; if (!v) { usadas[m] = (usadas[m] || 0) + 1; return w; } return w[0] !== m[0] ? v[0].toUpperCase() + v.slice(1) : v; })).join('');
}
const pon = (l, es, t) => { if (D[l][es] && D[l][es] !== t) AV.push(`doble ${l} «${es}»: ${D[l][es]} / ${t}`); D[l][es] = D[l][es] || t; };
function mete(es, c, frase) { /* c: it, arn, ca, arg */
  COL.forEach((l, i) => { const t = c[i]; if (!t || t === '-') return; if ((t.match(/«/g) || []).length !== (t.match(/»/g) || []).length) AV.push('comillas ' + t); if (/[.?!]$/.test(es) && !/[.?!]$/.test(t)) AV.push(`final ${l} ${t}`);
    if (l === 'ca') { pon('ca', es, web(t, 0)); pon('va', es, va(web(t, 1), es, frase)); } else pon(l, es, t); });
}
/* frases que ya existen en los datos del curso y en las otras gramáticas */
const F = {}, T = {}, SEC = {}, FR = new Set();
LV.u.forEach(u => { u.w.forEach(w => { if (w.e) F[w.e.es] = { ...w.e }; }); u.d.forEach(d => { F[d.es] = F[d.es] || { ...d }; }); });
const TIT = [];
LV.l.forEach(x => x.s.forEach(d => { F[d.es] = F[d.es] || { ...d }; }));
let sec = ''; const num = lee('numeradas.txt');
num.forEach(l => { if (l.startsWith('@@@')) sec = l.slice(4).trim(); for (const m of l.matchAll(/\[(\d+)\] ([^|]*?)(?= \| |$)/g)) { T[m[1]] = m[2].trim(); SEC[m[1]] = sec; } });
num.forEach(l => { if (l.startsWith('@@@')) { sec = l.slice(4).trim(); return; } let m, f, n; if (m = l.match(/^E\w? (.*) = \[=?(\d+)\]/)) { f = m[1]; n = m[2]; } else if (m = l.match(/^Q\w? (.*?) \| \[=?(\d+)\]/)) { f = m[1].replace(/\[((?:\{[^}]*\}|[^\]\/{])*)\/[^\]]*\]/, '$1'); n = m[2]; } else return; FR.add(n); const e = F[T[n]] = F[T[n]] || {}; if (sec === 'ca') { e.ca = e.ca || cur(f, 0); e.va = e.va || cur(f, 1); } else e[sec] = e[sec] || f; });
for (const f of fs.readdirSync(path.join(I, 'gramatica'))) lee('gramatica/' + f).forEach(r => {
  const [n, ...c] = r.split('|'); if (c.length !== 4 || !T[n]) { AV.push('fila ' + r.slice(0, 60)); return; }
  for (const k of T[n].includes('{') || r.includes('{') ? [0, 1] : [0]) { const es = cur(T[n], k); mete(es, c.map(x => cur(x, k)), FR.has(n)); }
  COL.forEach((l, i) => { if (c[i] !== '-' || SEC[n] === l) return; const e = F[T[n]] || {}; for (const x of l === 'ca' ? ['ca', 'va'] : [l]) if (e[x]) pon(x, T[n], e[x]); else AV.push(`sin frase ${n} ${x}`); });
});
/* textos escritos con sus traducciones al lado: castellano ¦ it ¦ arn ¦ ca ¦ arg */
for (const f of ['it', 'arn', 'ca', 'arg', 'es']) fs.readFileSync(path.join(__dirname, `g_${f}.txt`), 'utf8').split('\n').forEach(r => { const x = r.replace(/\r$/, '').split(' ¦ '); if (x.length !== 5) { if (x.length > 1) AV.push('columnas ' + r.slice(0, 60)); return; } const es = r[0] === '#' ? '' : /^[QM]/.test(r) ? x[0].split('|').pop() : x[0].replace(/^[TRCX][cv]? /, ''); if (!es) { TIT.push([x[0].split('|')[1], ...x.slice(1)]); return; } for (const k of es.includes('{') ? [0, 1] : [0]) mete(cur(es, k), x.slice(1).map(y => cur(y, k)), false); });
lee('otros/nuevos.txt').forEach(r => { const [es, ...c] = r.split('|'); mete(es, c, false); });
lee('otros/tablas.txt').forEach(r => { const [es, ...c] = r.split('|'); mete(es, c, true); });
{ const P = LV.l.flatMap(x => x.p.map(p => p)); lee('otros/lecturas.txt').forEach(r => { const [n, ...c] = r.split('|'), p = P[n - 1]; if (!p) { AV.push('pregunta ' + n); return; } p.forEach((es, j) => mete(es, c.map(x => x.split('/')[j]), true)); }); if (P.length !== lee('otros/lecturas.txt').length) AV.push('preguntas: ' + P.length); }
{ const K = JSON.parse(fs.readFileSync(path.join(I, 'otros/var_claves.json'), 'utf8')); lee('otros/variedades.txt').forEach(r => { const [n, ...c] = r.split('|'); mete(K[n], c, false); }); }
lee('otros/cultura.txt').forEach(r => { const [k, ...c] = r.split('|'), m = /^([a-z]+)(\d)(x?)$/.exec(k); mete(LV.c[m[1]][m[2]][m[3] ? 2 : 0], c, false); });
lee('otros/pron.txt').forEach(r => { const [k, ...c] = r.split('|'), m = /^([a-z]+?)(\d)([abc])$/.exec(k); mete(LV.p[m[1]][m[2]]['abc'.indexOf(m[3])], c, false); });
/* nada puede quedarse sin traducir */
const falta = (l, s, q) => { if (s && D[l][s] === undefined && F[s] && F[s][l]) D[l][s] = F[s][l]; if (s && D[l][s] === undefined) AV.push(`falta ${l} ${q}: ${s}`); };
for (const l of Object.keys(D)) {
  const par = c => l === c || (/^(ca|va)$/.test(l) && /^(ca|va)$/.test(c));
  for (const c in LV.g) LV.g[c].forEach((g, i) => { const q = c + (i + 1); [...g.T, ...g.R, ...g.C, ...g.X].forEach(s => falta(l, s, q)); if (!par(c) && c !== 'cas') g.E.forEach(e => falta(l, e[1], q)); g.Q.forEach(x => { falta(l, x[3], q); if (x[0] === 'q' && !par(c) && c !== 'cas') falta(l, x[2], q); }); });
  LV.l.forEach(x => x.p.flat().forEach(s => falta(l, s, 'lectura')));
  for (const c in LV.c) LV.c[c].forEach(x => { falta(l, x[0], 'cultura'); falta(l, x[2], 'cultura'); });
  for (const c in LV.p) LV.p[c].forEach(x => { falta(l, x[2], 'pron'); if (/[a-záéíóú]{4}/i.test(x[0])) falta(l, x[0], 'pron'); });
  for (const c in LV.v) { const v = LV.v[c]; falta(l, v.intro, 'var'); v.lista.forEach(x => { falta(l, x.n, 'var'); [...x.p, ...x.m].forEach(s => falta(l, s, 'var')); }); }
}
for (const l in D) fs.writeFileSync(path.join(R, 'idiomas/g-' + l + '.js'), `(window.IDG=window.IDG||{}).${l}=${JSON.stringify(D[l])};\n`);
fs.writeFileSync(path.join(I, 'titulos.txt'), TIT.filter((x, i) => TIT.findIndex(y => y[0] === x[0]) === i).map(x => x.join('|')).join('\n') + '\n');
console.log(Object.entries(D).map(([l, d]) => `${l} ${Object.keys(d).length}`).join(', '), '| avisos', AV.length); console.log(AV.slice(0, 90).join('\n'));
if (process.argv[2] === 'lista') { /* palabras catalanas sin equivalencia que no aparecen en los textos valencianos del curso */
  const X = { ca: new Set(), va: new Set() }, add = (l, s) => (s || '').toLowerCase().match(PAL)?.forEach(p => X[l].add(p));
  for (const l of ['ca', 'va']) { LV.u.forEach(u => { u.w.forEach(w => { add(l, w[l][0]); add(l, w.e && w.e[l]); }); u.d.forEach(d => add(l, d[l])); }); LV.l.forEach(x => x.s.forEach(s => add(l, s[l]))); LV.b.forEach(b => b.w.forEach(w => add(l, w[l]))); LV.g[l].forEach(g => add(l, JSON.stringify([g.E.map(e => e[0]), g.Q.map(q => q.slice(1, 2)), g.B]))); }
  console.log('SOLO CENTRAL:', Object.keys(usadas).filter(w => X.ca.has(w) && !X.va.has(w)).join(' ')); console.log('SIN DATOS:', Object.keys(usadas).filter(w => !X.ca.has(w) && !X.va.has(w)).sort().join(' '));
}
