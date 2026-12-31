'use strict';
/* Palabras cultas: la palabra cuidada junto a la corriente, con su origen y su registro. Los datos salen de contenido/cultas.txt */
const REGC = { f: Tx('Formal'), l: Tx('Literaria') }, TIPOC = { a: Tx('Adjetivo'), n: Tx('Nombre'), v: Tx('Verbo') };
const origenC = o => { const [k, x] = [o.slice(0, 2), o.slice(3)]; return k === 'la' ? Tx`Viene del latín «${x}»` : k === 'gr' ? Tx`Viene del griego «${x}»` : Tx`Viene del francés «${x}»`; };
const ksCultas = (l, t) => clavesPack(l, 'cu').filter(k => !t || BAS[k].tema === t);
/* frase partida por la palabra: antes, [culta, corriente], después */
const parteC = s => { const [, a, x, y, z] = s.match(/^(.*)\[([^/]+)\/([^\]]+)\](.*)$/); return { a, z, culta: x, comun: y }; };
const fraseC = (l, k) => parteC(BAS[k].s[l]);
/* la traducción solo se enseña cuando la web está en otra lengua */
const tradC = (l, w) => { const u = UI === 'es' ? 'cas' : UI; return cu(u) === cu(l) || !w.s[u] ? '' : w.e[u]; };
const uiC = l => cu(UI === 'es' ? 'cas' : UI) === cu(l);
const otrasC = (l, k, n, f) => { /* otras cultas, primero las del mismo tipo, que no digan lo mismo */
  const w = BAS[k], c = plano(fraseC(l, k).comun.toLowerCase()), v = baraja(ksCultas(l)).sort((a, b) => (BAS[b].t === w.t) - (BAS[a].t === w.t)).filter(x => x !== k && plano(fraseC(l, x).comun.toLowerCase()) !== c), r = [];
  for (const x of v) { const t = f(x); if (t !== f(k) && !r.includes(t)) r.push(t); if (r.length === n) break; } return r;
};
const porC = (l, k) => [`«${BAS[k][l][0]}»: ${enL(BAS[k], UI)}`, `${origenC(BAS[k].o)}.`];
const GC = {
  /* cambiar la corriente por la culta */
  cs(l, k) { const p = fraseC(l, k); return { t: 'op', sub: 'cs', l, k, en: Tx('Cambia la palabra marcada por una culta'), fr: [p.a, p.comun, p.z], ol: l, ...mezcla(BAS[k][l][0], otrasC(l, k, 3, x => BAS[x][l][0])), por: porC(l, k), ent: BAS[k].e[l] }; },
  /* qué quiere decir */
  si(l, k) { return { t: 'op', sub: 'csi', l, k, en: Tx('¿Qué significa?'), q: BAS[k][l][0], ql: l, ol: UI, ...mezcla(enL(BAS[k], UI), otrasC(l, k, 3, x => enL(BAS[x], UI))), por: porC(l, k) }; },
  /* la frase que encaja en un texto formal */
  cf(l, k) { const p = fraseC(l, k), o = otrasC(l, k, 1, x => fraseC(l, x).culta)[0]; return { t: 'op', sub: 'cf', l, k, en: Tx('Escribes una carta formal. ¿Qué frase eliges?'), ol: l, q: '', ...mezcla(BAS[k].e[l], [p.a + p.comun + p.z, p.a + o + p.z]), por: porC(l, k) }; },
  /* de dónde viene */
  or(l, k) { const w = BAS[k], x = w.o.slice(3); return { t: 'op', sub: 'co', l, k, en: { la: Tx`¿Cuál viene del latín «${x}»?`, gr: Tx`¿Cuál viene del griego «${x}»?`, fr: Tx`¿Cuál viene del francés «${x}»?` }[w.o.slice(0, 2)], q: '', ol: l, ...mezcla(w[l][0], otrasC(l, k, 3, y => BAS[y][l][0])), por: [porC(l, k)[0]] }; },
  /* escribirla de memoria */
  es(l, k) { const w = BAS[k], q = fraseC(l, k); return { t: 'tx', sub: 'ces', l, k, en: Tx('Escribe la palabra culta'), q: enL(w, UI), ql: UI, nota: Tx`En lugar de «${q.comun}». Empieza por «${w[l][0][0]}».`, rl: l, sol: [w[l][0]], alt: par(l) ? [w[par(l)][0]] : [] }; },
  re(l, ks) { const p = ks.map(k => [BAS[k][l][0], fraseC(l, k).comun, k]).filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i); return { t: 're', sub: 'cre', l, en: Tx('Une cada palabra culta con la corriente'), p, d: baraja(p.map(x => x[1])), i: baraja(p.map(x => x[0])) }; }
};
/* en los repasos, el ejercicio depende de lo bien que se sepa */
const repasoC = (l, k) => { const p = C(l).pal[k], n = p ? p.n || 0 : 0, r = n < 1 ? [GC.si, GC.cs] : n < 3 ? [GC.cs, GC.cf, GC.or] : [GC.es, GC.cs, GC.cf]; return toma(r, 1)[0](l, k); };
function sesionC(l, t = '', m = '') {
  const c = ksCultas(l, t), pal = C(l).pal, nue = c.filter(k => !pal[k]), orden = [...nue, ...c.filter(k => pal[k]).sort((a, b) => pal[a].e - pal[b].e)], q = [];
  if (m === 'cambia') q.push(...toma(c, 10).map(k => GC.cs(l, k)));
  else if (m === 'formal') q.push(...toma(c, 10).map((k, i) => i % 3 === 2 ? GC.or(l, k) : GC.cf(l, k)));
  else if (m === 'une') { const b = baraja(c); for (let i = 0; i < 15 && i + 3 < b.length; i += 5) q.push(GC.re(l, b.slice(i, i + 5))); }
  else {
    const w = orden.slice(0, 6);
    for (let i = 0; i < w.length; i += 3) { const a = w.slice(i, i + 3); q.push(...a.filter(k => !pal[k]).map(k => ({ t: 'ta', l, k })), ...a.map((k, j) => (j % 2 ? GC.si : GC.cs)(l, k))); }
    if (w.length > 3) q.push(GC.re(l, w)); q.push(...baraja(w).map((k, i) => i % 2 ? GC.cf(l, k) : GC.es(l, k)));
  }
  return { id: 'cu' + t + m, tipo: 'cultas', l, titulo: t ? Tx`Palabras cultas: ${Tx(LV.k.find(x => x.id === t).t).toLowerCase()}` : Tx('Palabras cultas'), q };
}
/* ---- ficha ---- */
function cuerpoC(l, k) {
  const w = BAS[k], t = w[l], p = fraseC(l, k), tr = tradC(l, w);
  return `<div class="grande">${btAudio(l, t[0])}<h2 ${lang(l)}>${esc(t[0])}</h2>%FAV%</div>${t[2] ? `<p class="fon">[${esc(t[2])}]${t[3] ? ` <span>${Tx`acento: ${esc(t[3])}`}</span>` : ''}</p>` : ''}<p class="sig">${esc(enL(w, UI))}</p>
  <dl class="cul-d"><div><dt>${Tx`En lugar de`}</dt><dd ${lang(l)}>${esc(p.comun)}</dd></div><div><dt>${Tx`Registro`}</dt><dd>${REGC[w.r]}</dd></div><div><dt>${Tx`Origen`}</dt><dd>${esc(origenC(w.o))}</dd></div></dl>
  <div class="ejem">${btAudio(l, w.e[l])}<div><p ${lang(l)}>${esc(p.a)}<mark>${esc(p.culta)}</mark>${esc(p.z)}</p>${tr ? `<p class="tr">${esc(tr)}</p>` : ''}</div></div>`;
}
const cartaC = (l, k) => `<div class="tarjeta culta"><span class="cat">${Tx`Palabra culta`}</span>${cuerpoC(l, k).replace('%FAV%', '')}</div>`;
function fichaCulta(k) {
  const l = S.curso, w = BAS[k], p = C(l).pal[k], e = estado(l, k), fila = filasL(x => w[x]?.[0], l);
  return `<div class="tarjeta culta"><span class="cat">${TIPOC[w.t]}, ${esc(Tx(LV.k.find(x => x.id === w.tema).t).toLowerCase())}</span>${cuerpoC(l, k).replace('%FAV%', () => `<button class="bt-fav ${p && p.fav ? 'on' : ''}" data-a="fav" data-k="${k}" aria-pressed="${!!(p && p.fav)}" aria-label="${Tx`Favorita`}">${estrella(p && p.fav)}</button>`)}
  ${fila.length ? `<dl class="cinco">${fila.map(([x, n]) => `<div><dt>${n}</dt><dd ${lang(x)}>${esc(w[x][0])}</dd></div>`).join('')}</dl>` : ''}
  <p class="est"><i class="pt ${e}"></i><span>${NEST[e]}${p && p.ok + p.ko ? Tx`. ${pl(p.ok, 'acierto')} y ${pl(p.ko, 'fallo')}. Próximo repaso: ${p.d <= hoy() ? Tx('hoy') : p.d.split('-').reverse().slice(0, 2).join('/')}` : ''}</span></p>
  <label class="nota-l"><span>${Tx`Mi nota`}</span><textarea id="nota" data-k="${k}" rows="2" maxlength="300" placeholder="${Tx`Un truco para recordarla`}">${esc(C(l).notas[k] || '')}</textarea></label></div>`;
}
/* ---- la del día, en Inicio ---- */
const cultaHoy = l => { const [a, m, d] = hoy().split('-').map(Number), n = Math.round(Date.UTC(a, m - 1, d) / 864e5), k = ksCultas(l); return k[n * 17 % k.length]; };
function cultaDia(l) {
  const k = cultaHoy(l), w = BAS[k], p = fraseC(l, k);
  return `<section class="culdia" aria-labelledby="hcd"><h2 id="hcd">${Tx`Palabra culta del día`}</h2><div class="cul-p"><p class="cul-w" ${lang(l)}>${esc(w[l][0])}</p>${btAudio(l, w[l][0], 'claro')}</div><p>${esc(enL(w, UI))}</p><p class="cul-e" ${lang(l)}>${esc(p.a)}<s>${esc(p.comun)}</s> <mark>${esc(p.culta)}</mark>${esc(p.z)}</p><div class="s-acc iz"><button class="bt claro" data-a="pal" data-k="${k}">${Tx`Ver la ficha`}</button><a class="bt claro" href="#/practicar/cultas">${Tx`Todas las cultas`}</a></div></section>`;
}
/* ---- pantalla ---- */
function vCultas(l) {
  const v = ksCultas(l).filter(k => C(l).pal[k]).length, n = ksCultas(l).length;
  const M = [['cambia', 'repeat', Tx('Cambiar'), Tx('La corriente por la culta')], ['formal', 'pencil', Tx('Carta formal'), Tx('La frase que mejor encaja')], ['une', 'layers', Tx('Parejas'), Tx('Une cada culta con la corriente')]];
  return `<section class="intel cul-i"><div><h2>${Tx`Hablar y escribir con más cuidado`}</h2><p>${Tx`Cada palabra culta va junto a la corriente, con su origen y un ejemplo. Son de nivel avanzado, pero puedes empezar cuando quieras. Has visto ${v} de ${n}.`}</p></div><div class="s-acc iz"><button class="bt inv" data-a="cultas">${ic('play')}${v ? Tx('Aprender más') : Tx('Empezar')}</button></div></section>
  <ul class="modos cul-m">${M.map(([k, i, t, d]) => `<li><button data-a="cultas" data-m="${k}">${ic(i)}<span><b>${t}</b><small>${d}</small></span></button></li>`).join('')}</ul>
  ${LV.k.map(t => { const ks = ksCultas(l, t.id); return ks.length ? `<section class="cul-t"><header><h2>${ic(t.ic)}${esc(Tx(t.t))}</h2><button class="bt sec" data-a="cultas" data-v="${t.id}">${ic('play')}${Tx`Practicar`}</button></header><ul class="pals">${ks.map(k => `<li><button class="pal" data-a="pal" data-k="${k}"><i class="pt ${estado(l, k)}" title="${NEST[estado(l, k)]}"></i><span><b ${lang(l)}>${esc(BAS[k][l][0])}</b><small>${esc(enL(BAS[k], UI))}</small></span></button>${btAudio(l, BAS[k][l][0])}</li>`).join('')}</ul></section>` : ''; }).join('')}
  ${n < 60 ? `<p class="tr nota-p">${Tx`En ${LG[l].en} solo están las que aparecen en un diccionario o en textos oficiales.`}</p>` : ''}`;
}
