'use strict';
/* Resumen de la semana, bienvenida guiada, fichas para imprimir y dibujos de los juegos */

/* ---------- tu semana ---------- */
function datosSemana() {
  const D = Array.from({ length: 7 }, (_, i) => masDias(i - 6)), A = Array.from({ length: 7 }, (_, i) => masDias(i - 13)), f = (a, k) => a.reduce((t, d) => t + (S.dias[d]?.[k] || 0), 0), l = S.curso, c = C(l);
  const mejor = D.map(d => [S.dias[d]?.xp || 0, d]).sort((a, b) => b[0] - a[0])[0], nuevas = CURSOS.reduce((t, x) => t + Object.values(S.cur[x]?.pal || {}).filter(p => p.a && p.a >= D[0]).length, 0);
  const duras = Object.entries(c.pal).filter(([k, p]) => p.ko > 0 && palabra(k)?.[l]).sort((a, b) => b[1].ko - a[1].ko || a[1].ok - b[1].ok).slice(0, 3).map(x => x[0]), hab = Object.entries(c.hab).filter(x => x[1][1] >= 5).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])[0];
  return { D, l, xp: f(D, 'xp'), antes: f(A, 'xp'), dias: D.filter(d => S.dias[d]?.xp > 0).length, min: Math.round(f(D, 'seg') / 60), ej: f(D, 'ej'), ok: f(D, 'ok'), mejor, nuevas, duras, hab, ret: retenidas(l) };
}
const DIASEM = d => [Tx('domingo'), Tx('lunes'), Tx('martes'), Tx('miércoles'), Tx('jueves'), Tx('viernes'), Tx('sábado')][new Date(d + 'T12:00').getDay()];
function hojasSemana(w) {
  const dif = w.xp - w.antes, H = [
    [`${w.dias === 7 ? Tx('Siete días de siete') : w.dias ? Tx`Has remado ${pl(w.dias, 'día')}` : Tx('Esta semana el río va en calma')}`, `<div class="s7">${w.D.map(d => { const x = S.dias[d]?.xp || 0; return `<div class="${x ? 'on' : ''}"><i style="height:${Math.max(8, x / Math.max(1, w.mejor[0]) * 100)}%"></i><span>${DSEM[new Date(d + 'T12:00').getDay()]}</span></div>`; }).join('')}</div>`, w.dias ? Tx`Tu mejor día fue el ${DIASEM(w.mejor[1])}, con ${w.mejor[0]} puntos.` : Tx('Una lección corta basta para volver a moverlo.')],
    [Tx('Puntos de la semana'), `<p class="s-num-g">${w.xp}</p>`, !w.antes ? Tx('La semana que viene podrás compararla con esta.') : dif > 0 ? Tx`Son ${dif} más que la semana anterior.` : dif < 0 ? Tx`La semana anterior fueron ${w.antes}.` : Tx('Los mismos que la semana anterior.')],
    [Tx('Palabras'), `<p class="s-num-g">${w.nuevas}</p>`, Tx`${w.nuevas === 1 ? Tx('Es la palabra nueva') : Tx('Son las palabras nuevas')} de estos siete días. En ${LG[w.l].en} recuerdas ahora unas ${w.ret}.`]];
  if (w.hab) H.push([Tx('Lo que mejor se te da'), `<p class="s-num-g peq">${NHAB[w.hab[0]]}</p>`, Tx`Aciertas el ${Math.round(w.hab[1][0] / w.hab[1][1] * 100)} % en ${LG[w.l].en}.${w.min ? Tx` Esta semana has estudiado ${pl(w.min, 'minuto')}.` : ''}`]);
  if (w.duras.length) H.push([Tx('Las más rebeldes'), `<ul class="s-dur">${w.duras.map(k => `<li>${btAudio(w.l, palabra(k)[w.l][0], 'claro')}<span><b ${lang(w.l)}>${esc(palabra(k)[w.l][0])}</b><small>${esc(sg(palabra(k), w.l))}</small></span></li>`).join('')}</ul>`, Tx('Saldrán más a menudo en los repasos hasta que se rindan.')]);
  H.push([Tx('Nos vemos en el río'), `<div class="s-gato">${gatoSuelto('feliz', 'g-salta')}</div>`, Tx`Racha actual: ${pl(racha(), 'día')}.`, true]); return H;
}
function semanaVista() { const w = datosSemana(); abreJuego({ m: 'semana', w, h: hojasSemana(w), i: 0, tecla: t => { if (t === 'ArrowRight' || t === ' ') hojaS(1); else if (t === 'ArrowLeft') hojaS(-1); } }); pintaS(); }
function hojaS(d) { const j = JG; if (!j) return; if (j.i + d >= j.h.length) { cierraJuego(); return; } j.i = Math.max(0, j.i + d); pintaS(); }
function pintaS() {
  const j = JG, [t, c, p, fin] = j.h[j.i];
  $('#sesion').innerHTML = `<main class="sem h${j.i % 5}" id="scu" tabindex="-1" style="--h:${CORR[j.i % 5]}"><div class="sem-b" role="img" aria-label="${Tx`Página ${j.i + 1} de ${j.h.length}`}">${j.h.map((_, i) => `<i class="${i < j.i ? 'ya' : i === j.i ? 'va' : ''}"></i>`).join('')}</div><button class="bt-ic sem-x" data-a="jsal" aria-label="${Tx`Cerrar`}">${ic('x')}</button><div class="sem-c"><h1>${t}</h1>${c}<p>${p}</p></div><svg class="sem-o" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60C200 10 400 110 600 60S1000 10 1200 60V200H0Z"/><path d="M0 110C200 60 400 160 600 110S1000 60 1200 110V200H0Z"/></svg><div class="s-acc sem-a">${j.i ? `<button class="bt" data-a="shoja" data-v="-1">${Tx`Atrás`}</button>` : ''}${fin ? `<button class="bt" data-a="scomp">${ic('share-2')}${Tx`Compartir`}</button>` : ''}<button class="bt fu_" data-a="shoja" data-v="1" id="bsem">${fin ? Tx('Cerrar') : Tx('Seguir')}</button></div></main>`;
  $('#bsem').focus({ preventScroll: true }); if (fin) celebra(true); else tic_();
}
async function lienzoCon(W, H) { await Promise.all(['700 80px Bricolage', '400 34px Andika', '700 34px Andika'].map(f => document.fonts.load(f, 'Aàñ').catch(() => { }))); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const im = async (svg, X, Y, A, B) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); x.drawImage(i, X, Y, A, B); }; return { c, x, im }; }
async function comparteS() {
  const w = JG.w, W = 1080, H = 1350, { c, x, im } = await lienzoCon(W, H), p = PAL[w.l]; x.fillStyle = '#12343b'; x.fillRect(0, 0, W, H);
  await im(escena(w.l, false, '', '330 0 560 440').replace('<svg ', `<svg width="${W}" height="660" `), 0, H - 660, W, 660); const g = x.createLinearGradient(0, H - 660, 0, H - 440); g.addColorStop(0, '#12343b'); g.addColorStop(1, 'rgba(18,52,59,0)'); x.fillStyle = g; x.fillRect(0, H - 662, W, 230);
  await im(gatoSuelto('feliz').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="459" '), 340, H - 500, 400, 437);
  const t = (s, f, X, y, col = '#f1f6f5') => { x.font = f; x.fillStyle = col; x.fillText(s, X, y); }; t(Tx('Mi semana en LinguaViva'), '700 64px Bricolage', 80, 130);
  [[w.dias, pl(w.dias, 'día').replace(/^\d+ /, '')], [w.xp, Tx('puntos')], [w.nuevas, w.nuevas === 1 ? Tx('palabra nueva') : Tx('palabras nuevas')]].forEach(([n, s], i) => { const y = 290 + i * 150; t(String(n), '700 150px Bricolage', 80, y, CORR[i]); const a = x.measureText(String(n)).width; t(s, '400 50px Andika', 80 + a + 28, y); }); t(Tx`Estudio ${LG[w.l].en}`, '700 44px Andika', 80, 680, mezclaC(p.w, '#ffffff', .55));
  c.toBlob(async b => { if (!b) return; const f = new File([b], 'mi-semana-linguaviva.png', { type: 'image/png' }); if (!await comparte({ files: [f] })) { baja(b, f.name); aviso(Tx('Imagen guardada en tus descargas.')); } }, 'image/png');
}

/* ---------- bienvenida: tres pasos cortos ---------- */
let pasoB = 0;
const RITMO = [[20, Tx('Suave'), Tx('Unos 5 minutos al día')], [50, Tx('Constante'), Tx('Unos 10 minutos al día')], [100, Tx('Intenso'), Tx('Unos 20 minutos al día')], [150, Tx('A tope'), Tx('Media hora o más')]];
function vBienv() {
  const l = S.curso, sal = U[0].d[0][l].split(/[.!]/)[0], caja = (dice, cuerpo) => `<div class="bv"><div class="bv-e">${escena(l, oscuro(), 'viva', '480 60 720 380')}</div><div class="bv-c"><div class="sem-b oscura" role="img" aria-label="${Tx`Paso ${pasoB + 1} de 3`}">${[0, 1, 2].map(i => `<i class="${i <= pasoB ? 'ya' : ''}"></i>`).join('')}</div><div class="compi grande_">${gatoSuelto(pasoB === 2 ? 'feliz' : 'normal', 'g-vivo')}<div class="globo-c"><h1>${dice[0]}</h1><p>${dice[1]}</p></div></div>${cuerpo}</div></div>`;
  if (pasoB === 0) return caja([`<span ${lang(l)}>${esc(sal)}</span>`, Tx`Eso es «${esc(sg(U[0].d[0], l).split(/[.!]/)[0].toLowerCase())}» en ${LG[l].en}. ¿Cuánto quieres remar cada día?`], `<ul class="bv-o">${RITMO.map(([v, t, d]) => `<li><button data-a="bmeta" data-v="${v}" class="${S.meta === v ? 'on' : ''}" aria-pressed="${S.meta === v}"><b>${t}</b><small>${d}</small></button></li>`).join('')}</ul><div class="s-acc"><button class="bt lin" data-a="bvolver">${Tx`Elegir otra lengua`}</button><button class="bt pri" data-a="bpaso">${Tx`Seguir`}</button></div>`);
  if (pasoB === 1) return caja([Tx('¿Cómo te llamo?'), Tx('Es para saludarte y para tus diplomas. No sale de este dispositivo.')], `<label class="nota-l"><span>${Tx`Tu nombre, si quieres`}</span><input id="anombre" type="text" maxlength="40" value="${esc(S.nombre)}" autocomplete="off"></label><div class="temas bv-t" role="radiogroup" aria-label="${Tx`Claro u oscuro`}">${[['claro', Tx('Claro'), 'sun'], ['oscuro', Tx('Oscuro'), 'moon'], ['auto', Tx('Automático'), 'monitor-smartphone']].map(([v, t, i]) => `<button role="radio" aria-checked="${S.tema === v}" data-a="ptema" data-v="${v}" class="${S.tema === v ? 'on' : ''}"><span class="tn">${ic(i)}${t}</span></button>`).join('')}</div><div class="s-acc"><button class="bt sec" data-a="bpaso" data-v="0">${Tx`Atrás`}</button><button class="bt pri" data-a="bpaso">${Tx`Seguir`}</button></div>`);
  return caja([S.nombre ? Tx`Todo listo, ${esc(S.nombre)}` : Tx('Todo listo'), Tx`Bajas ${LG[l].rio} desde el nacimiento hasta el mar. ¿Por dónde empezamos?`], `<ul class="bv-o dos_"><li><button data-a="bempieza" data-v="lec">${ic('sprout')}<b>${Tx`Desde cero`}</b><small>${Tx`Ocho palabras en unos 5 minutos`}</small></button></li><li><button data-a="bempieza" data-v="nivel">${ic('gauge')}<b>${Tx`Ya sé algo`}</b><small>${Tx`Prueba de nivel, de 2 a 12 minutos`}</small></button></li><li><button data-a="bempieza" data-v="mirar">${ic('compass')}<b>${Tx`Echar un vistazo`}</b><small>${Tx`Entrar sin empezar nada`}</small></button></li></ul><div class="s-acc"><button class="bt sec" data-a="bpaso" data-v="1">${Tx`Atrás`}</button></div>`);
}

/* ---------- fichas para imprimir ---------- */
function imprime(tit, sub, cuerpo, sol = '') {
  const l = S.curso; $('#papel').innerHTML = `<header><b>LinguaViva</b><span>${LG[l].n}</span></header><h1>${esc(tit)}</h1><p class="ps">${esc(sub)}</p>${cuerpo}${sol ? `<section class="p-sol"><h2>${Tx`Soluciones`}</h2>${sol}</section>` : ''}<footer>${Tx`Hecho con LinguaViva`}</footer>`; const t = document.title; document.title = Tx`LinguaViva, ${tit}`; const f = () => { document.title = t; $('#papel').innerHTML = ''; removeEventListener('afterprint', f); }; addEventListener('afterprint', f); window.print();
}
const tablaP = (l, ks) => `<table><thead><tr><th>${LG[l].n}</th><th>${Tx`Fonética`}</th><th>${LG[LS(l)].n}</th></tr></thead><tbody>${ks.map(k => { const w = palabra(k); return `<tr><td ${lang(l)}><b>${esc(w[l][0])}</b></td><td>${w[l][2] ? `[${esc(w[l][2])}]` : ''}</td><td>${esc(sg(w, l))}</td></tr>`; }).join('')}</tbody></table>`;
function fichaTema(g) {
  const l = S.curso, x = tema(l, g), q = x.Q.map((c, i) => c[0] === 'q' ? (() => { const m = c[1].match(/\[([^\]]+)\]/), o = m[1].split('/'); return { p: `${esc(c[1].replace(m[0], '________'))} <i>(${[...o].sort().map(esc).join(' / ')})</i><br><small>${esc(c[2])}</small>`, s: `${esc(o[0])}. ${esc(c[3])}` }; })() : { p: Tx`Corrige: ${esc(c[1])}`, s: `${esc(c[2])} ${esc(c[3])}` });
  imprime(x.t, Tx`Gramática, tema ${g}, nivel ${U[g - 1].nivel}`, `${teoria(l, g)}<h2>${Tx`Ejercicios`}</h2><ol>${q.map(y => `<li>${y.p}</li>`).join('')}</ol>`, `<ol>${q.map(y => `<li>${y.s}</li>`).join('')}</ol>`);
}
function fichaUni(u) {
  const l = S.curso, x = unidad(u), K = ks(u), o = intenta(k => G.or(l, k), baraja(K), 5), t = toma(K, 6);
  imprime(x.t, Tx`Unidad ${u}, nivel ${x.nivel}. ${x.tema}`, `${tablaP(l, K)}<h2>${Tx`Frases`}</h2><ul>${K.slice(0, 8).map(k => `<li ${lang(l)}>${esc(palabra(k).e[l])} <small ${lang(LS(l))}>${esc(sg(palabra(k).e, l))}</small></li>`).join('')}</ul><h2>${Tx`Traduce`}</h2><ol>${t.map(k => `<li>${esc(sg(palabra(k).e, l))}<span class="raya"></span></li>`).join('')}</ol><h2>${Tx`Ordena`}</h2><ol>${o.map(e => `<li ${lang(l)}>${e.fichas.map(esc).join(' / ')}<span class="raya"></span></li>`).join('')}</ol>`, `<h3>${Tx`Traduce`}</h3><ol>${t.map(k => `<li ${lang(l)}>${esc(palabra(k).e[l])}</li>`).join('')}</ol><h3>${Tx`Ordena`}</h3><ol>${o.map(e => `<li ${lang(l)}>${esc(e.sol[0])}</li>`).join('')}</ol>`);
}

/* ---------- dibujos de las fichas de juego ---------- */
const ARTE = {
  oculta: `<g>${[0, 1, 2, 3, 4].map(i => `<rect x="${6 + i * 23}" y="${[14, 22, 14, 22, 14][i]}" width="20" height="24" rx="5" fill="${['var(--agua)', 'var(--hondo)', '#e9b43c', 'var(--agua)', 'var(--hondo)'][i]}"/>`).join('')}</g>`,
  cruci: [[1, 0], [1, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [3, 1], [3, 3]].map(([x, y]) => `<rect x="${18 + x * 17}" y="${y * 16 - 2 + 2}" width="15" height="14" rx="3" fill="${y === 2 ? 'var(--agua)' : 'color-mix(in srgb,var(--agua) 40%,var(--papel))'}"/>`).join(''),
  pesca: '<path fill="none" stroke="var(--agua)" stroke-width="4" stroke-linecap="round" d="M4 50q10 -8 20 0t20 0t20 0t20 0t20 0M14 60q10 -8 20 0t20 0t20 0t20 0"/><path fill="var(--papel)" stroke="var(--agua)" stroke-width="3" d="M16 26h44c0 12 -6 16 -14 16H30c-8 0 -14 -4 -14 -16Z"/><path fill="#e9b43c" stroke="none" d="M66 12h42c0 12 -6 16 -14 16H80c-8 0 -14 -4 -14 -16Z"/>',
  contra: '<circle cx="60" cy="34" r="25" fill="var(--papel)" stroke="var(--agua)" stroke-width="5"/><path fill="var(--agua)" d="M60 34V14A20 20 0 0 1 80 34Z"/><path stroke="var(--agua)" stroke-width="5" stroke-linecap="round" d="M52 3H68"/>',
  super: [22, 60, 98].map((x, i) => `<path fill="${i < 2 ? 'var(--mal)' : 'var(--linea)'}" d="M${x} 50C${x - 22} 34 ${x - 16} 16 ${x - 6} 18Q${x} 19 ${x} 25Q${x} 19 ${x + 6} 18C${x + 16} 16 ${x + 22} 34 ${x} 50Z"/>`).join(''),
  memo: [0, 1, 2, 3].map(i => `<rect x="${14 + i * 24}" y="${i % 2 ? 20 : 10}" width="20" height="30" rx="4" fill="${i === 1 || i === 2 ? 'var(--papel)' : 'var(--agua)'}" stroke="var(--agua)" stroke-width="2.5"/>`).join('') + '<circle cx="48" cy="35" r="4" fill="#e9b43c"/><circle cx="72" cy="25" r="4" fill="#e9b43c"/>',
  lengua: CORR.map((c, i) => `<path fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" d="M8 ${12 + i * 10}C40 ${-4 + i * 10} 76 ${30 + i * 10} 112 ${12 + i * 10}"/>`).join('')
};
const arte = k => `<svg class="arte" viewBox="0 0 120 68" aria-hidden="true">${ARTE[k]}</svg>`;

const ACCR = {
  prenda: b => prenda(b.dataset.v), shoja: b => hojaS(+b.dataset.v), scomp: comparteS, semana: () => semanaVista(),
  imptema: b => fichaTema(+b.dataset.v), impuni: b => { cierraModal(); fichaUni(+b.dataset.v); }, implista: () => { const f = filtradas(); if (!f.length) { aviso(Tx('No hay palabras en esta lista.')); return; } imprime(Tx('Palabras'), Tx`${pl(Math.min(f.length, 200), 'entrada')} de tu vocabulario`, tablaP(S.curso, f.slice(0, 200))); },
  bmeta: b => { S.meta = +b.dataset.v; guardar(); $$('[data-a=bmeta]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); },
  bpaso: b => { const n = $('#anombre'); if (n) S.nombre = n.value.trim(); pasoB = b.dataset.v !== undefined ? +b.dataset.v : pasoB + 1; guardar(); pinta(); scrollTo(0, 0); $('#vista').focus({ preventScroll: true }); },
  bvolver: () => { S.curso = null; if (!S.cur.ca?.xp) S.vari = null; pasoB = 0; guardar(); pinta(); },
  bempieza: b => { S.bien = true; pasoB = 0; guardar(); ir('inicio'); pinta(); if (b.dataset.v === 'lec') empieza(leccion(S.curso, 1, 1)); else if (b.dataset.v === 'nivel') empieza(pruebaNivel(S.curso)); }
};
