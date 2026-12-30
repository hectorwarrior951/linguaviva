'use strict';
/* Generación de ejercicios y motor de las sesiones */
const SINON = { coche: ['auto', 'carro'], ordenador: ['computadora', 'computador'], sueldo: ['salario'], médico: ['doctor'], pelo: ['cabello'], burro: ['asno'], cerdo: ['puerco'], jefe: ['director'], maestro: ['profesor'], alumno: ['estudiante'], billete: ['boleto', 'pasaje'], zorro: ['raposa'], habitación: ['cuarto'], enviar: ['mandar'], comprender: ['entender'], entender: ['comprender'], 'buenos días': ['buen día', 'hola'], adiós: ['hasta luego'], rápido: ['veloz'], fiesta: ['celebración'], tienda: ['comercio'], barato: ['económico'], cuidar: ['tener cuidado de'], correo: ['correo electrónico'], tormenta: ['tempestad'], herramienta: ['utensilio'], dinero: ['dineros'], nieve: [], colega: ['compañero'] };
const par = l => l === 'ca' ? 'va' : l === 'va' ? 'ca' : null;
const esDe = (l, w) => [...new Set(ENT.filter(x => x[l] && x[l][0] === w[l][0]).map(x => x.es).flatMap(e => [e, ...(SINON[e] || [])]))];
const solS = (l, w, k = LS(l)) => k === 'es' ? [w.es, ...esDe(l, w).filter(x => x !== w.es)] : [...new Set([w, ...ENT.filter(x => x[l] && x[l][0] === w[l][0])].flatMap(x => [enL(x, k), ...(par(k) && x[par(k)] ? [enL(x, par(k))] : [])]))];
const lSol = (l, w) => [w[l][0], ...ENT.filter(x => x[l] && (x.es === w.es || sg(x, l) === sg(w, l))).map(x => x[l][0])].filter((x, i, a) => a.indexOf(x) === i);
const finP = s => s.replace(/[.]$/, '');
function distr(l, k, n, f) { /* palabras parecidas en categoría, con respuesta distinta */
  const w = palabra(k), yo = f(w), o = new Set([yo]), r = [];
  const p = k.split(':')[0], nu = uDe(k), otras = w.pack ? clavesPack(l, p) : CLAVES, todos = baraja(otras.filter(x => x !== k)); if (w.pack && !PACK[p].f) todos.push(...baraja(CLAVES).slice(0, 60));
  const ord = [...todos.filter(x => palabra(x).cat === w.cat && Math.abs(uDe(x) - nu) <= 2), ...todos.filter(x => palabra(x).cat === w.cat), ...todos];
  for (const x of ord) { const v = palabra(x), t = f(v); if (o.has(t) || v[l][0] === w[l][0] || v.es === w.es || norma(sg(v, l)) === norma(sg(w, l))) continue; o.add(t); r.push(t); if (r.length === n) break; }
  return r;
}
const mezcla = (ok, mal) => { const ops = baraja([ok, ...mal]); return { ops, ok: ops.indexOf(ok) }; };
const G = {
  op(l, k, dir = Math.random() < .5) {
    const w = palabra(k); if (norma(sg(w, l)) === norma(w[l][0])) return G.au(l, k); /* se escriben igual: mejor de oído */
    return dir ? { t: 'op', l, k, en: Tx('¿Qué significa?'), q: w[l][0], ql: l, ol: LS(l), ...mezcla(sg(w, l), distr(l, k, 3, x => sg(x, l))) }
      : { t: 'op', l, k, en: Tx`¿Cómo se dice en ${LG[l].en}?`, q: sg(w, l), ql: LS(l), ol: l, ...mezcla(w[l][0], distr(l, k, 3, x => x[l][0])) };
  },
  tp(l, k, aL = true) {
    const w = palabra(k); if (norma(sg(w, l)) === norma(w[l][0]) && (tieneAudio(l, w[l][0]) || (w[l][2] && !w.pack))) return G.di(l, k); /* se escriben igual: traducir no tendría gracia */
    return aL ? { t: 'tx', sub: 'tp', l, k, en: Tx`Escribe en ${LG[l].en}`, q: sg(w, l), ql: LS(l), rl: l, largo: w.cat === 'f' ? 1 : 0, sol: lSol(l, w), alt: par(l) ? [w[par(l)][0]] : [] }
      : { t: 'tx', sub: 'tp', l, k, en: LS(l) === 'es' ? Tx('Traduce al castellano') : Tx`Escribe en ${LG[LS(l)].en}`, q: w[l][0], ql: l, rl: LS(l), largo: w.cat === 'f' ? 1 : 0, sol: solS(l, w) };
  },
  tf(l, k, aL) {
    const e = palabra(k).e; if (!e) return G.tp(l, k, aL);
    return aL ? { t: 'tx', sub: 'tf', l, k, en: Tx`Traduce la frase al ${LG[l].en}`, q: sg(e, l), ql: LS(l), rl: l, sol: [e[l]], alt: par(l) ? [e[par(l)]] : [], largo: 1 }
      : { t: 'tx', sub: 'tf', l, k, en: LS(l) === 'es' ? Tx('Traduce la frase al castellano') : Tx`Traduce la frase al ${LG[LS(l)].en}`, q: e[l], ql: l, rl: LS(l), sol: [sg(e, l)], largo: 1 };
  },
  co(l, k) {
    const w = palabra(k); if (!w.e) return null; const e = w.e[l], tk = e.split(' '), b = norma(w[l][0]);
    const lim = x => x.replace(/^[¿¡«"]+|[.,;:!?»"]+$/g, '').replace(/^(l'|d'|un'|dell'|all'|qu'|m'|s'|t'|n')/i, '');
    let i = tk.findIndex(x => norma(lim(x)) === b);
    if (i < 0) { const c = tk.map((x, j) => [lim(x), j]).filter(([x, j]) => x.length > 3 && (j > 0 || tk.length < 3) && !PROPIOS.has(x) && !x.includes("'") && !x.includes('-')); if (!c.length) return null; const p = c.find(([x]) => plano(norma(x)).slice(0, 3) === plano(b).slice(0, 3)); if (!p) return null; i = p[1]; }
    const s = lim(tk[i]), pos = tk[i].indexOf(s);
    return { t: 'co', l, k, en: Tx('Completa la frase'), a: [...tk.slice(0, i), tk[i].slice(0, pos)].join(' '), z: [tk[i].slice(pos + s.length), ...tk.slice(i + 1)].join(' ').replace(/^ ?/, m => tk[i].slice(pos + s.length) ? '' : ' '), tr: sg(w.e, l), pista: sg(w, l), rl: l, sol: [s], ent: e };
  },
  or(l, k, o) {
    const e = o || palabra(k).e || PACK[palabra(k).pack].w[+k.split(':')[1]], t = e[l].replace(/[.!?¡¿]/g, '').split(' ').filter(Boolean);
    if (t.length < 3 || t.length > 11) return null;
    if (!PROPIOS.has(t[0]) && !PROPIOS.has(t[0].replace(/,$/, ''))) t[0] = t[0][0].toLowerCase() + t[0].slice(1);
    let b = baraja(t); if (b.join() === t.join()) b = [...t].reverse();
    return { t: 'or', l, k, en: Tx('Ordena las palabras'), q: sg(e, l), ql: LS(l), fichas: b, sol: [e[l]] };
  },
  re(l, ks) { const p = ks.map(k => { const w = palabra(k); return [w[l][0], sg(w, l), k]; }); const v = p.filter((x, i) => p.findIndex(y => y[0] === x[0] || y[1] === x[1]) === i); return { t: 're', l, en: Tx('Relaciona cada palabra con su significado'), p: v, d: baraja(v.map(x => x[1])), i: baraja(v.map(x => x[0])) }; },
  vo(l, k) {
    const w = palabra(k), g = w[l][1]; if (w.cat !== 'n' || !'mf'.includes(g) || !g) return null;
    const otras = CURSOS.map(vr).filter(x => cu(x) !== cu(l) && w[x][1] && w[x][1] !== g).map(x => Tx`en ${LG[x].en} «${w[x][0]}» es ${w[x][1] === 'm' ? Tx('masculino') : Tx('femenino')}`);
    return { t: 'op', sub: 'vo', l, k, en: Tx('¿Qué género tiene?'), q: w[l][0], ql: l, nota: sg(w, l), ol: UI, ops: [Tx('masculino'), Tx('femenino')], ok: g === 'm' ? 0 : 1, por: [Tx`«${w[l][0]}» es ${g === 'm' ? Tx('masculino') : Tx('femenino')} en ${LG[l].en}.`, ...(otras.length ? [Tx('Compara: ') + otras.join(' y ') + '.'] : [])] };
  },
  gr(l, g, j) {
    const q = tema(l, g).Q[j], m = q[1].match(/\[([^\]]+)\]/), o = m[1].split('/'), [a, z] = q[1].split(m[0]);
    return { t: 'op', sub: 'gr', l, g, id: `gr${g}.${j}`, en: Tx('Elige la forma correcta'), a, z, tr: q[2], ol: l, ...mezcla(o[0], o.slice(1)), por: [q[3]], ent: q[1].replace(m[0], o[0]) };
  },
  er(l, g, j) {
    const q = tema(l, g).Q[j], a = q[1].split(' '), b = q[2].split(' '), base = { l, g, id: `gr${g}.${j}`, por: [q[3]], ent: q[2] };
    const dif = a.length === b.length ? a.map((x, i) => norma(x) !== norma(b[i]) ? i : -1).filter(i => i >= 0) : [];
    if (dif.length === 1 && a.length > 2) return { ...base, t: 'er', en: Tx('Toca la palabra incorrecta'), pal: a, mal: dif, bien: b[dif[0]] };
    return { ...base, t: 'op', sub: 'er', en: Tx('¿Qué frase está bien escrita?'), q: '', ol: l, ...mezcla(q[2], [q[1]]) };
  },
  cj(l, g) {
    const c = CONJ[l].filter(x => g ? x.g === g : true); if (!c.length) return null;
    const v = toma(c, 1)[0], f = toma(v.f, 1)[0];
    return { t: 'tx', sub: 'cj', l, g: v.g, en: Tx`Conjuga el verbo «${v.v}»`, q: v.t, ql: UI, nota: f[0], rl: l, sol: f[1] };
  },
  au(l, k) {
    const w = palabra(k), fr = w.e && Math.random() < .4;
    if (!conVoz(l)) return G.fo(l, k);
    if (fr) { const r = toma(CLAVES.filter(x => x !== k && sg(palabra(x).e, l) !== sg(w.e, l) && Math.abs(uDe(x) - uDe(k)) < 3), 2).map(x => sg(palabra(x).e, l)); return { t: 'op', sub: 'au', l, k, en: Tx('Escucha y elige el significado'), aud: w.e[l], ol: LS(l), ...mezcla(sg(w.e, l), r) }; }
    return { t: 'op', sub: 'au', l, k, en: Tx('Escucha y elige lo que oyes'), aud: w[l][0], ol: l, ...mezcla(w[l][0], distr(l, k, 3, x => x[l][0])) };
  },
  fo(l, k) { const w = palabra(k); if (!w[l][2]) return G.tp(l, k, Math.random() < .5); const d = distr(l, k, 12, x => x[l][0]).filter(t => { const v = ENT.find(x => x[l] && x[l][0] === t); return v && v[l][2] !== w[l][2]; }).slice(0, 3); return { t: 'op', sub: 'fo', l, k, en: Tx('¿Qué palabra se pronuncia así?'), q: '[' + w[l][2] + ']', ql: 'fon', ol: l, ...mezcla(w[l][0], d), por: [Tx`«${w[l][0]}» se pronuncia [${w[l][2]}] y significa «${sg(w, l)}».`] }; },
  di(l, k, frase) { const w = palabra(k), s = frase && w.e ? w.e[l] : w[l][0]; frase = frase && !!w.e; if (!tieneAudio(l, s)) return G.fo(l, k); return { t: 'tx', sub: 'di', l, k, en: Tx('Escribe lo que oyes'), aud: s, rl: l, sol: [s], largo: frase || w.cat === 'f' ? 1 : 0, tr: frase ? sg(w.e, l) : sg(w, l) }; },
  pr(l, k) { const w = palabra(k); return { t: 'pr', l, k, en: Tx('Escribe una frase tuya con esta palabra'), q: w[l][0], ql: l, nota: sg(w, l), mod: w.e[l], modes: sg(w.e, l) }; },
  le(l, x, j) { const p = LV.l[x - 1].p[j]; return { t: 'op', sub: 'le', l, x, en: Tx('Lee el texto y responde'), txt: x, q: p[0], ql: UI, ol: UI, ...mezcla(p[1], p.slice(2)), id: `le${x}.${j}` }; }
};
const ks = (u, a = 0, b = 16) => Array.from({ length: b - a }, (_, i) => u + '.' + (a + i));
const ok1 = a => a.filter(Boolean);
/* las palabras flojas salen antes */
const flojas = (l, us, n) => baraja(us.flatMap(u => ks(u))).sort((a, b) => { const f = k => { const p = C(l).pal[k]; return p ? p.e - p.ko * .1 : 2.4; }; return f(a) - f(b); }).slice(0, n);
function intenta(f, lista, n) { const r = []; for (const k of lista) { const e = f(k); if (e) r.push(e); if (r.length === n) break; } return r; }

function leccion(l, u, k) {
  let q = [];
  if (k < 3) {
    const w = ks(u, (k - 1) * 8, k * 8), a = w.slice(0, 4), b = w.slice(4), m = baraja(w), basico = unidad(u).nivel === 'A1';
    q.push(...a.map(x => ({ t: 'ta', l, k: x })), G.op(l, a[0], true), G.au(l, a[1]), G.op(l, a[2], false), G.re(l, a), G.tp(l, a[3], false));
    q.push(...b.map(x => ({ t: 'ta', l, k: x })), G.op(l, b[0], false), G.au(l, b[1]), G.re(l, b), G.tp(l, b[2]));
    q.push(...intenta(x => G.or(l, x), m, basico ? 2 : 1), ...intenta(x => G.co(l, x), baraja(w), 2), ...intenta(x => G.vo(l, x), baraja(w), 1), G.di(l, m[1], !basico), G.tf(l, m[2], false), G.tp(l, m[3]), basico ? G.tp(l, m[4]) : G.tf(l, m[4], true));
    const rep = porRepasar(l).filter(x => !w.includes(x)).slice(0, 2); q.push(...rep.map(x => G.tp(l, x)));
  } else {
    q.push({ t: 'te', l, g: u }, ...[0, 1, 2, 3].map(j => G.gr(l, u, j)), G.er(l, u, 4), G.er(l, u, 5), G.cj(l, u) || G.cj(l), G.cj(l, u) || G.cj(l));
    q.push({ t: 'dg', l, u }, ...ok1(toma(unidad(u).d, 5).map(d => G.or(l, null, d))).slice(0, 2), G.au(l, toma(ks(u), 1)[0]), G.tf(l, toma(ks(u), 1)[0], true), G.pr(l, toma(ks(u).filter(x => palabra(x).cat !== 'i'), 1)[0]));
  }
  return { id: `l${u}.${k}`, tipo: 'leccion', l, u, k, titulo: `${unidad(u).t}: ${NOMLEC[k].toLowerCase()}`, q: ok1(q) };
}
function prueba(l, u) {
  const w = flojas(l, [u], 16), g = baraja([0, 1, 2, 3]);
  const q = [G.op(l, w[0]), G.tp(l, w[1]), G.tp(l, w[2]), G.tp(l, w[3], false), G.tf(l, w[4], false), G.tf(l, w[5], true), ...intenta(x => G.co(l, x), w.slice(6), 2), ...intenta(x => G.or(l, x), baraja(w), 1), ...g.slice(0, 3).map(j => G.gr(l, u, j)), G.er(l, u, 4 + Math.floor(Math.random() * 2)), G.cj(l, u) || G.cj(l), G.au(l, w[7])];
  return { id: 'p' + u, tipo: 'prueba', l, u, titulo: Tx`Prueba: ${unidad(u).t}`, q: baraja(ok1(q)) };
}
function examen(l, n) {
  const us = U.filter(u => u.nivel === n).map(u => u.n), w = baraja(us.flatMap(u => ks(u))), P = (p, a) => a.map(e => ({ ...e, parte: p }));
  const v = [...w.slice(0, 3).map(k => G.tp(l, k)), ...w.slice(3, 5).map(k => G.tp(l, k, false)), ...w.slice(5, 8).map(k => G.op(l, k)), ...intenta(k => G.vo(l, k), w.slice(8), 2)];
  const gj = baraja(us.flatMap(g => [0, 1, 2, 3].map(j => [g, j]))).slice(0, 6).map(([g, j]) => G.gr(l, g, j)), ge = baraja(us.flatMap(g => [4, 5].map(j => [g, j]))).slice(0, 2).map(([g, j]) => G.er(l, g, j));
  const cg = CONJ[l].filter(c => us.includes(c.g)), gc = [0, 1].map(() => cg.length ? G.cj(l, toma(cg, 1)[0].g) : G.cj(l));
  const le = toma(LV.l.filter(x => x.nivel === n), 2).flatMap(x => x.p.map((_, j) => G.le(l, x.n, j)));
  const o = baraja(w).slice(0, 6), au = conVoz(l) ? [...o.slice(0, 3).map(k => G.au(l, k)), ...o.slice(3).map((k, i) => G.di(l, k, i > 0 && n !== 'A1'))] : o.map(k => G.fo(l, k));
  return { id: 'e' + n, tipo: 'examen', l, n, titulo: Tx`Examen ${n}`, q: [...P('voc', v), ...P('gra', [...gj, ...ge, ...gc]), ...P('lec', le), ...P('aud', au)] };
}
const PARTE = l => ({ voc: Tx('Vocabulario'), gra: Tx('Gramática'), lec: Tx('Comprensión lectora'), aud: conVoz(l) ? Tx('Comprensión auditiva') : Tx('Pronunciación y ortografía') });
function repaso(l, lista) {
  const q = lista.map((k, i) => { if (palabra(k).m) return repasoC(l, k); const p = C(l).pal[k], n = p ? p.n : 0; if (n === 0) return G.op(l, k); if (n < 3) return i % 3 === 0 ? G.au(l, k) : G.tp(l, k, i % 2 === 0); return i % 3 === 0 ? (G.co(l, k) || G.tp(l, k)) : i % 3 === 1 ? G.tf(l, k, true) : G.tp(l, k); });
  return { id: 'r', tipo: 'repaso', l, titulo: Tx('Repaso de palabras'), q };
}
function practicaGram(l, g, fin) {
  let q = [0, 1, 2, 3].map(j => G.gr(l, g, j)); q.push(G.er(l, g, 4), G.er(l, g, 5));
  if (fin) { for (let i = 0; i < 4; i++) q.push(G.cj(l, g)); q.push(...intenta(k => G.or(l, k), toma(ks(g), 16), 2), ...intenta(k => G.co(l, k), toma(ks(g), 16), 2)); }
  return { id: (fin ? 'gf' : 'gp') + g, tipo: fin ? 'gramfin' : 'gram', l, g, titulo: tema(l, g).t, q: baraja(ok1(q)) };
}
/* básicos: ocho palabras o frases cada vez, primero las que aún no se han visto */
function basico(l, id) {
  const c = clavesPack(l, id), nue = c.filter(k => !C(l).pal[k]), w = (nue.length ? nue : [...c].sort((a, b) => C(l).pal[a].e - C(l).pal[b].e)).slice(0, 8), q = [], fr = PACK[id].f;
  for (let i = 0; i < w.length; i += 4) { const a = w.slice(i, i + 4); if (nue.length) q.push(...a.map(k => ({ t: 'ta', l, k }))); a.forEach((k, j) => q.push(j % 2 ? G.au(l, k) : G.op(l, k))); if (!fr && a.length > 2) q.push(G.re(l, a)); }
  q.push(...baraja(w).map((k, i) => fr && i % 2 ? G.or(l, k) || G.tp(l, k) : G.tp(l, k, i % 3 !== 2)));
  return { id: 'b' + id, tipo: 'basico', l, bid: id, titulo: PACK[id].t, q: ok1(q) };
}
const ejOido = (l, ks) => ({ id: 'o', tipo: 'oido', l, titulo: conVoz(l) ? Tx('Entrena el oído') : Tx('Sonido y escritura'), q: toma(ks, 12).map((k, i) => conVoz(l) ? (i % 3 === 0 ? G.au(l, k) : G.di(l, k, i % 3 === 2)) : G.fo(l, k)) });
const ejEscribe = (l, ks) => ({ id: 'w', tipo: 'escribe', l, titulo: Tx('Escritura'), q: toma(ks, 12).map((k, i) => i % 3 === 0 ? G.tp(l, k) : i % 3 === 1 ? G.tf(l, k, true) : G.co(l, k) || G.tp(l, k)) });
const sonidos = l => ({ id: 's', tipo: 'oido', l, titulo: Tx('Sonidos y letras'), q: baraja(LV.p[l].flatMap(r => r[3].map(e => e[0]))).map(t => CLAVES.concat(Object.keys(BAS)).find(k => palabra(k)[l] && palabra(k)[l][0] === t)).filter(Boolean).slice(0, 12).map(k => G.fo(l, k)) });
/* prueba de nivel: seis preguntas por nivel; se para donde empieza a costar */
function tandaNivel(l, n) { const us = U.filter(u => u.nivel === n).map(u => u.n), w = baraja(us.flatMap(u => ks(u))); return [G.op(l, w[0], true), G.gr(l, us[0], 0), G.tp(l, w[1]), G.gr(l, toma(us.slice(1), 1)[0], 1), G.tf(l, w[2], false), G.er(l, us[3], 4)].map(e => ({ ...e, tn: n })); }
const pruebaNivel = l => ({ id: 'n', tipo: 'nivel', l, titulo: Tx('Prueba de nivel'), q: tandaNivel(l, 'A1') });
const lectura = (l, x) => ({ id: 'x' + x, tipo: 'lectura', l, x, titulo: LV.l[x - 1].t, q: [{ t: 'lx', l, x }, ...LV.l[x - 1].p.map((_, j) => G.le(l, x, j)), ...ok1(toma(LV.l[x - 1].s, 5).map(s => G.or(l, null, s))).slice(0, 1)] });
const verbos = l => ({ id: 'v', tipo: 'verbos', l, titulo: Tx('Práctica de verbos'), q: Array.from({ length: 10 }, () => G.cj(l)) });
const errores = l => ({ id: 'f', tipo: 'errores', l, titulo: Tx('Repaso de tus errores'), q: baraja(fallos(l)).slice(0, 15).map(e => { const x = { ...e }; delete x.parte; delete x.rep; return x; }) });

/* ---------- sesión ---------- */
window.SES = null;
let resp = null, fase = 'pregunta', juicio = null;
function empieza(s) {
  if (!s.q.length) { aviso(Tx('No hay ejercicios para esta sesión todavía.')); return; }
  s.i = 0; s.ok = 0; s.ko = 0; s.res = []; s.xp = 0; s.t0 = Date.now(); s.total = s.q.filter(evalua).length;
  SES = s; S.ses = s; C(s.l).ult = s.id; guardar(); abreSesion();
}
const evalua = e => !['ta', 'te', 'dg', 'lx', 'pr'].includes(e.t);
function abreSesion() { document.body.classList.add('en-sesion'); $('#sesion').hidden = false; $('#app').inert = true; $('#sesion').style.setProperty('--agua', `var(--${SES.l})`); $('#sesion').style.setProperty('--agua-t', `var(--${SES.l}-t)`); muestra(); }
function cierraSesion() { seca(); if (audioEl) audioEl.pause(); window.SES = null; S.ses = null; guardar(); document.body.classList.remove('en-sesion'); $('#sesion').hidden = true; $('#sesion').innerHTML = ''; $('#app').inert = false; pinta(); }
const lang = l => l === 'fon' ? 'class="fon"' : `lang="${l === 'va' ? 'ca' : l === 'arn' ? 'oc' : l === 'arg' ? 'an' : l === 'cas' ? 'es' : l}"`;
function teclas(l) { const t = l !== 'es' ? LG[l].letras : 'áéíóúñü'; return `<div class="teclas" aria-label="${Tx`Letras especiales`}">${[...t].map(c => `<button type="button" data-a="letra" data-t="${c === '·' ? 'l·l' : c}" tabindex="-1">${c === '·' ? 'l·l' : c}</button>`).join('')}</div>`; }
const campo = e => e.largo ? `<textarea id="resp" rows="2" ${lang(e.rl)} autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${Tx`Tu respuesta`}" placeholder="${Tx`Escribe tu respuesta`}"></textarea>` : `<input id="resp" type="text" ${lang(e.rl)} autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${Tx`Tu respuesta`}" placeholder="${Tx`Escribe tu respuesta`}">`;
const preg = e => e.q ? `<div class="preg">${btAudio(e.ql, e.q)}<p ${lang(e.ql)}>${esc(e.q)}</p></div>${e.nota ? `<p class="nota">${esc(e.nota)}</p>` : ''}` : e.nota ? `<p class="nota">${esc(e.nota)}</p>` : '';
const altavoz = e => e.aud ? `<div class="altavoces"><button class="bt-aud" data-a="son" data-l="${e.l}" data-t="${esc(e.aud)}" aria-label="${Tx`Escuchar`}">${ic('volume-2')}</button><button class="bt-aud lento" data-a="son" data-lento="1" data-l="${e.l}" data-t="${esc(e.aud)}" aria-label="${Tx`Escuchar despacio`}">${ic('turtle')}</button></div>` : '';
const textoLec = (l, x, tr) => `<div class="texto" ${lang(l)}><h3>${esc(LV.l[x - 1].t)}</h3>${LV.l[x - 1].s.map((s, i) => `<p data-s="${i}">${tr ? btAudio(l, s[l]) : ''}<span>${tr ? s[l].split(' ').map(p => `<span class="tk" data-a="toca" data-s="${i}">${esc(p)}</span>`).join(' ') : esc(s[l])}${tr ? `<small ${lang(LS(l))} class="trad" hidden>${esc(sg(s, l))}</small>` : ''}</span></p>`).join('')}</div>`;
const PINTAE = {
  ta(e) { if (palabra(e.k).m) return cartaC(e.l, e.k); const w = palabra(e.k), t = w[e.l]; if (!w.e) return `<div class="tarjeta basica"><span class="cat">${esc(PACK[w.pack].t)}</span><div class="grande ${w.cat === 'f' ? 'larga' : ''}">${btAudio(e.l, t[0])}<h2 ${lang(e.l)}>${esc(t[0])}</h2></div>${t[2] ? `<p class="fon">[${esc(t[2])}]</p>` : ''}<p class="sig" ${lang(LS(e.l))}>${esc(sg(w, e.l))}</p>${compara(e.l, w)}</div>`; return `<div class="tarjeta"><span class="cat">${CAT[w.cat]}${t[1] ? (t[1] === 'm' ? Tx(' masculino') : t[1] === 'f' ? Tx(' femenino') : '') : ''}</span><div class="grande">${btAudio(e.l, t[0])}<h2 ${lang(e.l)}>${esc(t[0])}</h2></div><p class="fon">[${esc(t[2])}]</p><p class="sig" ${lang(LS(e.l))}>${esc(sg(w, e.l))}</p><div class="ejem">${btAudio(e.l, w.e[e.l])}<div><p ${lang(e.l)}>${esc(w.e[e.l])}</p><p class="tr" ${lang(LS(e.l))}>${esc(sg(w.e, e.l))}</p></div></div>${compara(e.l, w)}</div>`; },
  te(e) { return `<div class="teoria">${teoria(e.l, e.g, true)}</div>`; },
  dg(e) { return dialogo(e.l, e.u); },
  lx(e) { return `<p class="tr">${Tx`Toca cualquier palabra para ver qué significa.`}</p><div class="s-acc iz">${conVoz(e.l) ? `<button class="bt sec" data-a="oirtodo" data-v="${e.x}">${ic('play')}<span>${Tx`Escuchar todo`}</span></button>` : ''}<button class="bt sec" data-a="tradu">${ic('languages')}<span>${Tx`Mostrar traducción`}</span></button></div>` + textoLec(e.l, e.x, true) + '<div id="glosa" class="glosa" role="status" hidden></div>'; },
  op(e) {
    const f = e.a !== undefined ? `<p class="frase" ${lang(e.l)}>${esc(e.a)}<span class="hueco" id="hueco">&nbsp;</span>${esc(e.z)}</p><p class="tr">${esc(e.tr)}</p>` : e.fr ? `<p class="frase" ${lang(e.l)}>${esc(e.fr[0])}<mark>${esc(e.fr[1])}</mark>${esc(e.fr[2])}</p>` : '';
    return `${e.txt ? textoLec(e.l, e.txt) : ''}${altavoz(e)}${preg(e)}${f}<div class="ops ${e.ops.some(o => o.length > 22) ? 'largas' : ''}" role="radiogroup" aria-label="${Tx`Opciones`}">${e.ops.map((o, i) => `<button role="radio" aria-checked="false" class="op" data-a="op" data-i="${i}" ${lang(e.ol)}><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`;
  },
  tx(e) { return `${altavoz(e)}${preg(e)}${campo(e)}${teclas(e.rl)}`; },
  co(e) { return `<p class="frase" ${lang(e.l)}>${esc(e.a)}<input id="resp" class="mini" type="text" style="width:${Math.max(5, e.sol[0].length + 3)}ch" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${Tx`Palabra que falta`}">${esc(e.z)}</p><p class="tr">${esc(e.tr)}</p>${teclas(e.rl)}`; },
  or(e) { return `${preg(e)}<div class="linea" id="linea" aria-label="${Tx`Tu frase`}" ${lang(e.l)}></div><div class="fichas" id="fichas" ${lang(e.l)}>${e.fichas.map((f, i) => `<button class="ficha" data-a="ficha" data-i="${i}">${esc(f)}</button>`).join('')}</div>`; },
  re(e) { return `<div class="rel"><div ${lang(e.l)}>${e.i.map((x, i) => `<button class="op" data-a="rel" data-c="0" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><div>${e.d.map(x => `<button class="op" data-a="rel" data-c="1" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`; },
  er(e) { return `<div class="fichas error" ${lang(e.l)}>${e.pal.map((f, i) => `<button class="ficha" data-a="err" data-i="${i}">${esc(f)}</button>`).join('')}</div>`; },
  pr(e) { return `${preg(e)}<textarea id="resp" rows="3" ${lang(e.l)} autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${Tx`Tu frase`}" placeholder="${Tx`Escribe tu frase`}"></textarea>${teclas(e.l)}`; }
};
function compara(l, w) { return `<dl class="cinco">${filasL(x => w[x]?.[0], l).map(([x, n]) => `<div><dt>${n}</dt><dd ${lang(x)}>${esc(w[x][0])}</dd></div>`).join('')}</dl>`; }
function muestra() {
  const s = SES, e = s.q[s.i]; resp = null; juicio = null; fase = 'pregunta';
  const n = s.q.length, pas = !evalua(e) && e.t !== 'pr';
  $('#sesion').innerHTML = `<header class="s-cab"><button class="bt-ic" data-a="sal" aria-label="${Tx`Salir de la sesión`}">${ic('x')}</button><div class="barra" role="progressbar" aria-label="${Tx`Avance`}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${s.i}"><i style="width:${s.i / n * 100}%"></i></div>${s.comb > 2 ? `<span class="comb">${ic('flame')}${s.comb}<span class="solo-l"> ${Tx`seguidas`}</span></span>` : ''}${btTema('s-tema')}<span class="s-num">${s.tipo === 'nivel' ? Tx('Nivel ') + e.tn : Tx`${s.i + 1} de ${n}`}</span></header>
  <main class="s-cu" id="scu" tabindex="-1"><div class="ej ej-${e.t}">${e.parte ? `<p class="parte">${PARTE(s.l)[e.parte]}</p>` : ''}${e.t === 'te' ? '' : e.t === 'dg' || e.t === 'lx' ? `<h1 class="enun">${e.t === 'dg' ? Tx('Lee y escucha el diálogo') : Tx('Lee el texto con calma')}</h1>` : compi(e.t === 'ta' ? Tx('Palabra nueva') : e.en)}${PINTAE[e.t](e)}</div></main>
  <footer class="s-pie" id="spie"><div class="s-acc">${pas ? '' : `<div class="s-acc iz"><button class="bt sec" data-a="salta">${s.tipo === 'examen' ? Tx('Dejar en blanco') : Tx('No lo sé')}</button>${S.pistas && !['examen', 'prueba', 'gramfin', 'nivel'].includes(s.tipo) && ['tx', 'co', 'or'].includes(e.t) ? `<button class="bt sec" data-a="pista" aria-label="${Tx`Pista`}">${ic('lightbulb')}<span class="solo-m">${Tx`Pista`}</span></button>` : ''}</div>`}<button class="bt pri" id="bcomp" data-a="comp" ${pas ? '' : 'disabled'} ${e.t === 're' ? 'hidden' : ''}>${pas ? Tx('Continuar') : e.t === 'pr' ? Tx('Revisar') : s.tipo === 'examen' || s.tipo === 'nivel' ? Tx('Responder') : Tx('Comprobar')}</button></div></footer>`;
  const c = $('#resp'); if (c) { c.addEventListener('input', () => $('#bcomp').disabled = !c.value.trim()); if (matchMedia('(hover:hover) and (min-height:600px)').matches) c.focus(); } else $('#scu').focus({ preventScroll: true });
  if (e.aud) suena(e.l, e.aud, false, $('.bt-aud')); else if (e.t === 'ta' && S.auto) suena(e.l, palabra(e.k)[e.l][0], false, $('.bt-son'));
}
function lee() { const e = SES.q[SES.i]; if (e.t === 'tx' || e.t === 'co' || e.t === 'pr') return $('#resp').value; if (e.t === 'or') return resp ? resp.map(i => e.fichas[i]).join(' ') : ''; return resp; }
function juzga(e, r) {
  if (e.t === 'op') { const ok = r === e.ok; let por = e.por || []; if (!ok && !e.por && e.sub !== 'le') { const o = e.ops[r], w = ENT.find(w => w[e.l] && (e.ol !== e.l ? enL(w, e.ol) : w[e.l][0]) === o), b = palabra(e.k); por = []; if (w && r != null) por.push(e.ol !== e.l ? Tx`«${o}» se dice «${w[e.l][0]}».` : Tx`«${o}» significa «${sg(w, e.l)}».`); if (b.e && e.ol !== e.l && e.ops[e.ok] === enL(b.e, e.ol)) por.push(Tx`Has oído: «${b.e[e.l]}».`); else por.push(Tx`«${b[e.l][0]}» significa «${sg(b, e.l)}».`); } if (e.sub === 'le' && !ok) por = [Tx('Vuelve al texto y busca la frase que lo dice.')]; return { ok, sol: e.ent || e.ops[e.ok], por: ok && !e.por ? [] : por }; }
  if (e.t === 'er') { const ok = e.mal.includes(r); return { ok, sol: e.ent, por: [...(ok ? [] : [r == null ? Tx`La palabra incorrecta es «${e.pal[e.mal[0]]}».` : Tx`«${e.pal[r]}» está bien. La incorrecta es «${e.pal[e.mal[0]]}».`]), ...e.por] }; }
  if (e.t === 're') return { ok: r === 0 || r === 1, sol: '', por: r > 1 ? [Tx`Has probado ${r} parejas equivocadas. Estas palabras volverán a salir.`] : [] };
  const c = corrige(r || '', e.sol, e.rl || e.l, !!e.rl && e.rl !== e.l), sol = e.t === 'co' ? e.ent : e.sol[0];
  if (c.ok && c.casi && S.estricto && (e.rl || e.l) === e.l) return { ok: false, sol, por: [...explica(r, c.sol, e.rl || e.l), Tx('Tienes activadas las tildes estrictas.')], tr: '' };
  if (c.ok) return { ok: true, casi: c.casi, sol: e.t === 'co' ? e.ent : c.sol, por: c.casi ? explica(r, c.sol, e.rl || e.l) : [], tr: e.sub === 'di' ? e.tr : '' };
  if (e.alt && e.alt.length && corrige(r || '', e.alt, par(e.l)).ok) return { ok: true, casi: true, sol, por: [Tx`Tu respuesta es la forma ${e.l === 'ca' ? Tx('valenciana') : Tx('del catalán central')}, que también es correcta. En este curso se enseña «${sol}».`] };
  let por = r && r.trim() ? explica(r, e.sol[0], e.rl || e.l) : [Tx('La has dejado sin responder.')];
  if (e.sub === 'cj') { const f = buscaConj(e.l, norma(r || '')).find(x => x.v === e.en.match(/«(.+)»/)[1]); if (f) por = [Tx`«${norma(r)}» es ${f.t}, ${f.p}. Se pedía ${e.q}, ${e.nota}.`]; }
  return { ok: false, sol, por, tr: e.sub === 'di' ? e.tr : '' };
}
function juzgaLibre(e, r) {
  const p = piezas(r), b = plano(norma(e.q)).slice(0, 4), por = [], usa = p.some(x => plano(limpia(x)).startsWith(b)) || norma(r).includes(norma(e.q)), raras = p.filter(x => !conoce(e.l, x) && !PROPIOS.has(x[0].toUpperCase() + x.slice(1)));
  if (!usa) por.push(Tx`No encuentro «${e.q}» ni una forma suya en tu frase.`); if (p.length < 3) por.push(Tx('Intenta una frase de tres palabras o más.'));
  raras.slice(0, 3).forEach(x => { const o = deOtra(e.l, x), q = o && equiv(e.l, x, o[0]); por.push(o ? Tx`«${x}» parece ${LG[o[0]].en}.${q ? Tx` En ${LG[e.l].en} se dice «${q}».` : ''}` : Tx`«${limpia(x)}» no está en el curso, así que no puedo confirmar que esté bien.`); });
  return { libre: true, ok: usa && p.length > 2 && !raras.length, por: por.length ? por : [Tx('Has usado la palabra y conozco todas las demás. No puedo comprobar toda la gramática: compárala con el modelo.')], sol: e.mod, tr: e.modes };
}
function comprueba(saltar) {
  const s = SES, e = s.q[s.i]; if (!s || fase !== 'pregunta') return;
  if (!evalua(e) && e.t !== 'pr') { if (e.t === 'dg' || e.t === 'lx') C(s.l).dial['v' + (e.u || e.x)] = 1; avanza(); return; }
  if (e.t === 'pr' && saltar) { avanza(); return; }
  const r = saltar ? null : lee();
  if (e.t === 'pr') { juicio = juzgaLibre(e, r); fase = 'visto'; if (juicio.ok) { s.xp += 5; } panel(e, juicio); return; }
  juicio = juzga(e, r); const j = juicio, d = dia();
  if (s.tipo === 'nivel') { s.res.push({ n: e.tn, ok: j.ok }); s.ok += j.ok; siguienteNivel(s); avanza(); return; }
  s.comb = j.ok ? (s.comb || 0) + 1 : 0; s.mejor = Math.max(s.mejor || 0, s.comb);
  { const h = C(s.l).hab, x = HAB(e); h[x] = h[x] || [0, 0]; h[x][1]++; if (j.ok) h[x][0]++; }
  if (!e.rep) { d.ej++; s.ko += !j.ok; s.ok += j.ok; if (j.ok) { d.ok++; s.xp += e.pi ? 3 : 5; } s.res.push({ p: e.parte, ok: j.ok, casi: j.casi, r: typeof r === 'number' && e.ops ? e.ops[r] : typeof r === 'number' && e.pal ? e.pal[r] : typeof r === 'string' ? r : '', e: s.tipo === 'examen' ? e : null }); }
  if (e.t === 're') e.p.forEach(x => repasa(s.l, x[2], (s.malRel || []).indexOf(x[0]) < 0)); else if (e.k && !e.rep) repasa(s.l, e.k, j.ok, !j.ok ? 1 : j.casi || e.pi ? 2 : 3);
  { const V = s.vis = s.vis || {}; (e.t === 're' ? e.p.map(x => [x[2], (s.malRel || []).indexOf(x[0]) < 0]) : e.k ? [[e.k, j.ok]] : []).forEach(([k, o]) => { V[k] = V[k] !== 0 && o ? 1 : 0; }); }
  s.malRel = null;
  if (e.t !== 're') guardaError(s.l, e, j.ok);
  if (e.sub === 'au' || e.sub === 'di') sem().aud++;
  if (!j.ok && !e.rep && s.tipo !== 'examen' && s.tipo !== 'prueba' && s.tipo !== 'gramfin') s.q.push({ ...e, rep: 1 });
  S.ses = s; guardar();
  if (s.tipo === 'examen') { avanza(); return; }
  fase = 'visto'; pip(j.ok, s.comb); panel(e, j); reacciona(j.ok, s.comb);
  if (S.sigue && j.ok && !j.casi && !j.por.length && e.t !== 'er' && !['gr', 'di'].includes(e.sub)) setTimeout(() => { if (window.SES === s && s.q[s.i] === e && fase === 'visto' && !$('#modal').open) avanza(); }, 1100);
}
/* destreza que entrena cada ejercicio, para las estadísticas */
const HAB = e => e.sub === 'le' ? 'lec' : ['au', 'di'].includes(e.sub) ? 'aud' : e.sub === 'tf' || e.t === 'or' ? 'fra' : ['gr', 'er', 'cj', 'vo'].includes(e.sub) || e.t === 'er' ? 'gra' : 'voc';
const NHAB = { voc: Tx('Vocabulario'), gra: Tx('Gramática'), fra: Tx('Frases'), aud: Tx('Oído'), lec: Tx('Lectura') };
function siguienteNivel(s) { const n = s.q[s.i].tn; if (s.i < s.q.length - 1) return; const b = s.res.filter(r => r.n === n && r.ok).length, i = NIV.indexOf(n); s.hasta = b >= 5 ? i + 1 : i; if (b >= 5 && i < NIV.length - 1) s.q.push(...tandaNivel(s.l, NIV[i + 1])); }
const idE = e => e.id || (e.t + (e.sub || '') + (e.k || '') + (e.q || '') + (e.nota || ''));
function guardaError(l, e, ok) { const c = C(l), i = c.err.findIndex(x => idE(x) === idE(e)); if (ok) { if (i >= 0 && SES.tipo === 'errores') c.err.splice(i, 1); } else if (i < 0) { const x = { ...e }; delete x.rep; delete x.parte; c.err.push(x); if (c.err.length > 40) c.err.shift(); } }
function panel(e, j) {
  $$('#scu button:not([data-a=son]):not([data-a=tradu]),#scu input,#scu textarea').forEach(b => b.disabled = true);
  if (e.t === 'op') $$('.op').forEach((b, i) => { if (i === e.ok) b.classList.add('bien'); else if (i === resp) b.classList.add('mal'); });
  if (e.t === 'er') $$('.ficha').forEach((b, i) => { if (e.mal.includes(i)) b.classList.add('mal'); });
  if ($('#hueco')) { $('#hueco').textContent = e.ops[e.ok]; $('#hueco').classList.add('lleno'); }
  const tit = j.libre ? (j.ok ? Tx('Buena frase') : Tx('Revísala')) : j.ok ? (j.casi ? Tx('Casi perfecto') : Tx('Correcto')) : Tx('No es correcto'), bravo = j.ok && !j.casi && !j.libre && SES.comb > 2 ? BRAVO[SES.l] : '', g = e.g || (e.k && !e.libre ? uDe(e.k) : 0);
  const pr = $('#spie'); pr.className = 's-pie ' + (j.libre ? 'info' : j.ok ? (j.casi ? 'casi' : 'ok') : 'ko');
  const verSol = j.sol && (!j.ok || j.casi || j.libre || e.t === 'er' || e.sub === 'gr' || e.sub === 'di');
  pr.innerHTML = `<div class="res" role="status"><h2>${ic(j.ok ? 'check' : j.libre ? 'info' : 'x')}${tit}${bravo ? `<span class="bravo" ${lang(SES.l)}>${bravo}</span>` : ''}</h2>${verSol ? `<div class="sol">${btAudio(e.ent || j.libre ? e.l : e.ol || e.rl || e.l, j.sol)}<div><span>${j.libre ? Tx('Modelo') : Tx('Solución')}</span><p ${lang(e.ent || j.libre ? e.l : e.ol || e.rl || e.l)}>${esc(j.sol)}</p>${j.tr ? `<p class="tr">${esc(j.tr)}</p>` : ''}</div></div>` : ''}${j.por.length ? `<ul>${j.por.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div><div class="s-acc">${!j.ok && !j.libre && (e.g || e.sub === 'tf' || e.t === 'or' || e.t === 'co') && g ? `<button class="bt sec" data-a="regla" data-g="${g}">${Tx`Ver la regla`}</button>` : ''}${!j.ok && !j.libre && (e.sub === 'tf' || e.t === 'or') && SES.tipo !== 'prueba' ? `<button class="bt sec" data-a="valida">${Tx`La mía también vale`}</button>` : ''}<button class="bt pri" data-a="sigue" id="bsig">${Tx`Continuar`}</button></div>`;
  $('#bsig').focus({ preventScroll: true });
}
function valida() { /* la persona cree que su traducción también es buena: no cuenta como fallo */
  const s = SES, e = s.q[s.i]; if (!e.rep) { s.ko--; s.res.pop(); s.total--; const d = dia(); d.ej--; if (e.k && C(s.l).pal[e.k]) C(s.l).pal[e.k].ko--; const n = s.q.length - 1; if (n > s.i && s.q[n].rep && idE(s.q[n]) === idE(e)) s.q.pop(); }
  const i = C(s.l).err.findIndex(x => idE(x) === idE(e)); if (i >= 0) C(s.l).err.splice(i, 1); aviso(Tx('Anotado: esta respuesta no cuenta como fallo.')); avanza();
}
function avanza() { const s = SES; s.i++; if (s.i >= s.q.length) { acaba(); return; } S.ses = s; guardar(); muestra(); }
function acaba() {
  if (SES.tipo === 'nivel') { finNivel(); return; }
  const s = SES, c = C(s.l), pct = s.res.length ? Math.round(s.ok / s.res.length * 100) : 100, se = sem(); let msg = '', bien = true, extra = '';
  if (s.res.length >= 6 && s.ko === 0) se.per++;
  if (s.tipo === 'leccion') { c.lec[s.u + '.' + s.k] = Math.max(c.lec[s.u + '.' + s.k] || 0, pct, 1); s.xp += 20; se.lec++; msg = Tx('Lección terminada'); }
  else if (s.tipo === 'prueba') { bien = pct >= 80; c.pr[s.u] = Math.max(c.pr[s.u] || 0, pct); s.xp += bien ? 40 : 5; msg = bien ? Tx('Unidad superada') : Tx('Aún no: hace falta un 80 %'); }
  else if (s.tipo === 'gramfin') { bien = pct >= 80; c.gram[s.g] = Math.max(c.gram[s.g] || 0, pct); s.xp += bien ? 30 : 5; msg = bien ? Tx('Tema dominado') : Tx('Aún no: hace falta un 80 %'); }
  else if (s.tipo === 'lectura') { c.lect[s.x] = Math.max(c.lect[s.x] || 0, pct); s.xp += 15; se.dia++; msg = Tx('Lectura terminada'); }
  else if (s.tipo === 'examen') {
    const p = {}; s.res.forEach(r => { p[r.p] = p[r.p] || [0, 0]; p[r.p][1]++; p[r.p][0] += r.ok ? 1 : 0; });
    const q = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])); bien = pct >= 75 && Object.values(q).every(x => x >= 50);
    const a = c.ex[s.n]; if (!a || pct > a.pct || (bien && !a.ok)) c.ex[s.n] = { pct, partes: q, ok: bien || !!(a && a.ok), f: hoy() };
    s.xp += bien ? 100 : 10; if (bien && !(a && a.ok)) { S.cantos += 30; }
    msg = bien ? Tx`Nivel ${s.n} superado` : Tx('Todavía no'); extra = `<ul class="partes">${Object.entries(q).map(([k, v]) => `<li><span>${PARTE(s.l)[k]}</span><b class="${v < 50 ? 'baja' : ''}">${v} %</b><i><em style="width:${v}%"></em></i></li>`).join('')}</ul>${bien ? '' : `<p>${Tx`Para aprobar necesitas un 75 % en total y al menos un 50 % en cada parte.`}</p>`}<details><summary>${Tx`Revisar las respuestas falladas (${s.res.filter(r => !r.ok).length})`}</summary><ol class="revisa">${s.res.filter(r => !r.ok).map(r => { const j = juzga(r.e, r.e.t === 'op' ? r.e.ops.indexOf(r.r) : r.e.t === 'er' ? r.e.pal.indexOf(r.r) : r.r); return `<li><p>${esc(r.e.en)}${r.e.q ? `: ${esc(r.e.q)}` : ''}${r.e.nota ? ` (${esc(r.e.nota)})` : ''}</p><p class="tu">${r.r ? esc(r.r) : Tx('Sin respuesta')}</p><p class="bu">${esc(j.sol)}</p>${j.por.map(x => `<p class="tr">${esc(x)}</p>`).join('')}</li>`; }).join('') || `<li>${Tx`Ninguna`}</li>`}</ol></details>`;
  } else { s.xp += 10; msg = Tx('Sesión terminada'); }
  { const d = dia(); if (s.tipo === 'leccion' || s.tipo === 'prueba' || s.tipo === 'examen' || s.tipo === 'basico' || s.tipo === 'cultas') d.lec = 1; else if (s.tipo === 'repaso' || s.tipo === 'errores') d.rep = 1; else d.ext = 1; planHecho(); }
  const min = Math.max(1, Math.round((Date.now() - s.t0) / 6e4)); S.ses = null; logros = []; sumaXP(s.xp); const premios = logros; logros = null; guardar(); fase = 'fin'; fanfarria(bien);
  const cita = porRepasar(s.l).length;
  $('#sesion').innerHTML = `<main class="s-fin" tabindex="-1" id="scu">${escena(s.l, oscuro(), 'fondo-fin')}<div class="fin ${bien ? '' : 'no'}"><div class="fin-c">${gatoSuelto(bien ? 'feliz' : 'duda', bien ? 'g-salta' : '')}<div class="vaso" aria-hidden="true"><i style="height:${pct}%"></i><b>${pct} %</b></div></div><h1>${msg}</h1>${s.res.length ? `<p>${Tx`Has acertado ${s.ok} de ${s.res.length}.`}</p>` : ''}${trio([[s.xp, Tx('puntos')], [min, min === 1 ? Tx('minuto') : Tx('minutos')], s.mejor > 1 ? [s.mejor, Tx('seguidas')] : [racha(), racha() === 1 ? Tx('día de racha') : Tx('días de racha')]])}${premios.length ? `<ul class="premios">${premios.map(x => `<li>${ic('award')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}${extra}${s.tipo === 'examen' ? '' : vistasHoy(s)}${cita ? `<p class="tr">${Tx`Tienes ${pl(cita, 'palabra')} para repasar.`}</p>` : ''}<div class="s-acc">${!bien ? `<button class="bt sec" data-a="otravez">${Tx`Intentarlo otra vez`}</button>` : ''}<button class="bt pri" data-a="cierra" id="bfin">${Tx`Continuar`}</button></div></div></main>`;
  $('#bfin').focus({ preventScroll: true }); celebra(bien);
}
function otraVez() { const s = SES, f = { leccion: () => leccion(s.l, s.u, s.k), prueba: () => prueba(s.l, s.u), examen: () => examen(s.l, s.n), gramfin: () => practicaGram(s.l, s.g, true) }[s.tipo]; empieza(f()); }
