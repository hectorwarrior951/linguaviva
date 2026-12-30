'use strict';
/* Conversaciones en escena: escuchar, hacer un papel o decirlo de memoria */
const PIEL = ['#f3cfb0', '#e0ac82', '#c98a5e', '#8d5a3b', '#f7dcc6'], PELO = ['#3b2a22', '#7a4a28', '#c98f3a', '#20242b', '#a9a5a0', '#8c3b24'];
/* dos personas dibujadas por conversación; el número decide su aspecto */
function persona(n, lado) {
  const s = n * 7 + lado * 13, piel = PIEL[s % 5], p = PELO[(n + Math.floor(n / 6) * 2 + lado * 2) % 6], ropa = [['#2f6f8f', '#d9e8ea'], ['#b0573b', '#f6e0c4'], ['#5f7d43', '#eef0d8'], ['#7b4a7d', '#efdfee'], ['#c08a2c', '#fff3d6'], ['#35506b', '#f1d9cf']][(n * 5 + Math.floor(n / 6) * 2 + lado * 3) % 6], t = (n + Math.floor(n / 6) + lado * (3 + n % 2)) % 6, os = mezclaC(piel, '#5a2a18', .22);
  const atras = [`<path fill="${p}" d="M58 84C50 30 150 30 142 84L150 150H50Z"/>`, '', `<circle cx="100" cy="28" r="17" fill="${p}"/>`, '', `<path fill="${p}" d="M56 80C56 30 144 30 144 80L140 124H60Z"/>`, ''][t];
  const del = [`<path fill="${p}" d="M60 82C58 40 90 34 104 40C132 40 144 58 140 84C128 74 112 62 104 54C94 68 76 76 60 82Z"/>`, `<path fill="${p}" d="M60 80C56 42 82 32 102 34C128 32 146 46 140 80C134 66 128 62 120 62C104 66 80 64 70 62C64 66 62 72 60 80Z"/>`, `<path fill="${p}" d="M60 82C58 44 82 38 100 38S142 44 140 82C130 60 118 54 100 54S70 60 60 82Z"/>`, `<path fill="${p}" d="M61 78C60 48 76 38 100 38S140 48 139 78C136 66 132 60 126 56C110 50 90 50 74 56C68 60 64 66 61 78Z"/><path fill="${p}" d="M66 104C70 134 130 134 134 104C124 116 112 112 100 112S76 116 66 104Z"/>`, `<path fill="${p}" d="M58 84C56 46 80 36 100 36S144 46 142 84C136 70 126 62 122 60C100 66 72 62 68 64C62 70 60 76 58 84Z"/>`, `<path fill="${ropa[0]}" d="M54 66C54 34 78 24 100 24S146 34 146 66Z"/><rect x="50" y="58" width="100" height="16" rx="8" fill="${ropa[1]}"/><circle cx="100" cy="22" r="9" fill="${ropa[1]}"/>`][t];
  return `<svg class="persona ${lado ? 'pd' : 'pi'}" viewBox="0 0 200 240" aria-hidden="true">${atras}<rect x="86" y="118" width="28" height="42" fill="${os}"/><path fill="${ropa[0]}" d="M24 240C24 178 54 160 84 154Q100 172 116 154C146 160 176 178 176 240Z"/><path fill="${ropa[1]}" d="M80 155Q100 180 120 155L126 162Q100 194 74 162Z"/><g class="p-cara"><circle cx="60" cy="88" r="9" fill="${os}"/><circle cx="140" cy="88" r="9" fill="${os}"/><path fill="${piel}" d="M62 78C62 46 138 46 138 78C140 108 122 132 100 132S60 108 62 78Z"/>${del}<g class="p-ojos"><ellipse cx="84" cy="86" rx="4.6" ry="6.4" fill="#1c2a30"/><ellipse cx="116" cy="86" rx="4.6" ry="6.4" fill="#1c2a30"/></g><path fill="none" stroke="${os}" stroke-width="4" stroke-linecap="round" d="M100 90q4 8 -2 11"/><path class="b-cerrada" fill="none" stroke="#7a2e2a" stroke-width="4" stroke-linecap="round" d="M88 113q12 9 24 0"/><ellipse class="b-abierta" cx="100" cy="115" rx="8" ry="7" fill="#7a2e2a"/>${(s % 7) === 2 ? `<g fill="none" stroke="#3a4a52" stroke-width="3.4"><circle cx="84" cy="87" r="13"/><circle cx="116" cy="87" r="13"/><path d="M97 85h6"/></g>` : ''}</g></svg>`;
}
let ultT = 1;
const MODT = { oir: [Tx('Escuchar'), 'headphones', Tx('Mira la escena entera, con o sin traducción')], papel: [Tx('Hacer un papel'), 'message-circle', Tx('Te toca responder: elige la frase adecuada')], memoria: [Tx('De memoria'), 'brain', Tx('Escribe tu papel sin verlo')] };
function charla(u) { const l = S.curso; ultT = u; cierraModal(); if (JG) cierraJuego(false); abreJuego({ m: 'teatro', u, modo: null, rol: 1, trad: true, i: 0, f: 0, cierra: () => clearTimeout(esperaT) }); menuT(); }
let esperaT = 0;
const escT = (j, globo = '') => `<div class="esc-t" id="esct">${escena(j.l, oscuro(), 'viva')}${persona(j.u, 0)}${persona(j.u, 1)}${globo}</div>`;
function menuT() {
  const j = JG, u = unidad(j.u), h = C(j.l).dial[j.u];
  marco(0, Tx`Unidad ${j.u}`, `${escT(j)}<div class="tea-m"><div><h1>${esc(u.t)}</h1><p class="tr">${Tx`Conversación de nivel ${u.nivel}, ${u.d.length} frases.${h ? Tx` Ya la has hecho${h > 1 ? Tx(' de memoria') : ''}.` : ''}`}</p></div><ul class="modos">${Object.entries(MODT).map(([k, [t, i, d]]) => `<li><button data-a="tmodo" data-v="${k}">${ic(k === 'oir' && !conVoz(j.l) ? 'eye' : i)}<span><b>${k === 'oir' && !conVoz(j.l) ? Tx('Leer la escena') : t}</b><small>${d}</small></span></button></li>`).join('')}</ul><fieldset class="rol"><legend>${Tx`Tu papel`}</legend>${[0, 1].map(r => `<button data-a="trol" data-v="${r}" aria-pressed="${j.rol === r}">${persona(j.u, r)}<span>${r ? Tx('Quien responde') : Tx('Quien empieza')}</span></button>`).join('')}</fieldset></div>`);
  $('#sesion .ej').classList.add('tea');
}
const miTurno = j => j.modo !== 'oir' && j.i % 2 === j.rol;
function pintaT() { /* escena, guion dicho hasta ahora y lo que toca hacer */
  const j = JG, D = unidad(j.u).d, l = j.l, n = j.i, ya = D.slice(0, n), ult = ya[n - 1], q = (n - 1) % 2;
  const globo = ult ? `<div class="globo-t ${q ? 'der' : ''}"><p ${lang(l)}>${esc(ult[l])}</p>${j.trad ? `<p class="tr">${esc(sg(ult, l))}</p>` : ''}</div>` : '';
  const g = ya.slice(0, -1).map((d, i) => `<li class="${i % 2 ? 'b' : ''}">${btAudio(l, d[l], 'peq')}<span><b ${lang(l)}>${esc(d[l])}</b>${j.trad ? `<small>${esc(sg(d, l))}</small>` : ''}</span></li>`).join('');
  let toca = '', pie = '';
  if (n < D.length && miTurno(j)) {
    if (j.modo === 'papel') { if (!j.ops) { const nv = unidad(j.u).nivel, o = toma(U.filter(x => x.nivel === nv && x.n !== j.u), 2).map(x => x.d[j.rol + 2 * Math.floor(Math.random() * 2)]); j.ops = baraja([D[n], ...o]); }
      toca = `<h2 class="enun2">${n ? Tx('¿Qué respondes?') : Tx`Empiezas tú. Dile: «${esc(sg(D[0], l))}»`}</h2><div class="ops largas">${j.ops.map((o, i) => `<button class="op" data-a="turno" data-i="${i}" ${lang(l)}><kbd>${i + 1}</kbd><span>${esc(o[l])}</span></button>`).join('')}</div>`; }
    else { toca = `<h2 class="enun2">${Tx`Te toca: «${esc(sg(D[n], l))}»`}</h2>${campo({ largo: 1, rl: l })}${teclas(l)}<div id="tpor" role="status"></div>`; pie = `<div class="s-acc"><button class="bt sec" data-a="tver">${ic('eye')}${Tx`Ver la frase`}</button><button class="bt pri" data-a="tdice" id="bcomp" disabled>${Tx`Decirla`}</button></div>`; }
  } else pie = `<div class="s-acc"><button class="bt sec" data-a="ttrad" aria-pressed="${j.trad}">${ic('languages')}<span>${j.trad ? Tx('Sin traducción') : Tx('Con traducción')}</span></button><button class="bt pri" data-a="tsig">${n >= D.length ? Tx('Terminar') : Tx('Seguir')}</button></div>`;
  marco(n / D.length * 100, Tx`${Math.min(n + (miTurno(j) ? 1 : 0), D.length) || 1} de ${D.length}`, `${escT(j, globo)}${toca}${g ? `<ol class="guion" aria-label="${Tx`Lo dicho hasta ahora`}">${g}</ol>` : ''}`, pie); $('#sesion .ej').classList.add('tea');
  const c = $('#resp'); if (c) { c.addEventListener('input', () => $('#bcomp').disabled = !c.value.trim()); if (matchMedia('(hover:hover) and (min-height:600px)').matches) c.focus(); }
}
function sigueT() { /* dice la frase siguiente, o espera si es la tuya */
  const j = JG; if (!j || j.m !== 'teatro') return; clearTimeout(esperaT); const D = unidad(j.u).d; if (j.i >= D.length) { telon(); return; } if (miTurno(j)) { pintaT(); return; } diceT();
}
function diceT() {
  const j = JG, D = unidad(j.u).d, d = D[j.i], q = j.i % 2; j.i++; j.ops = null; pintaT(); const p = $$('#esct .persona')[q], fin = () => { if (JG !== j) return; $$('#esct .persona').forEach(x => x.classList.remove('habla')); esperaT = setTimeout(() => { if (JG === j && !$('#modal').open) sigueT(); }, 650); };
  p.classList.add('habla'); const t = 1500 + d[j.l].length * 62; if (tieneAudio(j.l, d[j.l])) suena(j.l, d[j.l], false, null, fin).then(ok => { if (!ok && JG === j) esperaT = setTimeout(fin, t); }); else esperaT = setTimeout(fin, t);
}
function telon() {
  const j = JG, l = j.l, c = C(l), v = j.modo === 'memoria' ? 2 : 1, antes = c.dial[j.u] || 0; let xp = 3;
  if (j.modo !== 'oir') { xp = v > antes ? (v === 2 ? 20 : 10) : 5; if (!antes) sem().dia++; c.dial[j.u] = Math.max(antes, v); }
  finJuego(Tx('Se cierra el telón'), j.modo === 'oir' ? Tx('Ahora prueba a hacer tú uno de los papeles.') : j.f ? Tx`Has representado tu papel con ${pl(j.f, 'tropiezo')}.` : Tx('Has representado tu papel sin un solo tropiezo.'), xp);
}
const ACCT = {
  tmodo: b => { const j = JG; j.modo = b.dataset.v; j.i = 0; j.f = 0; j.trad = j.modo !== 'memoria'; sigueT(); },
  trol: b => { JG.rol = +b.dataset.v; $$('[data-a=trol]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  turno: b => { const j = JG, o = j.ops[+b.dataset.i], D = unidad(j.u).d; if (o === D[j.i]) { pip(true, j.i); gotasDe(b, 12); diceT(); } else { j.f++; b.classList.add('mal'); b.disabled = true; pip(false); aviso(Tx`Eso significa: «${sg(o, j.l)}». ${j.i ? Tx('No responde a lo que te han dicho.') : Tx('No es lo que querías decir.')}`); } },
  tdice: () => { const j = JG, d = unidad(j.u).d[j.i], r = $('#resp').value, c = corrige(r, [d[j.l]], j.l); if (c.ok) { pip(true, j.i); gotasDe($('#bcomp'), 12); if (c.casi) aviso(explica(r, d[j.l], j.l)[0]); diceT(); } else { j.f++; pip(false); $('#tpor').innerHTML = `<div class="pista">${ic('lightbulb')}<ul>${explica(r, d[j.l], j.l).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`; $('#resp').focus({ preventScroll: true }); } },
  tver: () => { const j = JG, d = unidad(j.u).d[j.i]; j.f++; $('#tpor').innerHTML = `<div class="pista">${ic('eye')}<p ${lang(j.l)}>${esc(d[j.l])}</p></div>`; $('#resp').focus({ preventScroll: true }); $('#tpor').scrollIntoView({ block: 'nearest' }); },
  ttrad: () => { const j = JG; j.trad = !j.trad; const h = $('#esct .habla'), q = h && h.classList.contains('pd') ? 1 : 0; pintaT(); if (h) $$('#esct .persona')[q].classList.add('habla'); },
  tsig: () => { clearTimeout(esperaT); if (audioEl) { audioEl.onended = null; audioEl.pause(); } sigueT(); }
};
