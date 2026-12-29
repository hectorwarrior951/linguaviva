'use strict';
/* Idioma de la interfaz. La clave de cada texto es su versión en castellano; las traducciones están en recursos/idiomas. */
const UIS = [['es', 'Español', 'es'], ['it', 'Italiano', 'it'], ['arn', 'Aranés', 'oc-aranes'], ['ca', 'Català', 'ca'], ['va', 'Valencià', 'ca-valencia'], ['arg', 'Aragonés', 'an']];
const CLAVEUI = 'linguaviva1ui';
window.IDI = window.IDI || {};
const UI = (() => {
  let g = null; try { g = localStorage.getItem(CLAVEUI); } catch (e) { /* sin almacenamiento */ }
  if (UIS.some(x => x[0] === g)) return g;
  for (const n of navigator.languages || [navigator.language || 'es']) { const x = n.toLowerCase(); if (x.startsWith('es')) return 'es'; if (x === 'ca-valencia' || x === 'ca-es-valencia') return 'va'; if (x.startsWith('ca')) return 'ca'; if (x.startsWith('it')) return 'it'; if (x.startsWith('oc')) return 'arn'; if (x === 'an' || x.startsWith('an-')) return 'arg'; }
  return 'es';
})();
const LOCAL = { es: 'es', it: 'it', arn: 'oc', ca: 'ca', va: 'ca', arg: 'an' }[UI];
document.documentElement.lang = UIS.find(x => x[0] === UI)[2];
if (UI !== 'es') document.write(`<script src="recursos/idiomas/${UI}.js"></` + 'script>');

/* contracciones y apóstrofos ante un nombre que empieza por vocal: «de l'aranès», «dell'aragonese», «der aranés» */
const UNE = {
  it: { al: "all'", del: "dell'", nel: "nell'", dal: "dall'", il: "l'", un: 'un ' },
  ca: { al: "a l'", del: "de l'", pel: "per l'", el: "l'", de: "d'" },
  arn: { eth: 'er ', deth: 'der ', ath: 'ar ', de: "d'" },
  arg: { lo: "l'", o: "l'", "d'o": "de l'", de: "d'" }
}; UNE.va = UNE.ca;
function rellena(t, v, u = UI) {
  return t.replace(/(?:([^\s{}]+) )?\{(\d)\}/g, (m, p, i) => { const x = String(v[i] ?? ''), c = p && UNE[u] && /^h?[aeiouàèéíòóú]/i.test(x) && UNE[u][p]; return p === undefined ? x : c ? c + x : p + ' ' + x; });
}
const FALTA = new Set();
/* sirve como función, Tx('Texto'), y como plantilla, Tx`Nivel ${n}` */
function Tx(s, ...v) {
  const pl = typeof s !== 'string', k = pl ? s.map((x, i) => i ? `{${i - 1}}${x}` : x).join('') : s;
  if (UI === 'es') return pl ? s.map((x, i) => i ? String(v[i - 1] ?? '') + x : x).join('') : s;
  const [, a, c, z] = /^(\s*)([\s\S]*?)(\s*)$/.exec(k), l = c.replace(/[^\S\n]+/g, ' '), t = window.IDI[UI]?.[l]; if (t === undefined && /[a-záéíóúñ]{2}/i.test(l)) FALTA.add(l);
  return a + (pl ? rellena(t ?? l, v) : t ?? l) + z;
}

/* ---------- textos guardados (una lección a medias, los errores): pasan de un idioma a otro ---------- */
const cargaIdi = u => u === 'es' || window.IDI[u] ? Promise.resolve() : new Promise((si, no) => { const s = document.createElement('script'); s.src = `recursos/idiomas/${u}.js`; s.onload = si; s.onerror = no; document.head.append(s); });
function traductor(de, a) {
  const D = window.IDI[de] || {}, A = window.IDI[a] || {}, claves = [...new Set([...Object.keys(D), ...Object.keys(A)])], rev = {}, pat = [];
  for (const k of claves) { const o = D[k] ?? k; rev[o] ??= k; if (/\{\d\}/.test(k) && k.replace(/\{\d\}/g, '').trim().length > 4) { const or = []; pat.push([new RegExp('^' + o.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/(?:([^\s{}]+) )?\{(\d)\}/g, (m, p, i) => { or.push(+i); const c = p && UNE[de]?.[p]; return p === undefined ? '(.+?)' : c ? `(?:${p} |${c})(.+?)` : p + ' (.+?)'; }) + '$'), k, or]); } }
  pat.sort((x, y) => y[1].length - x[1].length);
  const va = s => {
    if (typeof s !== 'string' || !s) return s; if (rev[s]) return A[rev[s]] ?? rev[s];
    const M = s[0].toUpperCase() + s.slice(1); if (rev[M]) { const x = A[rev[M]] ?? rev[M]; return x[0].toLowerCase() + x.slice(1); }
    for (const [r, k, or] of pat) { const m = r.exec(s); if (m) { const v = []; or.forEach((i, j) => v[i] = va(m[j + 1])); return rellena(A[k] ?? k, v, a); } }
    const i = s.indexOf(': '); return i > 0 && rev[s.slice(0, i)] ? va(s.slice(0, i)) + ': ' + va(s.slice(i + 2)) : s;
  };
  return va;
}
function pasaEstado(o, de, a) {
  if (de === a) return o; const va = traductor(de, a), comp = (window.IDI[de] || {})['Compara:'] || 'Compara:';
  const ej = e => { if (!e) return; e.en = va(e.en); if (e.sub === 'cj') e.q = va(e.q); if (e.sub === 'vo') { e.ops = e.ops.map(va); } if (Array.isArray(e.por)) e.por = e.por.filter(x => !String(x).startsWith(comp)).map(va); };
  if (o.ses) { o.ses.titulo = va(o.ses.titulo); (o.ses.q || []).forEach(ej); (o.ses.res || []).forEach(r => { ej(r.e); if (Array.isArray(r.por)) r.por = r.por.map(va); }); }
  Object.values(o.cur || {}).forEach(c => (c.err || []).forEach(ej)); return o;
}
async function cambiaUI(u) {
  if (u === UI || !UIS.some(x => x[0] === u)) return;
  try { await cargaIdi(u); } catch (e) { aviso(Tx('No se ha podido cargar ese idioma. Comprueba la conexión.')); return; }
  try { localStorage.setItem(CLAVEUI, u); } catch (e) { aviso(Tx('El navegador no deja guardar el progreso. Sal del modo privado o libera espacio.')); return; }
  try { pasaEstado(S, UI, u); } catch (e) { /* los textos guardados se quedan como estaban */ } S.ui = u; guardar(); location.reload();
}
const selUI = (id, c = '') => `<label class="ui-sel ${c}">${ic('languages')}<span class="oculto">${Tx('Idioma de la web')}</span><select id="${id}" data-ui>${UIS.map(([v, t, h]) => `<option value="${v}" lang="${h}" ${v === UI ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
