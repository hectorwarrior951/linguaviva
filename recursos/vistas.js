'use strict';
/* Pantallas */
const NAV = [['inicio', 'house', Tx('Inicio')], ['aprender', 'waves', Tx('Aprender')], ['practicar', 'dumbbell', Tx('Practicar')], ['vocabulario', 'library', Tx('Palabras')], ['gramatica', 'book-open-text', Tx('Gramática')], ['perfil', 'user', Tx('Perfil')]];
const F0 = () => ({ q: '', t: '0', e: 'todas', o: 'curso' });
let ruta = [], filtro = F0(), uniSel = 0, sucio = false;
const todasClaves = l => [...CLAVES, ...LV.b.flatMap(b => clavesPack(l, b.id))];
const ir = r => { if (location.hash === '#/' + r) pinta(); else location.hash = '#/' + r; };
const estrella = f => ic('star', f ? 'llena' : '');
const chapa = l => `<span class="chapa" style="--agua:var(--${l});--agua-t:var(--${l}-t)" aria-hidden="true">${{ it: 'It', arn: 'Ar', ca: 'Ca', va: 'Va', arg: 'Ag' }[l]}</span>`;

/* ---- piezas compartidas ---- */
function teoria(l, g, corta) {
  const x = tema(l, g), lx = lang(l);
  return `${corta ? `<h1 class="enun">${esc(x.t)}</h1>` : ''}${x.T.map(p => `<p>${esc(p)}</p>`).join('')}
  ${x.R.length ? `<ul class="reglas">${x.R.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
  <div class="tabla" tabindex="0" role="region" aria-label="${Tx`Tabla`}"><table><thead><tr>${x.B[0].map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${x.B.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td ${lx}>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>
  <ul class="ejemplos">${x.E.map(e => `<li>${btAudio(l, e[0])}<div><p ${lx}>${esc(e[0])}</p><p class="tr">${esc(e[1])}</p></div></li>`).join('')}</ul>
  ${x.C.map(p => `<div class="caja comp">${ic('languages')}<div><h3>${Tx`Compara`}</h3><p>${esc(p)}</p></div></div>`).join('')}${x.X.map(p => `<div class="caja exc">${ic('circle-alert')}<div><h3>${Tx`Ojo`}</h3><p>${esc(p)}</p></div></div>`).join('')}`;
}
function dialogo(l, u) { return `<div class="dialogo">${unidad(u).d.map((d, i) => `<div class="glo ${i % 2 ? 'b' : ''}">${btAudio(l, d[l])}<div><p ${lang(l)}>${esc(d[l])}</p><p class="tr">${esc(sg(d, l))}</p></div></div>`).join('')}</div>`; }
const sinVoz = l => AUD[l] && l !== 'va' ? '' : `<button class="caja voz" data-a="voz">${ic(l === 'va' ? 'volume-2' : 'volume-x')}<div><h3>${l === 'va' ? Tx('Voz valenciana sintética') : Tx`Sin voz fiable en ${LG[l].en}`}</h3><p>${Tx`${l === 'va' ? Tx('El audio usa el acento valenciano del proyecto AINA.') : Tx('No usamos una voz de otra lengua para imitarla.')} Toca para saber más.`}</p></div></button>`;
const cabecera = (t, s, der = '') => `<header class="cab"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div>${der}</header>`;
const selCurso = () => `<div class="cab-b">${marcaM()}<button class="bt-ic bt-busca" data-a="busca" aria-label="${Tx`Buscar`}" title="${Tx`Buscar (Ctrl K)`}">${ic('search')}</button>${btTema()}${btAjustes()}<button class="bt-curso" data-a="cursos" aria-label="${Tx`Cambiar de curso. Ahora: ${LG[S.curso].n}`}">${chapa(S.curso)}<span>${LG[S.curso].n}</span>${ic('shuffle')}</button></div>`;

/* ---- Inicio ---- */
function txtSig(l) { const s = siguiente(l); if (!s) return [Tx('Has llegado al mar'), Tx('Todos los niveles aprobados. Mantén el idioma vivo con los repasos.'), Tx('Repasar palabras'), 'repasar']; if (s.ex) return [Tx`Examen ${s.ex}`, Tx('Has terminado las cuatro unidades. El examen abre el siguiente nivel.'), Tx('Ver el examen'), 'examen', s.ex]; return [unidad(s.u).t, NOMLEC[s.k], S.cur[l].xp ? Tx('Continuar') : Tx('Empezar'), 'lec', s.u, s.k]; }
function perfilRio(l) { /* el curso entero, de la montaña al mar */
  const p = pctCurso(l) / 100, W = 600, H = 96, y = x => 14 + 62 * Math.pow(x / W, .55) + 4 * Math.sin(x / 34) * (1 - x / W), pts = []; for (let x = 0; x <= W; x += 6) pts.push([x, y(x)]);
  const banda = f => { const q = pts.filter(a => a[0] <= f * W + .1); if (q.length < 2) return ''; const w = x => 2 + 9 * x / W; return 'M' + q.map(a => `${a[0]} ${(a[1] - w(a[0])).toFixed(1)}`).join('L') + 'L' + [...q].reverse().map(a => `${a[0]} ${(a[1] + w(a[0])).toFixed(1)}`).join('L') + 'Z'; };
  const cx = Math.max(8, p * W), niv = NIV.indexOf(nivelAct(l));
  return `<div class="pr"><svg class="perfil-rio" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${Tx`Recorrido completado: ${Math.round(p * 100)} %`}"><path class="tierra" d="M0 ${y(0) + 2}${pts.map(a => `L${a[0]} ${(a[1] + 2).toFixed(1)}`).join('')}L${W} ${H}L0 ${H}Z"/><path class="agua0" d="${banda(1)}"/><path class="agua1" d="${banda(Math.max(p, .015))}"/></svg><i class="barca" style="left:${(cx / W * 100).toFixed(2)}%;top:${(y(cx) / H * 100).toFixed(2)}%"></i></div><div class="marcas" aria-hidden="true">${NIV.map((n, i) => `<span class="${i === niv ? 'act' : ''}">${n}</span>`).join('')}</div>`;
}
function vInicio() {
  const l = S.curso, t = txtSig(l), d = dia(), pc = Math.min(100, Math.round(d.xp / S.meta * 100)), r = racha(), c = C(l), n = nivelDe(l), P = PASOS(l), nueva = !c.xp && !c.ini;
  const pcts = CURSOS.filter(x => S.cur[x] && S.cur[x].xp > 0).map(pctCurso), gen = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0, plan = [[P.lec, Tx('Una lección'), S.ses ? 'retoma' : t[3], Tx('Avanza en el recorrido')], [P.rep, Tx('El repaso'), 'repasar', P.n ? pl(P.n, 'palabra') + Tx(' a punto de olvidarse') : Tx('Sin palabras pendientes')], [P.ext, Tx('Un rato de práctica'), 'irpract', Tx('Un juego, un básico o una lectura')]];
  const h = new Date().getHours(), hola = h < 6 || h > 20 ? Tx('Buenas noches') : h < 14 ? Tx('Buenos días') : Tx('Buenas tardes');
  return `${cabecera(hola + (S.nombre ? ', ' + esc(S.nombre) : ''), r ? `${pl(r, 'día seguido', 'días seguidos')}. ${d.xp ? Tx('Hoy ya has estudiado.') : Tx('Estudia hoy para no perder la racha.')}` : Tx('Una lección al día basta para empezar.'), selCurso())}
  <section class="portada" aria-labelledby="hseg"><div class="paisaje">${escena(l, oscuro(), 'viva portada-e')}<div class="barquita"><p class="saluda" ${lang(l)}>${esc(saludo(l))}</p>${barcaGato()}</div></div><div class="por-t"><p class="donde">${Tx`${n ? Tx`Nivel ${n} aprobado` : Tx('Todavía sin nivel aprobado')}, ahora en ${nivelAct(l)}`}</p><h2 id="hseg">${esc(t[0])}</h2><p>${esc(t[1])}</p><button class="bt pri" data-a="${S.ses ? 'retoma' : t[3]}" data-u="${t[4] || ''}" data-k="${t[5] || ''}">${ic('play')}<span>${S.ses ? Tx`Retomar: ${esc(S.ses.titulo)}` : t[2]}</span></button>${nueva && !S.ses ? `<button class="bt lin" data-a="nivel">${Tx`Ya sé algo, hacer la prueba de nivel`}</button>` : ''}</div><div class="por-r">${perfilRio(l)}</div></section>
  <div class="tira">${(() => { const o = c.oculta, hecha = o && o.d === hoy() && o.fin; return `<button class="t-oc ${hecha ? 'hecha' : ''}" data-a="modo" data-v="oculta">${arte('oculta')}<span><b>${Tx`Palabra oculta de hoy`}</b><small>${hecha ? (o.fin === 1 ? Tx`Descubierta en ${pl(o.g.length, 'intento')}` : Tx('Mañana hay otra')) : o && o.d === hoy() && o.g.length ? Tx`Vas por el intento ${o.g.length + 1}` : Tx('Seis intentos, una palabra')}</small></span>${ic(hecha ? 'check' : 'chevron-right')}</button>`; })()}<button class="t-se" data-a="semana"><span class="s7 mini" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => { const x = S.dias[masDias(i - 6)]?.xp || 0; return `<i class="${x ? 'on' : ''}" style="height:${Math.max(14, Math.min(100, x / S.meta * 100))}%"></i>`; }).join('')}</span><span><b>${Tx`Tu semana`}</b><small>${Tx`${pl(Array.from({ length: 7 }, (_, i) => S.dias[masDias(-i)]?.xp > 0).filter(Boolean).length, 'día')} de 7. Mira el resumen`}</small></span>${ic('chevron-right')}</button></div>
  <div class="rejilla ini">
   <section class="panel plan"><div class="plan-c"><h2>${Tx`Plan de hoy`}</h2><span>${d.plan ? Tx('Completo') : Tx`${[P.lec, P.rep, P.ext].filter(Boolean).length} de 3`}</span></div><ol>${plan.map(([ok, a, acc, txt]) => `<li class="${ok ? 'hecho' : ''}"><button data-a="${acc}" ${acc === t[3] ? `data-u="${t[4] || ''}" data-k="${t[5] || ''}"` : ''} ${acc === 'repasar' && !P.n ? 'disabled' : ''}><i>${ok ? ic('check') : ''}</i><span><b>${a}</b><small>${txt}</small></span></button></li>`).join('')}</ol></section>
   <section class="panel meta"><div class="vaso" role="img" aria-label="${Tx`Objetivo diario: ${d.xp} de ${S.meta} puntos`}"><i style="height:${pc}%"></i><b>${pc} %</b></div><div><h2>${Tx`Objetivo de hoy`}</h2><p>${Tx`${d.xp} de ${S.meta} puntos`}</p><p class="tr">${d.ej ? Tx`${pl(d.ej, 'ejercicio')}, ${Math.round(d.ok / d.ej * 100)} % de aciertos` : Tx('Aún no has hecho ejercicios.')}</p></div></section>
   ${palabraDia()}
   <section class="panel ancho"><h2>${Tx`Tus idiomas`}</h2><ul class="idiomas">${CURSOS.map(x => { const k = S.cur[x], on = k && k.xp > 0; return `<li><button data-a="curso" data-l="${x}" class="${x === l ? 'act' : ''}" style="--agua:var(--${x});--agua-t:var(--${x}-t)">${chapa(x)}<span class="nom"><b>${LG[x].n}</b><small>${on ? (nivelDe(x) ? Tx`Nivel ${nivelDe(x)}` : Tx('Camino de A1')) : Tx('Sin empezar')}</small></span><span class="mini-b" aria-hidden="true"><i style="width:${on ? pctCurso(x) : 0}%"></i></span><span class="pc">${on ? pctCurso(x) : 0} %</span></button></li>`; }).join('')}</ul>${pcts.length > 1 ? `<p class="tr">${Tx`Progreso medio de los idiomas que estudias: ${gen} %`}</p>` : ''}</section>
   <section class="panel"><h2>${Tx`Retos de la semana`}</h2><ul class="retos">${retos().map(x => `<li class="${x.v >= x.m ? 'hecho' : ''}"><span>${esc(x.t)}</span><b>${x.v}/${x.m}</b><i><em style="width:${x.v / x.m * 100}%"></em></i></li>`).join('')}</ul></section>
   <section class="panel recom"><h2>${Tx`Te recomendamos`}</h2>${recomienda(l)}</section>
  </div>`;
}
function palabraDia() { /* la misma palabra para todos durante el día, dicha en las cinco lenguas */
  const [a, m, d] = hoy().split('-').map(Number), n = Math.round(Date.UTC(a, m - 1, d) / 864e5), w = palabra(CLAVES[n * 37 % CLAVES.length]);
  return `<section class="pdia" aria-labelledby="hpd"><h2 id="hpd">${Tx`Palabra del día: ${esc(sg(w))}`}</h2><ul>${CURSOS.map(x => `<li style="--agua:var(--${x});--agua-t:var(--${x}-t)"><small>${LG[x].n}</small><b ${lang(x)}>${esc(w[x][0])}</b><span class="fo">[${esc(w[x][2])}]</span>${btAudio(x, w[x][0], 'claro')}</li>`).join('')}</ul></section>`;
}
function recomienda(l) {
  const c = C(l), r = [], fg = {}; c.err.forEach(e => { const g = e.g || uDe(e.k); if (g) fg[g] = (fg[g] || 0) + 1; });
  const g = Object.entries(fg).sort((a, b) => b[1] - a[1])[0]; if (g && g[1] > 1) r.push(['tema', g[0], 'book-open-text', Tx`Repasa «${tema(l, +g[0]).t}»`, Tx`Has fallado ${pl(g[1], 'vez', 'veces')} en ese tema.`]);
  const lx = LECT.find(x => abiertoNivel(l, x.nivel) && !c.lect[x.n]); if (lx && Object.keys(c.pal).length > 7) r.push(['lectura', lx.n, 'feather', Tx`Lee «${lx.t}»`, Tx`Un texto corto de nivel ${lx.nivel}.`]);
  const dg = U.find(u => lecHecha(l, u.n, 1) && !c.dial[u.n]); if (dg) r.push(['charla', dg.n, 'message-circle', Tx`Conversa: ${dg.t.toLowerCase()}`, Tx('Una escena en la que haces un papel.')]);
  const cu = LV.c[l].findIndex(x => abiertoNivel(l, x[1])); if (r.length < 2 && cu >= 0) r.push(['cultura', cu, 'landmark', LV.c[l][cu][0], Tx('Un minuto de cultura.')]);
  const bx = LV.b.find(b => !b.f && vistosPack(l, b.id) < clavesPack(l, b.id).length); if (bx && r.length < 3) r.push(['irpack', bx.id, bx.ic, Tx`Lo básico: ${bx.t.toLowerCase()}`, Tx('Ocho palabras cada vez.')]);
  return `<ul class="recos">${r.slice(0, 3).map(x => `<li><button data-a="${x[0]}" data-v="${x[1]}">${ic(x[2])}<span><b>${esc(x[3])}</b><small>${esc(x[4])}</small></span>${ic('chevron-right')}</button></li>`).join('')}</ul>`;
}

/* ---- Aprender ---- */
function vAprender() {
  const l = S.curso, sub = ruta[1] || 'rio';
  const tabs = `<nav class="tabs" aria-label="${Tx`Secciones de Aprender`}">${[['rio', Tx('Recorrido')], ['leer', Tx('Leer y conversar')]].map(([k, t]) => `<a href="#/aprender/${k}" ${sub === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (sub === 'leer') return cabecera(Tx('Leer y conversar'), Tx('Textos, escenas y cultura por nivel.'), selCurso()) + tabs + vLeer(l);
  const s = siguiente(l), act = s && s.u; if (!uniSel) uniSel = act || 1;
  return `${cabecera(LG[l].n, Tx`Baja ${LG[l].rio} desde el nacimiento hasta el mar.`, selCurso())}${tabs}${!C(l).xp && !C(l).ini ? `<button class="caja voz" data-a="nivel">${ic('gauge')}<div><h3>${Tx`¿Ya sabes algo de ${LG[l].en}?`}</h3><p>${Tx`Haz la prueba de nivel. Se para cuando empieza a costarte.`}</p></div></button>` : ''}${sinVoz(l)}
  <div class="aprende"><div class="rio" id="rio"><svg id="agua" aria-hidden="true"></svg>${NIV.map(n => {
    const us = U.filter(u => u.nivel === n), ab = abiertoNivel(l, n), ok = aprob(C(l), n), ex = C(l).ex[n];
    return `<section class="tramo ${ab ? '' : 'cerrado'}"><h2><b>${n}</b> ${TRAMO[n]}</h2>${us.map(u => { const a = abiertaUnidad(l, u.n), h = [1, 2, 3].filter(k => lecHecha(l, u.n, k)).length, p = pasada(l, u.n) || ok; return `<button class="parada p${(u.n - 1) % 4} ${p ? 'hecha' : a ? 'abierta' : 'cerrada'} ${u.n === act ? 'actual' : ''} ${u.n === uniSel ? 'sel' : ''}" data-a="unidad" data-u="${u.n}" aria-label="${Tx`Unidad ${u.n}: ${esc(u.t)}. ${p ? Tx('Superada') : a ? Tx`${h} de 3 lecciones` : Tx('Cerrada')}`}"><span class="disco">${ic(p ? 'check' : a ? ICT[u.n - 1] : 'lock')}</span><span class="rot"><b>${esc(u.t)}</b><small>${p ? Tx('Superada') : a ? (h === 3 ? Tx('Falta la prueba') : Tx`${h} de 3 lecciones`) : Tx('Cerrada')}</small></span></button>`; }).join('')}
    <button class="puente ${ok ? 'hecha' : ab ? '' : 'cerrada'}" data-a="examen" data-u="${n}">${ic(ok ? 'award' : ab ? 'flag' : 'lock')}<span><b>${Tx`Examen ${n}`}</b><small>${ok ? Tx`Aprobado con ${ex.pct} %` : ab ? (ex ? Tx`Último resultado: ${ex.pct} %` : Tx('Abre el siguiente nivel')) : Tx('Cerrado')}</small></span></button></section>`; }).join('')}<p class="mar">${Tx`El mar`}</p></div>
  <aside class="ficha-u" id="fichau">${fichaUnidad(l, uniSel)}</aside></div>`;
}
function fichaUnidad(l, u) {
  const x = unidad(u), a = abiertaUnidad(l, u), c = C(l);
  return `<div class="fu"><p class="donde">${Tx`Unidad ${u}, nivel ${x.nivel}`}</p><h2>${esc(x.t)}</h2><p>${Tx`${esc(x.tema)}. Gramática: ${esc(enFrase(tema(l, u).t))}.`}</p>
  <ol class="lecs">${[1, 2, 3, 4].map(k => { const h = k < 4 ? lecHecha(l, u, k) : pasada(l, u), ab = k < 4 ? abiertaLec(l, u, k) : a && ([1, 2, 3].every(j => lecHecha(l, u, j)) || pasada(l, u) || saltada(l, u) || aprob(c, x.nivel)); const p = k < 4 ? c.lec[u + '.' + k] : c.pr[u]; return `<li><button data-a="lec" data-u="${u}" data-k="${k}" ${ab ? '' : 'disabled'} class="${h ? 'hecha' : ''}">${ic(h ? 'check' : !ab ? 'lock' : k === 4 ? 'flag' : k === 3 ? 'book-open-text' : 'library')}<span><b>${NOMLEC[k]}</b><small>${p ? Tx`Mejor resultado: ${p} %` : !ab ? (k === 4 && a ? Tx('Termina antes las tres lecciones') : Tx('Cerrada')) : k === 4 ? Tx('Necesitas un 80 %') : k === 3 ? Tx('Teoría, diálogo y práctica') : Tx('8 palabras nuevas')}</small></span></button></li>`; }).join('')}</ol>${a ? '' : `<p class="tr">${abiertoNivel(l, x.nivel) ? Tx('Se abre al superar la unidad anterior.') : Tx`Se abre al aprobar el examen ${NIV[NIV.indexOf(x.nivel) - 1]}.`}</p>`}<button class="bt lin" data-a="impuni" data-v="${u}">${ic('printer')}${Tx`Imprimir la unidad`}</button></div>`;
}
function rio() { /* dibuja el cauce uniendo las paradas; se ensancha hacia el mar */
  const c = $('#rio'), v = $('#agua'); if (!c || !v) return; const R = c.getBoundingClientRect(), W = c.clientWidth, H = c.scrollHeight;
  const P = [[W * .3, 0], ...$$('.parada .disco,.puente', c).map(d => { const r = d.getBoundingClientRect(), pu = d.classList.contains('puente'); return [pu ? W * .5 : r.left - R.left + r.width / 2, r.top - R.top + r.height / 2]; }), [W * .5, H]].sort((a, b) => a[1] - b[1]);
  const X = y => { let i = P.findIndex(p => p[1] >= y); if (i <= 0) i = 1; const a = P[i - 1], b = P[i], t = Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1] || 1))); return a[0] + (b[0] - a[0]) * (1 - Math.cos(Math.PI * t)) / 2; };
  const A = y => 5 + (W < 420 ? 13 : 20) * Math.pow(y / H, 1.1), L = []; for (let y = 0; y <= H + 6; y += 5) L.push([X(Math.min(y, H)), y]);
  /* ancho constante medido en perpendicular a la corriente */
  const d = lim => { const i = [], e = [], M = L.filter(p => p[1] <= lim + 5); M.forEach((p, k) => { const q = M[Math.max(0, k - 1)], r = M[Math.min(M.length - 1, k + 1)], dx = r[0] - q[0], dy = r[1] - q[1], n = Math.hypot(dx, dy) || 1, a = A(p[1]); i.push(`${(p[0] - a * dy / n).toFixed(1)} ${(p[1] + a * dx / n).toFixed(1)}`); e.push(`${(p[0] + a * dy / n).toFixed(1)} ${(p[1] - a * dx / n).toFixed(1)}`); }); return i.length > 1 ? 'M' + i.join('L') + 'L' + e.reverse().join('L') + 'Z' : ''; };
  const ac = $('.parada.actual .disco', c) || (siguiente(S.curso)?.ex && $(`.puente[data-u="${siguiente(S.curso).ex}"]`, c)), yl = !siguiente(S.curso) ? H : ac ? ac.getBoundingClientRect().top - R.top + 20 : 0;
  v.setAttribute('viewBox', `0 0 ${W} ${H}`); v.style.height = H + 'px'; v.innerHTML = `<path class="agua0" d="${d(H)}"/><path class="agua1" d="${d(yl)}"/>`;
  /* adornos de la orilla: solo donde no tapan ni el río ni los rótulos */
  const caj = $$('.disco,.rot,.puente,.tramo h2', c).map(e => { const r = e.getBoundingClientRect(); return [r.left - R.left, r.top - R.top, r.right - R.left, r.bottom - R.top]; }), T = Math.min(104, W * .23); let hz = '';
  const libre = (x, y, t) => x >= 0 && x + t <= W && y >= 0 && y + t < H - 110 && !caj.some(q => x < q[2] + 8 && x + t > q[0] - 8 && y < q[3] + 6 && y + t > q[1] - 6) && [0, .2, .4, .6, .8, 1].every(f => { const X0 = X(y + t * f), a = A(y) + 12; return X0 + a < x || X0 - a > x + t; });
  $$('.tramo', c).forEach((s, i) => { const r = s.getBoundingClientRect(), y0 = r.top - R.top, y1 = r.bottom - R.top, D = adorno(NIV[i], S.curso, oscuro()); let n = 0, ult = -999; for (let y = y0; y < y1 - T && n < 6; y += 12) { if (y - ult < T * 1.15) continue; for (const x of n % 2 ? [0, W - T, T * .5, W - T * 1.5] : [W - T, 0, W - T * 1.5, T * .5]) if (libre(x, y, T)) { hz += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(T / 100).toFixed(3)})" class="${s.classList.contains('cerrado') ? 'gris' : ''}">${D[n % D.length]}</g>`; ult = y; n++; break; } } });
  v.innerHTML += hz;
}
function vLeer(l) {
  const c = C(l);
  return `<div class="rejilla dos"><section><h2>${Tx`Lecturas`}</h2><ul class="lista">${LECT.map(x => { const a = abiertoNivel(l, x.nivel); return `<li><button data-a="lectura" data-v="${x.n}" ${a ? '' : 'disabled'}><span class="niv">${x.nivel}</span><span><b>${esc(x.t)}</b><small>${!a ? Tx`Se abre en ${x.nivel}` : c.lect[x.n] ? Tx`Leída, ${c.lect[x.n]} %` : Tx('Texto y tres preguntas')}</small></span>${ic(a ? (c.lect[x.n] ? 'check' : 'chevron-right') : 'lock')}</button></li>`; }).join('')}</ul></section>
  <section><h2>${Tx`Conversaciones`}</h2><ul class="lista">${U.map(u => { const a = lecHecha(l, u.n, 1) || pasada(l, u.n) || saltada(l, u.n) || aprob(c, u.nivel); return `<li><button data-a="charla" data-v="${u.n}" ${a ? '' : 'disabled'}><span class="niv">${u.nivel}</span><span><b>${esc(u.t)}</b><small>${a ? (c.dial[u.n] > 1 ? Tx('Hecha de memoria') : c.dial[u.n] ? Tx('Hecha') : Tx('Una escena con dos papeles')) : Tx('Se abre con la primera lección de la unidad')}</small></span>${ic(a ? (c.dial[u.n] ? 'check' : 'chevron-right') : 'lock')}</button></li>`; }).join('')}</ul></section>
  <section class="ancho"><h2>${Tx`Cultura`}</h2><ul class="lista col3">${LV.c[l].map((x, i) => `<li><button data-a="cultura" data-v="${i}">${ic('landmark')}<span><b>${esc(x[0])}</b><small>${Tx`Un minuto de lectura`}</small></span>${ic('chevron-right')}</button></li>`).join('')}</ul></section></div>`;
}

/* ---- Vocabulario ---- */
function filtradas() {
  const l = S.curso, c = C(l), q = plano(filtro.q.toLowerCase().trim()), li = filtro.e[0] === '#' ? new Set(c.listas[+filtro.e.slice(1)]?.k || []) : null;
  const r = todasClaves(l).filter(k => {
    const w = palabra(k), p = c.pal[k]; if (filtro.t !== '0' && (w.pack || String(uDe(k))) !== filtro.t) return false;
    if (li ? !li.has(k) : filtro.e === 'fav' ? !(p && p.fav) : filtro.e === 'apr' ? !['apr', 'cur'].includes(estado(l, k)) : filtro.e === 'dif' ? !(p && p.ko > 0 && p.ko >= p.ok * .4) : filtro.e !== 'todas' && estado(l, k) !== filtro.e) return false;
    return !q || [sg(w, l), w[l][0], w.ca?.[0], w.va?.[0]].some(x => x && plano(x.toLowerCase()).includes(q));
  });
  if (filtro.o === 'az') r.sort((a, b) => quitaArt(l, norma(palabra(a)[l][0])).localeCompare(quitaArt(l, norma(palabra(b)[l][0])), 'es'));
  else if (filtro.o === 'fallos') r.sort((a, b) => (c.pal[b]?.ko || 0) - (c.pal[a]?.ko || 0));
  return r;
}
function filas() {
  const l = S.curso, f = filtradas(), li = filtro.e[0] === '#'; if (!f.length) return `<div class="vacio">${gato(filtro.q ? 'duda' : 'duerme')}<p>${filtro.q ? Tx('Ninguna palabra coincide con la búsqueda.') : li ? Tx('Esta lista está vacía. Abre una palabra y añádela desde su ficha.') : filtro.e === 'fav' ? Tx('Todavía no tienes favoritas. Toca la estrella de una palabra para guardarla aquí.') : filtro.e === 'rep' ? Tx('Nada que repasar por ahora.') : filtro.e === 'apr' ? Tx('Aquí verás las palabras que vayas aprendiendo en las lecciones.') : filtro.e === 'dif' ? Tx('Aquí aparecerán las palabras que más se te resisten.') : Tx('Ninguna palabra coincide con estos filtros.')}</p>${filtro.q || filtro.t !== '0' || filtro.e !== 'todas' ? `<button class="bt sec" data-a="limpia">${Tx`Quitar filtros`}</button>` : ''}</div>`;
  return `<ul class="pals">${f.map(k => { const w = palabra(k), t = w[l], e = estado(l, k), p = C(l).pal[k]; return `<li><button class="pal" data-a="pal" data-k="${k}"><i class="pt ${e}" title="${NEST[e]}"></i><span><b ${lang(l)}>${esc(t[0])}</b><small>${esc(sg(w, l))}</small></span></button>${btAudio(l, t[0])}<button class="bt-fav ${p && p.fav ? 'on' : ''}" data-a="fav" data-k="${k}" aria-pressed="${!!(p && p.fav)}" aria-label="${Tx`Favorita: ${esc(t[0])}`}">${estrella(p && p.fav)}</button></li>`; }).join('')}</ul>`;
}
const nFav = l => Object.keys(C(l).pal).filter(k => C(l).pal[k].fav && palabra(k)?.[l]).length;
function vVocab() {
  const l = S.curso, c = C(l), tot = todasClaves(l).length, E = [['todas', Tx('Todas'), tot], ['rep', Tx('Por repasar'), cuenta(l, 'rep')], ['apr', Tx('Aprendidas'), cuenta(l, 'apr') + cuenta(l, 'cur')], ['dif', Tx('Difíciles'), Object.values(c.pal).filter(p => p.ko > 0 && p.ko >= p.ok * .4).length], ['fav', Tx('Favoritas'), nFav(l)], ...c.listas.map((x, i) => ['#' + i, esc(x.n), x.k.length])], rep = porRepasar(l).length, li = filtro.e[0] === '#';
  return `${cabecera(Tx('Palabras'), Tx`${tot} palabras y frases en ${LG[l].en}.`, selCurso())}
  <div class="filtros tres"><label class="busca">${ic('search')}<input id="busca" type="search" placeholder="${Tx`Busca una palabra`}" value="${esc(filtro.q)}" aria-label="${Tx`Buscar palabra`}" autocapitalize="off" autocorrect="off" spellcheck="false"></label><select id="ftema" aria-label="${Tx`Tema`}"><option value="0">${Tx`Todos los temas`}</option>${opTemas(filtro.t)}</select><select id="forden" aria-label="${Tx`Orden`}">${[['curso', Tx('Orden del curso')], ['az', Tx('De la A a la Z')], ['fallos', Tx('Más falladas primero')]].map(([v, t]) => `<option value="${v}" ${filtro.o === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  <div class="chips" role="group" aria-label="${Tx`Estado y listas`}">${E.map(([k, t, n]) => `<button data-a="fest" data-v="${k}" aria-pressed="${filtro.e === k}">${k[0] === '#' ? ic('list-plus') : ''}${t} <b>${n}</b></button>`).join('')}<button class="nueva" data-a="nlista">${ic('plus')}${Tx`Nueva lista`}</button></div>
  <div class="acc-v"><button class="bt pri" data-a="repasar" ${rep ? '' : 'disabled'}>${ic('repeat')}${rep ? Tx`Repasar ${Math.min(rep, 20)}` : Tx('Nada que repasar')}</button><button class="bt sec" data-a="practlista">${ic('zap')}${Tx`Practicar estas`}</button><button class="bt lin" data-a="implista">${ic('printer')}${Tx`Imprimir`}</button>${li ? `<button class="bt peligro" data-a="blista">${ic('trash-2')}${Tx`Borrar lista`}</button>` : ''}</div><div id="filas">${filas()}</div>`;
}
const chipsListas = k => C().listas.map((x, i) => `<button data-a="enlista" data-k="${k}" data-v="${i}" aria-pressed="${x.k.includes(k)}">${esc(x.n)}</button>`).join('') + `<button class="nueva" data-a="nlista" data-k="${k}">${ic('plus')}${Tx`Nueva lista`}</button>`;
function fichaPalabra(k) {
  const l = S.curso, w = palabra(k), t = w[l], p = C(l).pal[k], e = estado(l, k), g = t[1] === 'm' ? Tx(' masculino') : t[1] === 'f' ? Tx(' femenino') : '';
  return `<div class="tarjeta"><span class="cat">${w.pack ? esc(PACK[w.pack].t) : `${CAT[w.cat]}${g}, ${esc(unidad(uDe(k)).tema.toLowerCase())}`}</span><div class="grande ${w.cat === 'f' ? 'larga' : ''}">${btAudio(l, t[0])}<h2 ${lang(l)}>${esc(t[0])}</h2><button class="bt-fav ${p && p.fav ? 'on' : ''}" data-a="fav" data-k="${k}" aria-pressed="${!!(p && p.fav)}" aria-label="${Tx`Favorita`}">${estrella(p && p.fav)}</button></div>${t[2] ? `<p class="fon">[${esc(t[2])}]${t[3] ? ` <span>${Tx`acento: ${esc(t[3])}`}</span>` : ''}</p>` : ''}<p class="sig">${esc(sg(w, l))}</p>
  ${w.e ? `<div class="ejem">${btAudio(l, w.e[l])}<div><p ${lang(l)}>${esc(w.e[l])}</p><p class="tr">${esc(sg(w.e, l))}</p></div></div>` : ''}${compara(l, w)}
  <p class="est"><i class="pt ${e}"></i><span>${NEST[e]}${p && p.ok + p.ko ? Tx`. ${pl(p.ok, 'acierto')} y ${pl(p.ko, 'fallo')}. Próximo repaso: ${p.d <= hoy() ? Tx('hoy') : p.d.split('-').reverse().slice(0, 2).join('/')}` : ''}</span></p>${p && p.ok + p.ko ? (f => `<div class="fuerza"><span>${Tx`Probabilidad de que la recuerdes hoy`}</span><b>${f} %</b><i class="mini-b"><em style="width:${f}%"></em></i></div>`)(Math.round(fuerza(l, k) * 100)) : ''}
  <h3>${Tx`Mis listas`}</h3><div class="chips" id="chlistas" role="group" aria-label="${Tx`Mis listas`}">${chipsListas(k)}</div><label class="nota-l"><span>${Tx`Mi nota`}</span><textarea id="nota" data-k="${k}" rows="2" maxlength="300" placeholder="${Tx`Un truco para recordarla`}">${esc(C(l).notas[k] || '')}</textarea></label><p class="tr">${Tx`Transcripción fonética orientativa${l === 'arn' ? Tx(', hecha con las reglas de la gramática oficial') : ''}.`}</p></div>`;
}

/* ---- Gramática ---- */
function vGram() {
  const l = S.curso, sub = ruta[1] || 'temas';
  if (sub === 'tema') return vTema(l, Math.min(20, Math.max(1, +ruta[2] || 1)));
  const tabs = `<nav class="tabs" aria-label="${Tx`Secciones de Gramática`}">${[['temas', Tx('Temas')], ['verbos', Tx('Verbos')], ['variedades', Tx('Variedades')]].map(([k, t]) => `<a href="#/gramatica/${k}" ${sub === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (sub === 'verbos') return cabecera(Tx('Verbos'), Tx('Tablas de los verbos que usa el curso.'), selCurso()) + tabs + vVerbos(l);
  if (sub === 'variedades') return cabecera(Tx('Variedades'), Tx`Cómo cambia el ${LG[l].en} según el lugar.`, selCurso()) + tabs + vVar(l);
  const dom = Object.values(C(l).gram).filter(x => x >= 80).length;
  return `${cabecera(Tx('Gramática'), Tx`${dom} de 20 temas dominados.`, selCurso())}${tabs}${NIV.map(n => `<section class="gn"><h2>${n}</h2><ul class="lista col2">${LV.g[l].filter((_, i) => U[i].nivel === n).map(g => { const p = C(l).gram[g.n]; return `<li><a href="#/gramatica/tema/${g.n}"><span class="niv">${g.n}</span><span><b>${esc(g.t)}</b><small>${p >= 80 ? Tx('Dominado') : p ? Tx`Mejor resultado: ${p} %` : Tx('Teoría, ejercicios y prueba')}</small></span>${ic(p >= 80 ? 'check' : 'chevron-right')}</a></li>`; }).join('')}</ul></section>`).join('')}`;
}
function vTema(l, g) {
  const x = tema(l, g), p = C(l).gram[g];
  return `<a class="atras" href="#/gramatica/temas">${ic('arrow-left')}${Tx`Todos los temas`}</a><article class="lectura-g"><header><p class="donde">${Tx`Tema ${g}, nivel ${U[g - 1].nivel}`}</p><h1>${esc(x.t)}</h1></header>${teoria(l, g)}<div class="s-acc"><button class="bt lin" data-a="imptema" data-v="${g}">${ic('printer')}${Tx`Imprimir`}</button><button class="bt sec" data-a="gpract" data-v="${g}">${ic('pencil')}${Tx`Practicar`}</button><button class="bt pri" data-a="gfin" data-v="${g}">${ic('flag')}${Tx`Prueba final`}</button></div><p class="tr">${p ? Tx`Mejor resultado en la prueba final: ${p} %.` : Tx('El tema cuenta como dominado con un 80 % en la prueba final.')}</p>
  <nav class="pasos" aria-label="${Tx`Otros temas`}">${g > 1 ? `<a href="#/gramatica/tema/${g - 1}">${ic('arrow-left')}<span>${esc(tema(l, g - 1).t)}</span></a>` : '<span></span>'}${g < 20 ? `<a href="#/gramatica/tema/${g + 1}" class="sig"><span>${esc(tema(l, g + 1).t)}</span>${ic('chevron-right')}</a>` : ''}</nav></article>`;
}
function vVerbos(l) {
  const v = {}; CONJ[l].forEach(c => (v[c.v] = v[c.v] || []).push(c)); const ns = Object.keys(v).sort((a, b) => a.localeCompare(b, 'es')), s = v[ruta[2]] ? ruta[2] : ns[0];
  return `<div class="chips" role="group" aria-label="${Tx`Verbo`}">${ns.map(n => `<a href="#/gramatica/verbos/${encodeURIComponent(n)}" ${n === s ? 'aria-current="true"' : ''} ${lang(l)}>${esc(n)}</a>`).join('')}</div><button class="bt pri" data-a="verbos">${ic('zap')}${Tx`Practicar 10 formas`}</button><div class="conjs">${v[s].map(c => `<section class="conj"><h3>${esc(c.t)}</h3><table><tbody>${c.f.map(f => `<tr><th scope="row">${esc(f[0])}</th><td ${lang(l)}>${esc(f[1].join(', '))}</td></tr>`).join('')}</tbody></table></section>`).join('')}</div>`;
}
const pend = s => /pendiente de revisión|pendiente de contrastar/i.test(s) ? `<li class="pdte">${esc(s)}</li>` : `<li>${esc(s)}</li>`;
function vVar(l) {
  const v = LV.v[l];
  return `<p class="intro">${esc(v.intro)}</p><div class="tabla" tabindex="0" role="region" aria-label="${Tx`Comparación`}"><table><thead><tr>${v.tabla.cab.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${v.tabla.filas.map(f => `<tr>${f.map((c, i) => i ? `<td>${c === '?' ? `<span class="sin">${Tx`sin verificar`}</span>` : esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="vars">${v.lista.map(x => `<section class="var"><h2>${esc(x.n)}</h2><p class="tr">${esc(x.z)}</p><h3>${Tx`Pronunciación`}</h3><ul>${x.p.map(pend).join('')}</ul><h3>${Tx`Gramática`}</h3><ul>${x.m.map(pend).join('')}</ul><h3>${Tx`Palabras`}</h3><ul>${x.l.map(pend).join('')}</ul></section>`).join('')}</div>
  <section class="fuentes"><h2>${Tx`Fuentes`}</h2><ul>${v.fuentes.map(f => `<li>${esc(f)}</li>`).join('')}</ul><p class="tr">${Tx`Lo que aparece como pendiente de revisión no se ha podido confirmar y no entra en los ejercicios.`}</p></section>`;
}

/* ---- Perfil ---- */
function vPerfil() {
  const l = S.curso, dias = Array.from({ length: 7 }, (_, i) => masDias(i - 6)), mx = Math.max(S.meta, ...dias.map(d => S.dias[d]?.xp || 0)), T = Object.values(S.dias).reduce((a, d) => ({ s: a.s + (d.seg || 0), e: a.e + (d.ej || 0), o: a.o + (d.ok || 0) }), { s: 0, e: 0, o: 0 }), nv = nivelXP(), a = xpDe(nv), b = xpDe(nv + 1), h = Math.floor(T.s / 3600), m = Math.floor(T.s % 3600 / 60), c = C(l);
  const sub = ['logros', 'ajustes'].includes(ruta[1]) ? ruta[1] : 'resumen', cab = `${sub === 'ajustes' ? cabecera(Tx('Ajustes'), Tx('Cada cambio se guarda solo.'), `<div class="cab-b">${marcaM()}${btTema()}</div>`) : cabecera(S.nombre ? esc(S.nombre) : Tx('Perfil'), Tx`Nivel de constancia ${nv}. Te faltan ${b - S.xp} puntos para el ${nv + 1}.`, `<div class="cab-b">${marcaM()}${btTema()}${btAjustes()}<a class="avatar" href="#/perfil/logros" aria-label="${Tx`El armario del gato`}">${gato('normal')}</a></div>`)}<nav class="tabs" aria-label="${Tx`Secciones de Perfil`}">${[['resumen', Tx('Progreso')], ['logros', Tx('Medallas y armario')], ['ajustes', Tx('Ajustes')]].map(([k, t]) => `<a href="#/perfil/${k}" ${sub === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  if (sub === 'logros') return cab + `<div class="rejilla dos">${armario()}
  <section class="panel ancho"><h2>${Tx`Medallas`}</h2><ul class="medallas">${MED.map(([id, i, n, d]) => `<li class="${S.med[id] ? 'on' : ''}"><span>${ic(S.med[id] ? i : 'lock')}</span><b>${n}</b><small>${d}</small></li>`).join('')}</ul></section>
  <section class="panel"><h2>${Tx`Recompensas`}</h2><p>${Tx`Tienes`} <b>${pl(S.cantos, 'canto')}</b> ${Tx`del río. Los ganas con el objetivo diario, los retos y los exámenes.`}</p><button class="bt sec" data-a="prot" ${S.cantos < 30 || S.prot >= 2 ? 'disabled' : ''}>${ic('snowflake')}${Tx`Protector de racha, 30 cantos`}</button><p class="tr">${Tx`Guardados: ${S.prot} de 2. Se gasta solo si un día no estudias.`}</p></section>
  <section class="panel"><h2>${Tx`Diplomas`}</h2>${NIV.some(n => aprob(c, n)) ? `<p>${Tx`Descarga una imagen por cada nivel aprobado de ${LG[l].en}.`}</p><div class="s-acc iz">${NIV.filter(n => aprob(c, n)).map(n => `<button class="bt sec" data-a="diploma" data-v="${n}">${ic('download')}${Tx`Diploma ${n}`}</button>`).join('')}</div>` : `<p>${Tx`Al aprobar un examen podrás descargar aquí tu diploma de ${LG[l].en}.`}</p>`}<p class="tr">${Tx`Es un recuerdo personal, sin validez oficial.`}</p></section></div>`;
  if (sub === 'ajustes') return cab + vAjustes();
  return cab + `<div class="rejilla dos">
  <section class="panel"><h2>${Tx`Últimos siete días`}</h2><div class="barras" role="img" aria-label="${Tx`Puntos por día: ${dias.map(d => `${d.slice(8)}, ${S.dias[d]?.xp || 0}`).join('; ')}`}">${dias.map(d => { const x = S.dias[d]?.xp || 0; return `<div><b>${x || ''}</b><i class="${x >= S.meta ? 'ok' : ''}" style="height:${Math.max(x ? 4 : 1, x / mx * 100)}%"></i><small>${'DLMXJVS'[new Date(d + 'T12:00').getDay()]}</small></div>`; }).join('')}<span class="meta-l" style="bottom:calc(22px + (100% - 44px) * ${S.meta / mx})"></span></div><p class="tr">${Tx`La línea marca tu objetivo diario de ${S.meta} puntos.`}</p></section>
  <section class="panel"><h2>${Tx`Estadísticas`}</h2><dl class="cifras"><div><dt>${Tx`Tiempo de estudio`}</dt><dd>${h ? h + ' h ' : ''}${m} min</dd></div><div><dt>${Tx`Ejercicios`}</dt><dd>${T.e}</dd></div><div><dt>${Tx`Aciertos`}</dt><dd>${T.e ? Math.round(T.o / T.e * 100) + ' %' : Tx('Sin datos')}</dd></div><div><dt>${Tx`Racha`}</dt><dd>${pl(racha(), 'día')}</dd></div><div><dt>${Tx`Palabras aprendidas`}</dt><dd>${cuenta(l, 'apr') + cuenta(l, 'cur')}</dd></div><div><dt>${Tx`Por repasar`}</dt><dd>${cuenta(l, 'rep')}</dd></div><div><dt>${Tx`Temas dominados`}</dt><dd>${Tx`${Object.values(c.gram).filter(x => x >= 80).length} de 20`}</dd></div><div><dt>${Tx`Recuerdas ahora`}</dt><dd>${pl(retenidas(l), 'palabra')}</dd></div><div><dt>${Tx`Puntos`}</dt><dd>${S.xp}</dd></div></dl></section>
  <section class="panel ancho"><h2>${Tx`Tu actividad`}</h2>${calendario()}</section>
  <section class="panel"><h2>${Tx`Destrezas en ${LG[l].en}`}</h2>${Object.values(c.hab).some(h => h[1]) ? `<ul class="partes">${Object.entries(NHAB).map(([k, t]) => { const h = c.hab[k], p = h && h[1] ? Math.round(h[0] / h[1] * 100) : null; return `<li><span>${t}</span><b>${p === null ? Tx('Sin datos') : p + ' %'}</b><i><em style="width:${p || 0}%"></em></i></li>`; }).join('')}</ul>` : `<p>${Tx`Aquí verás qué se te da mejor en cuanto hagas unos ejercicios.`}</p>`}</section>
  <section class="panel"><h2>${Tx`Próximos repasos`}</h2>${prevision(l)}</section>
  <section class="panel ancho"><h2>${Tx`Progreso por nivel`}</h2><div class="tabla" tabindex="0" role="region" aria-label="${Tx`Progreso por nivel`}"><table class="niveles"><thead><tr><th scope="col">${Tx`Idioma`}</th>${NIV.map(n => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${CURSOS.map(x => `<tr style="--agua:var(--${x})"><th scope="row">${LG[x].n}</th>${NIV.map(n => { const p = S.cur[x] ? pctNivel(x, n) : 0, ok = S.cur[x] && aprob(S.cur[x], n); return `<td class="${ok ? 'ok' : ''}">${ok ? ic('check') + Tx('Aprobado') : p + ' %'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><p class="tr">${Tx`El nivel solo sube al aprobar su examen. Es orientativo: no sustituye a un certificado oficial.`}</p></section>
</div>`;
}
function calendario() { /* 26 semanas; el tono sube con los puntos del día */
  const S0 = new Date(semana() + 'T12:00'), N = 26, sem0 = Array.from({ length: N }, (_, i) => masDias((i - N + 1) * 7, S0)), act = Object.values(S.dias).filter(d => d.xp > 0).length;
  return `<div class="cal" role="img" aria-label="${Tx`${pl(act, 'día')} con actividad en total`}"><div class="cal-d"><span></span>${[DSEM[1], '', DSEM[3], '', DSEM[5], '', DSEM[0]].map(x => `<span>${x}</span>`).join('')}</div>${sem0.map((s, i) => { const f = new Date(s + 'T12:00'), m = i === 0 ? '' : f.getDate() <= 7 ? MESC[f.getMonth()] : ''; return `<div class="cal-s"><span>${m}</span>${Array.from({ length: 7 }, (_, d) => { const k = masDias(d, f), x = S.dias[k]?.xp || 0; return k > hoy() ? '<i class="no"></i>' : `<i class="c${x <= 0 ? 0 : x < S.meta / 2 ? 1 : x < S.meta ? 2 : x < S.meta * 2 ? 3 : 4}" title="${Tx`${k.split('-').reverse().slice(0, 2).join('/')}: ${x} puntos`}"></i>`; }).join('')}</div>`; }).join('')}</div><p class="tr">${Tx`${act ? Tx`${pl(act, 'día')} con actividad. ` : ''}Más intenso cuanto más te acercas al objetivo o lo superas.`}</p>`;
}
function prevision(l) {
  const P = Object.entries(C(l).pal).filter(([k, p]) => palabra(k)?.[l] && p.ok + p.ko); if (!P.length) return `<p>${Tx`Cuando estudies palabras, aquí verás cuántas toca repasar cada día.`}</p>`;
  const D = Array.from({ length: 7 }, (_, i) => masDias(i)), n = D.map((d, i) => P.filter(([, p]) => i ? p.d === d : p.d <= d).length), mx = Math.max(1, ...n);
  return `<ul class="prev">${D.map((d, i) => `<li><span>${i === 0 ? Tx('Hoy') : i === 1 ? Tx('Mañana') : [Tx('Domingo'), Tx('Lunes'), Tx('Martes'), Tx('Miércoles'), Tx('Jueves'), Tx('Viernes'), Tx('Sábado')][new Date(d + 'T12:00').getDay()]}</span><i><em style="width:${n[i] / mx * 100}%"></em></i><b>${n[i]}</b></li>`).join('')}</ul>`;
}

/* ---- Bienvenida ---- */
function vHola() { return `<div class="hola">${btTema('hola-tema')}${selUI('uihola', 'hola-ui')}<div class="hola-t">${gato('normal')}<div><p class="hola-m">LinguaViva</p><h1>${Tx`Cinco lenguas, cinco ríos`}</h1><p>${Tx`Aprende desde las primeras palabras hasta el nivel C1. Elige por dónde empezar. Puedes cambiar cuando quieras y cada idioma guarda su propio progreso.`}</p></div></div><ul>${CURSOS.map(l => `<li><button data-a="curso" data-l="${l}" style="--agua:var(--${l});--agua-t:var(--${l}-t)">${escena(l, oscuro(), '', '640 0 440 440')}<span class="h-t"><b>${LG[l].n}</b><span ${lang(l)}>${esc(U[0].d[0][l].split(/[.!]/)[0])}</span><small>${{ it: Tx('Italiano estándar'), arn: Tx('Occitano de la Val d’Aran'), ca: Tx('Estándar central, norma del IEC'), va: Tx('Norma de la AVL'), arg: Tx('Ortografía oficial de 2023') }[l]}</small></span></button></li>`).join('')}</ul></div>`; }

/* ---- diálogos modales ---- */
let volver = null;
function modal(h, cls = '') { const d = $('#modal'); if (!d.open) volver = document.activeElement; d.className = cls; d.innerHTML = `<div class="m-in"><button class="bt-ic m-x" data-a="mx" aria-label="${Tx`Cerrar`}">${ic('x')}</button>${h}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; }
function cierraModal() { const d = $('#modal'); if (d.open) d.close(); }
function pregunta(t, p, si, f, pel) { modal(`<h2>${t}</h2><p>${p}</p><div class="s-acc"><button class="bt sec" data-a="mx">${Tx`Cancelar`}</button><button class="bt ${pel ? 'peligro' : 'pri'}" id="msi">${si}</button></div>`); $('#msi').onclick = () => { cierraModal(); f(); }; }
/* ---- pintar y navegar ---- */
function pinta(foco) {
  aplicaTema(); ruta = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); if (!NAV.some(n => n[0] === ruta[0])) ruta = ['inicio'];
  const l = S.curso, M = $('#vista'); document.body.classList.toggle('sin-curso', !l);
  if (!l) { $('#nav').innerHTML = ''; M.className = ''; M.innerHTML = vHola(); document.title = 'LinguaViva'; return; }
  if (!S.bien) { document.body.classList.add('sin-curso'); document.body.style.setProperty('--agua', `var(--${l})`); document.body.style.setProperty('--agua-t', `var(--${l}-t)`); $('#nav').innerHTML = ''; M.className = 'v-bien'; M.innerHTML = vBienv(); document.title = 'LinguaViva'; return; }
  document.body.style.setProperty('--agua', `var(--${l})`); document.body.style.setProperty('--agua-t', `var(--${l}-t)`);
  $('#nav').innerHTML = `<a class="marca" href="#/inicio">${gato('normal')}<span>LinguaViva</span></a>` + NAV.map(([k, i, t]) => `<a href="#/${k}" ${ruta[0] === k ? `aria-current="${ruta[1] === 'ajustes' ? 'true" class="p-aj' : 'page'}"` : ''}>${ic(i)}<span>${t}</span></a>`).join('') + `<a class="n-aj" href="#/perfil/ajustes" ${ruta[1] === 'ajustes' ? 'aria-current="page"' : ''}>${ic('settings')}<span>${Tx`Ajustes`}</span></a>`;
  M.className = 'v-' + ruta[0] + (foco ? ' entra' : ''); M.innerHTML = { inicio: vInicio, aprender: vAprender, practicar: vPracticar, vocabulario: vVocab, gramatica: vGram, perfil: vPerfil }[ruta[0]](); document.title = NAV.find(n => n[0] === ruta[0])[2] + Tx(' en LinguaViva');
  if (ruta[1] === 'ajustes') infoAudio();
  { const c = $('.cal'); if (c) c.scrollLeft = c.scrollWidth; }
  { const t = $('.tabs [aria-current]'), n = t && t.parentElement; if (n && n.scrollWidth > n.clientWidth) n.scrollLeft = t.offsetLeft - n.offsetLeft - (n.clientWidth - t.offsetWidth) / 2; }
  if (ruta[0] === 'aprender' && $('#rio')) { rio(); if (foco) { const a = $('.parada.actual'); if (a && a.getBoundingClientRect().top > innerHeight * .75) a.scrollIntoView({ block: 'center' }); } }
}
addEventListener('hashchange', () => { if (JG) cierraJuego(false); if (SES && fase !== 'fin') { S.ses = SES; window.SES = null; document.body.classList.remove('en-sesion'); $('#sesion').hidden = true; $('#sesion').innerHTML = ''; $('#app').inert = false; if (audioEl) audioEl.pause(); guardar(); } else if (SES) { cierraSesion(); } cierraModal(); scrollTo(0, 0); pinta(true); $('#vista').focus({ preventScroll: true }); });
let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(rio, 60); });
/* con el teclado del móvil abierto, la sesión se ajusta al hueco visible */
if (window.visualViewport) { const vv = visualViewport, aj = () => { const s = $('#sesion'), t = vv.scale === 1 && innerHeight - vv.height > 80; s.style.top = t ? vv.offsetTop + 'px' : ''; s.style.bottom = t ? 'auto' : ''; s.style.height = t ? vv.height + 'px' : ''; document.body.classList.toggle('bajo', vv.scale === 1 && vv.height < 290); if (vv.height < 480 && SES && document.activeElement?.id === 'resp') document.activeElement.scrollIntoView({ block: 'center' }); }; vv.addEventListener('resize', aj); vv.addEventListener('scroll', aj); }
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (S.tema === 'auto' && !SES && !JG && !$('#modal').open) pinta(); else aplicaTema(); });
if (document.fonts) document.fonts.ready.then(() => rio());

/* ---- acciones ---- */
const ACC = {
  ...ACCAJ, ...ACCT, ...ACCJ, ...ACCR,
  son: b => suena(b.dataset.l, b.dataset.t, !!b.dataset.lento, b), mx: cierraModal,
  curso: b => { const nuevo = !S.curso; S.curso = b.dataset.l; C(); uniSel = 0; filtro = F0(); ambito = 'mias'; if (S.ses && S.ses.l !== S.curso) S.ses = null; guardar(); cierraModal(); if (nuevo) { pasoB = 0; if (!S.bien) scrollTo(0, 0); else ir('inicio'); } pinta(); },
  cursos: () => modal(`<h2>${Tx`Cambiar de curso`}</h2><ul class="idiomas">${CURSOS.map(x => `<li><button data-a="curso" data-l="${x}" class="${x === S.curso ? 'act' : ''}" style="--agua:var(--${x});--agua-t:var(--${x}-t)">${chapa(x)}<span class="nom"><b>${LG[x].n}</b><small>${S.cur[x] && S.cur[x].xp ? Tx`${pctCurso(x)} % del recorrido` : Tx('Sin empezar')}</small></span></button></li>`).join('')}</ul><div class="ui-pie"><span>${Tx`Idioma de la web`}</span>${selUI('uimodal')}</div>`),
  lec: b => { const u = +b.dataset.u, k = +b.dataset.k, l = S.curso; cierraModal(); if (!abiertaUnidad(l, u)) return; empieza(k === 4 ? prueba(l, u) : leccion(l, u, k)); },
  retoma: () => { if (S.ses && S.ses.q[S.ses.i]) { window.SES = S.ses; abreSesion(); } else { S.ses = null; guardar(); pinta(); } },
  unidad: b => { uniSel = +b.dataset.u; $$('.parada').forEach(p => p.classList.toggle('sel', p === b)); if (getComputedStyle($('#fichau')).display === 'none') modal(fichaUnidad(S.curso, uniSel)); else $('#fichau').innerHTML = fichaUnidad(S.curso, uniSel); },
  examen: b => { const l = S.curso, n = b.dataset.u, e = C(l).ex[n]; if (!abiertoNivel(l, n)) { aviso(Tx`Se abre al aprobar el examen ${NIV[NIV.indexOf(n) - 1]}.`); return; } const h = U.filter(u => u.nivel === n).every(u => pasada(l, u.n)); pregunta(Tx`Examen ${n}`, Tx`Son unas 30 preguntas en cuatro partes: vocabulario, gramática, comprensión lectora y ${AUD[l] ? Tx('auditiva') : Tx('pronunciación. No hay una voz fiable en ') + LG[l].en + Tx(', así que esa parte sustituye a la auditiva')}. Verás los fallos al final. Necesitas un 75 % en total y un 50 % en cada parte.${h || e?.ok ? '' : Tx(' Aún no has terminado las unidades de este nivel, pero puedes presentarte si ya lo dominas.')}`, Tx('Empezar el examen'), () => empieza(examen(l, n))); },
  busca: abreBusca, aviso: b => aviso(b.dataset.v), irpract: () => ir('practicar'), irpack: b => { cierraModal(); ir('practicar/basicos/' + b.dataset.v); }, irunidad: b => { cierraModal(); uniSel = +b.dataset.v; ir('aprender'); setTimeout(() => $(`.parada[data-u="${uniSel}"]`)?.scrollIntoView({ block: 'center' }), 60); },
  nivel: () => pregunta(Tx('Prueba de nivel'), Tx`Seis preguntas por nivel, de A1 en adelante. Se para cuando aciertas menos de cinco, así que puede durar entre 2 y 12 minutos. No necesitas prepararte nada.`, Tx('Empezar la prueba'), () => empieza(pruebaNivel(S.curso))),
  ponini: b => { const c = C(SES.l); c.ini = Math.max(c.ini, +b.dataset.v); uniSel = 0; cierraSesion(); ir('aprender'); },
  mixta: () => empieza(mixta(S.curso)), modo: b => { const j = JG; if (j) cierraJuego(false); MOD[b.dataset.v](S.curso); }, basico: b => empieza(basico(S.curso, b.dataset.v)),
  jsal: () => cierraJuego(), jfin: () => cierraJuego(), jop: b => jop(+b.dataset.i), jsig: () => { JG.i++; deQue(); }, gira: () => { JG.dorso = !JG.dorso; tarjeta(); }, sabia: b => { const ok = b.dataset.v === '1', k = JG.q[JG.i], n = !C(JG.l).pal[k]; apunta(ok, k); if (n) repasa(JG.l, k, ok); JG.i++; JG.dorso = false; tarjeta(); }, mcarta: b => carta(+b.dataset.i),
  graba: grabar, oyeme, dicha: b => { const ok = b.dataset.v === '1', k = JG.q[JG.i]; JG.n++; if (!ok && C(JG.l).pal[k]) { C(JG.l).pal[k].d = hoy(); } JG.i++; clearTimeout(JG.esp); if (graba && graba.state === 'recording') { graba.onstop = null; graba.stop(); } if (JG.url) { URL.revokeObjectURL(JG.url); JG.url = null; } pronuncia(); },
  toca, oirtodo: oirTodo, pista, diploma: b => diploma(b.dataset.v), recuerda: recordatorio,
  nlista: b => { const k = b.dataset.k; modal(`<h2>${Tx`Nueva lista`}</h2><label class="nota-l"><span>${Tx`Nombre`}</span><input id="nomlista" type="text" maxlength="30" autocomplete="off"></label><div class="s-acc"><button class="bt sec" data-a="${k ? 'pal' : 'mx'}" data-k="${k || ''}">${Tx`Cancelar`}</button><button class="bt pri" data-a="glista" data-k="${k || ''}">${Tx`Crear lista`}</button></div>`); $('#nomlista').focus(); },
  glista: b => { const n = $('#nomlista').value.trim(), L = C().listas, k = b.dataset.k; if (!n) { aviso(Tx('Ponle un nombre a la lista.')); return; } if (L.some(x => x.n.toLowerCase() === n.toLowerCase())) { aviso(Tx('Ya tienes una lista con ese nombre.')); return; } L.push({ n, k: k ? [k] : [] }); guardar(); sucio = true; if (k) modal(fichaPalabra(k)); else { filtro.e = '#' + (L.length - 1); cierraModal(); } },
  enlista: b => { const x = C().listas[+b.dataset.v], k = b.dataset.k, i = x.k.indexOf(k); if (i < 0) x.k.push(k); else x.k.splice(i, 1); guardar(); sucio = true; $('#chlistas').innerHTML = chipsListas(k); },
  blista: () => { const i = +filtro.e.slice(1), x = C().listas[i]; pregunta(Tx('Borrar la lista'), Tx`Se borra «${esc(x.n)}». Las palabras y su progreso se quedan.`, Tx('Borrar lista'), () => { C().listas.splice(i, 1); filtro.e = 'todas'; if (ambito[0] === 'l') ambito = 'mias'; guardar(); pinta(); }, true); },
  repasar: () => empieza(repaso(S.curso, porRepasar(S.curso).slice(0, S.nrep).concat(porRepasar(S.curso).length ? [] : toma(Object.keys(C().pal), 15)))),
  errores: () => empieza(errores(S.curso)), verbos: () => empieza(verbos(S.curso)),
  tema: b => { cierraModal(); ir('gramatica/tema/' + b.dataset.v); }, lectura: b => { cierraModal(); empieza(lectura(S.curso, +b.dataset.v)); }, charla: b => charla(+b.dataset.v),
  cultura: b => { const c = LV.c[S.curso][+b.dataset.v]; modal(`<h2>${esc(c[0])}</h2><p>${esc(c[2])}</p>`); },
  fest: b => { filtro.e = b.dataset.v; pinta(); }, limpia: () => { filtro = F0(); pinta(); }, pal: b => modal(fichaPalabra(b.dataset.k)),
  fav: b => { const k = b.dataset.k, P = C().pal, p = P[k] || (P[k] = { i: 0, e: 2.3, n: 0, ko: 0, ok: 0, d: hoy() }); p.fav = !p.fav; if (!p.fav && !(p.ok + p.ko)) delete P[k]; guardar(); $$(`.bt-fav[data-k="${k}"]`).forEach(x => { x.classList.toggle('on', !!p.fav); x.setAttribute('aria-pressed', !!p.fav); x.innerHTML = estrella(p.fav); }); const c = $('.chips [data-v=fav] b'); if (c) c.textContent = nFav(S.curso); },
  practlista: () => { const f = toma(filtradas(), 15); if (!f.length) { aviso(Tx('No hay palabras en esta lista.')); return; } empieza({ ...repaso(S.curso, f), titulo: Tx('Práctica de la lista') }); },
  gpract: b => empieza(practicaGram(S.curso, +b.dataset.v)), gfin: b => empieza(practicaGram(S.curso, +b.dataset.v, true)),
  regla: b => modal(`<h2>${esc(tema(SES.l, +b.dataset.g).t)}</h2><div class="teoria">${teoria(SES.l, +b.dataset.g)}</div>`, 'ancho'),
  voz: () => modal(vozInfo(S.curso)),
  /* sesión */
  sal: () => { if (SES.tipo === 'nivel') pregunta(Tx('Dejar la prueba'), Tx('Puedes repetirla cuando quieras.'), Tx('Dejarla'), cierraSesion); else if (SES.tipo === 'examen') pregunta(Tx('Salir del examen'), Tx('Se perderán las respuestas de este intento.'), Tx('Salir'), cierraSesion, true); else pregunta(Tx('Dejar la sesión'), Tx('Puedes retomarla desde Inicio donde la dejaste.'), Tx('Dejarla'), () => { S.ses = SES; const s = SES; cierraSesion(); S.ses = s; guardar(); pinta(); }); },
  comp: () => comprueba(), salta: () => comprueba(true), sigue: () => avanza(), valida, cierra: () => { const s = SES; uniSel = 0; cierraSesion(); if (s.tipo === 'leccion' || s.tipo === 'prueba' || s.tipo === 'examen' || s.tipo === 'nivel') ir('aprender'); }, otravez: otraVez,
  op: b => { resp = +b.dataset.i; $$('.op').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', x === b); }); $('#bcomp').disabled = false; },
  err: b => { resp = +b.dataset.i; $$('.ficha').forEach(x => x.classList.toggle('sel', x === b)); $('#bcomp').disabled = false; },
  ficha: b => { resp = resp || []; const i = +b.dataset.i, p = resp.indexOf(i); if (p < 0) resp.push(i); else resp.splice(p, 1); const L = $('#linea'), e = SES.q[SES.i]; $$('#fichas .ficha').forEach(x => { x.classList.toggle('usada', resp.includes(+x.dataset.i)); x.disabled = resp.includes(+x.dataset.i); }); L.innerHTML = resp.map(j => `<button class="ficha" data-a="ficha" data-i="${j}">${esc(e.fichas[j])}</button>`).join(''); $('#bcomp').disabled = resp.length !== e.fichas.length; },
  rel: b => {
    const e = SES.q[SES.i], c = +b.dataset.c; $$(`.rel .op[data-c="${c}"]`).forEach(x => x.classList.toggle('sel', x === b)); const a = $('.rel .op.sel[data-c="0"]'), d = $('.rel .op.sel[data-c="1"]'); if (!a || !d) return;
    const ok = e.p.some(p => p[0] === a.dataset.v && p[1] === d.dataset.v); [a, d].forEach(x => { x.classList.remove('sel'); x.classList.add(ok ? 'bien' : 'mal'); if (ok) x.disabled = true; else setTimeout(() => x.classList.remove('mal'), 500); });
    e.fa = (e.fa || 0) + (ok ? 0 : 1); if (!ok) (SES.malRel = SES.malRel || []).push(a.dataset.v); else if (tieneAudio(e.l, a.dataset.v)) suena(e.l, a.dataset.v); if ($$('.rel .op:not(:disabled)').length === 0) { resp = e.fa; delete e.fa; comprueba(); }
  },
  letra: b => { const c = $('#resp'); if (!c || c.disabled) return; const i = c.selectionStart ?? c.value.length; c.setRangeText(b.dataset.t, i, c.selectionEnd ?? i, 'end'); c.dispatchEvent(new Event('input')); c.focus(); },
  tradu: b => { const v = $('.trad').hidden; $$('.trad').forEach(x => x.hidden = !v); b.lastElementChild.textContent = v ? Tx('Ocultar traducción') : Tx('Mostrar traducción'); },
  /* perfil */
  prot: () => { if (S.cantos >= 30 && S.prot < 2) { S.cantos -= 30; S.prot++; guardar(); pinta(); } },
  exporta: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `linguaviva-${hoy()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); aviso(Tx('Copia guardada en tus descargas.')); },
  borra: () => pregunta(Tx('Borrar todo el progreso'), Tx('Se borran los cinco idiomas, la racha y las medallas. No se puede deshacer si no tienes una copia.'), Tx('Borrar todo'), () => { S = vacio(); guardar(); location.hash = ''; pinta(); }, true),
  bajaaudio: bajaAudio, instala: async () => { if (window.PWA) { PWA.prompt(); await PWA.userChoice; window.PWA = null; pinta(); } }
};
function vozInfo(l) {
  if (l === 'va') return `<h2>${Tx`La voz del valenciano`}</h2><p>${Tx`El audio se ha generado con Matxa, la voz sintética del proyecto AINA, que incluye un acento valenciano propio. Suena natural, pero es una máquina: puede fallar en alguna palabra.`}</p>`;
  const li = l === 'arn' ? [[Tx('Aran Informatiu y programas en aranés, en 3Cat'), 'https://www.3cat.cat/'], [Tx('Conselh Generau d’Aran'), 'https://www.conselharan.org/']] : [[Tx('Academia Aragonesa de la Lengua'), 'https://www.academiaaragonesadelalengua.org/'], [Tx('Lenguas de Aragón, Gobierno de Aragón'), 'https://lenguasdearagon.org/']];
  return `<h2>${Tx`Por qué no hay audio`}</h2><p>${Tx`No hemos encontrado una voz sintética fiable en ${LG[l].en}. Leerlo con una voz ${l === 'arn' ? Tx('francesa, catalana u occitana genérica') : Tx('castellana')} te enseñaría una pronunciación falsa.`}</p><p>${Tx`En su lugar tienes la transcripción fonética de cada palabra y ejercicios para relacionar sonido y ortografía.`}</p><h3>${Tx`Para escuchar a hablantes reales`}</h3><ul class="enl">${li.map(x => `<li><a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a></li>`).join('')}</ul>`;
}
async function bajaAudio() {
  const l = S.curso, b = $('#bbaja'); if (!('caches' in window)) { aviso(Tx('Este navegador no permite descargar el audio desde aquí.')); return; }
  const u = [...AUD[l]].map(t => `recursos/audio/${l}/${huella(t)}.mp3`), c = await caches.open('lv-audio'); let n = 0, mal = 0; b.disabled = true; const cola = [...u];
  await Promise.all(Array.from({ length: 6 }, async () => { while (cola.length) { const x = cola.pop(); try { if (!await c.match(x)) { const r = await fetch(x); if (!r.ok) throw 0; await c.put(x, r); } } catch (e) { mal++; } n++; if (n % 10 === 0 && b.isConnected) b.textContent = Tx`Descargando ${Math.round(n / u.length * 100)} %`; } }));
  if (b.isConnected) { b.disabled = false; b.innerHTML = ic(mal ? 'download' : 'check') + (mal ? Tx('Reintentar la descarga') : Tx('Audio descargado')); } aviso(mal ? Tx`Han fallado ${pl(mal, 'archivo')}. Vuelve a intentarlo.` : Tx('Audio listo para usar sin conexión.'));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && ACC[b.dataset.a]) { ACC[b.dataset.a](b); return; } if (e.target.id === 'modal') cierraModal(); });
document.addEventListener('input', e => { if (e.target.id === 'avol') { S.vol = e.target.value / 100; e.target.setAttribute('aria-valuetext', e.target.value + ' %'); if (audioEl) audioEl.volume = S.vol; guardar(); return; } if (e.target.id === 'busca') { filtro.q = e.target.value; $('#filas').innerHTML = filas(); } else if (e.target.id === 'bcompara') { comp.q = e.target.value; $('#fcompara').innerHTML = filasComp(); } else if (e.target.id === 'bglobal') $('#rglobal').innerHTML = resultados(e.target.value); else if (e.target.id === 'nota') { const N = C().notas, k = e.target.dataset.k; if (e.target.value.trim()) N[k] = e.target.value; else delete N[k]; guardar(); } });
document.addEventListener('change', async e => {
  const t = e.target; if (t.dataset.ui !== undefined) cambiaUI(t.value); else if (t.id === 'ftema') { filtro.t = t.value; $('#filas').innerHTML = filas(); } else if (t.id === 'forden') { filtro.o = t.value; $('#filas').innerHTML = filas(); } else if (t.id === 'fambito') ambito = t.value; else if (t.id === 'tcompara') { comp = { q: '', t: t.value }; $('#bcompara').value = ''; $('#fcompara').innerHTML = filasComp(); }
  else if (t.id === 'les') { if (JG) JG.es = t.checked; } else if (t.dataset.aj) cambiaAjuste(t); else if (t.id === 'anombre') { S.nombre = t.value.trim(); guardar(); } else if (/^anoche[01]$/.test(t.id)) { if (t.value) { S.noche[+t.id.slice(-1)] = t.value; guardar(); aplicaTema(); } else t.value = S.noche[+t.id.slice(-1)]; }
  else if (t.id === 'importa' && t.files[0]) { let o = null; try { o = sano(JSON.parse(await t.files[0].text())); } catch (x) { } t.value = ''; if (!o) { aviso(Tx('Ese archivo no es una copia de LinguaViva.')); return; } pregunta(Tx('Recuperar la copia'), Tx('Sustituye el progreso que hay ahora en este dispositivo.'), Tx('Recuperar'), async () => { const de = UIS.some(x => x[0] === o.ui) ? o.ui : 'es'; try { await cargaIdi(de); pasaEstado(o, de, UI); } catch (x) { /* los textos guardados se quedan como estaban */ } S = o; S.ui = UI; S.ses = null; guardar(); pinta(); aviso(Tx('Progreso recuperado.')); }); }
});
document.addEventListener('keydown', e => {
  const k = e.key;
  if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'k' && S.curso && !SES && !JG) { e.preventDefault(); if (!$('#modal').open) abreBusca(); return; }
  if (k === 'Enter' && e.target.id === 'nomlista') { e.preventDefault(); $('[data-a=glista]').click(); return; }
  if (JG && JG.tecla && !$('#modal').open && k !== 'Escape') { if (e.ctrlKey || e.metaKey || e.altKey) return; const f = plano(k.toLowerCase()), b = e.target.closest?.('button'); if (/^[a-z]$/.test(f) || ['Backspace', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k) || ((k === 'Enter' || k === ' ') && !b) || (k === 'Enter' && ['oculta', 'cruci'].includes(JG.m) && !b.matches('[data-a=jsal],[data-a=claroscuro]'))) { e.preventDefault(); JG.tecla(k.length === 1 && k !== ' ' ? f : k); } return; }
  if (JG && !$('#modal').open) { if (k === 'Escape') { cierraJuego(); return; } if (JG.m === 'teatro' && k === 'Enter' && e.target.id === 'resp') { e.preventDefault(); const b = $('#bcomp'); if (!b.disabled) b.click(); return; } if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (/^[1-5]$/.test(k)) { const b = $$('#scu .op')[k - 1]; if (b && !b.disabled) b.click(); } else if (JG.m === 'tarjetas' && JG.dorso && (k === 'ArrowLeft' || k === 'ArrowRight')) $(`[data-a=sabia][data-v="${k === 'ArrowRight' ? 1 : 0}"]`)?.click(); return; }
  if (!SES || $('#modal').open) return;
  if (k === 'Enter' && !e.shiftKey && !e.isComposing) { if (e.target.closest('[data-a=son],[data-a=salta],[data-a=sal],[data-a=ficha],[data-a=err],[data-a=rel],[data-a=op],[data-a=regla],[data-a=valida],[data-a=tradu],summary') && !(fase === 'pregunta' && e.target.closest('[data-a=op].sel'))) return; const b = $('#bsig') || $('#bcomp') || $('#bfin'); if (b && !b.disabled) { e.preventDefault(); if (!e.repeat) b.click(); } }
  else if (/^[1-4]$/.test(k) && fase === 'pregunta' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { const b = $$('#scu .op')[k - 1]; if (b && SES.q[SES.i].t === 'op') b.click(); }
});
$('#modal').addEventListener('close', () => { const d = $('#modal'); d.innerHTML = ''; if (volver && volver.isConnected) volver.focus({ preventScroll: true }); if (sucio && !SES && !JG && ruta[0]) { sucio = false; pinta(); } });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.PWA = e; const b = $('#binst'); if (b) b.hidden = false; });
addEventListener('pagehide', guardar);
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
pinta(true);
$('#nav').setAttribute('aria-label', Tx('Principal')); $('#modal').setAttribute('aria-label', Tx('Ventana'));
