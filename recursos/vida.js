'use strict';
/* El gato que acompaña, sus reacciones, su armario, las gotas y los finales de sesión */
const sinMov = () => S.quieto || matchMedia('(prefers-reduced-motion:reduce)').matches;
/* «muy bien» en cada lengua, con palabras que ya están en el curso */
const BRAVO = { it: 'Molto bene', arn: 'Fòrça ben', ca: 'Molt bé', va: 'Molt bé', arg: 'Muit bien', cas: 'Muy bien' };

/* ---------- armario: se dibuja sobre el lienzo del gato (512 × 512) ---------- */
const ROPA = [
  ['lana', 'cab', Tx('Gorro de lana'), 25, '<path fill="#a8324a" d="M172 116C176 52 212 24 256 24S336 52 340 116Z"/><path fill="none" stroke="#d9627a" stroke-width="9" d="M214 36C200 60 196 86 196 108M256 26V108M298 36C312 60 316 86 316 108"/><rect x="160" y="98" width="192" height="32" rx="16" fill="#f6e3d8"/><circle cx="256" cy="22" r="20" fill="#f6e3d8"/>'],
  ['paja', 'cab', Tx('Sombrero de paja'), 40, '<path fill="#e2b45a" d="M184 100C184 48 210 22 256 22S328 48 328 100Z"/><ellipse cx="256" cy="106" rx="150" ry="22" fill="#edc777"/><path fill="#a85100" d="M184 82H328V102Q256 116 184 102Z"/>'],
  ['boina', 'cab', Tx('Boina'), 35, '<path fill="#24343c" d="M150 92C146 48 214 26 268 30S374 62 362 96C330 122 182 122 150 92Z"/><path fill="none" stroke="#24343c" stroke-width="10" stroke-linecap="round" d="M262 32l6 -20"/><path fill="none" stroke="#4d626c" stroke-width="7" stroke-linecap="round" d="M176 74q34 -22 74 -24"/>'],
  ['barret', 'cab', Tx('Barretina'), 45, '<path fill="#c22f3c" d="M176 104C176 40 226 12 288 22C352 30 396 66 402 118C404 142 374 146 368 124C360 92 344 78 326 76L336 104Z"/><rect x="166" y="90" width="180" height="30" rx="14" fill="#20282d"/>'],
  ['pescador', 'cab', Tx('Gorra de marinero'), 50, '<path fill="#1f4f7a" d="M174 78C182 40 214 26 256 26S330 40 338 78Z"/><rect x="172" y="70" width="168" height="26" fill="#f1f6f5"/><path fill="#16283a" d="M164 94H348C344 122 168 122 164 94Z"/><circle cx="256" cy="60" r="12" fill="#e9b43c"/>'],
  ['flores', 'cab', Tx('Corona de flores'), 60, '<path fill="none" stroke="#4d7a4f" stroke-width="12" stroke-linecap="round" d="M150 114Q256 60 362 114"/>' + [[158, 110, '#f194a6'], [204, 92, '#f2c766'], [256, 84, '#fff'], [308, 92, '#7fbcf2'], [354, 110, '#f5ab5c']].map(([x, y, c]) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 12 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 12 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="10" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="7" fill="${c === '#f2c766' ? '#a85100' : '#e9b43c'}"/>`).join('')],
  ['corona', 'cab', Tx('Corona'), 150, '<path fill="#e9b43c" d="M176 112L164 36L212 72L256 20L300 72L348 36L336 112Z"/><path fill="#c98f1c" d="M176 96H336V114H176Z"/><circle cx="256" cy="84" r="10" fill="#a8324a"/><circle cx="210" cy="88" r="7" fill="#2a6fb0"/><circle cx="302" cy="88" r="7" fill="#2a6fb0"/>'],
  ['gafas', 'cara', Tx('Gafas redondas'), 30, '<g fill="none" stroke="#a85100" stroke-width="9"><circle cx="196" cy="199" r="42"/><circle cx="316" cy="199" r="42"/><path d="M238 194q18 -12 36 0M154 192l-32 -10M358 192l32 -10"/></g>'],
  ['sol', 'cara', Tx('Gafas de sol'), 45, '<path fill="#16283a" d="M146 172H246C250 214 234 236 200 236S148 214 146 172ZM266 172H366C364 214 346 236 312 236S262 214 266 172Z"/><path stroke="#16283a" stroke-width="10" d="M240 178H272M150 178L120 170M362 178L392 170"/><path stroke="#7fbcf2" stroke-width="7" stroke-linecap="round" d="M168 190l16 22M288 190l16 22"/>'],
  ['bufanda', 'cuello', Tx('Bufanda'), 30, '<path fill="#d98324" d="M150 290C190 330 322 330 362 290L372 326C322 366 190 366 140 326Z"/><path fill="#b9661a" d="M300 334L346 330L354 412L312 416Z"/><path stroke="#f6d9a8" stroke-width="7" d="M306 372l44 -4M310 392l44 -4M196 322l-8 32M246 332l-2 32"/>'],
  ['pajarita', 'cuello', Tx('Pajarita'), 25, '<path fill="#7d3aa0" d="M256 322L198 292V356ZM256 322L314 292V356Z"/><rect x="242" y="306" width="28" height="32" rx="8" fill="#5c2478"/>'],
  ['panuelo', 'cuello', Tx('Pañuelo a cuadros'), 35, '<path fill="#b3302f" d="M152 292Q256 344 360 292L352 322L256 402L160 322Z"/><path stroke="#20282d" stroke-width="9" opacity=".55" d="M196 312V352M236 322V384M276 322V384M316 312V352M172 332H340M206 362H306"/>']];
const PRENDA = Object.fromEntries(ROPA.map(r => [r[0], r]));
const ZONA = { cab: Tx('Cabeza'), cara: Tx('Cara'), cuello: Tx('Cuello') };
const ropaPuesta = () => typeof S === 'object' && S.puesto ? Object.fromEntries(Object.entries(S.puesto).filter(([, v]) => PRENDA[v]).map(([z, v]) => [z, PRENDA[v][4]])) : {};
function armario() {
  return `<section class="panel ancho armario"><div class="arm-g">${gatoSuelto('normal', 'g-vivo')}</div><div class="arm-t"><h2>${Tx`El armario del gato`}</h2><p>${Tx`Tienes`} <b>${pl(S.cantos, 'canto')}</b> ${Tx`del río. Los ganas con el objetivo diario, el plan, los retos y los exámenes. Lo que lleve puesto se ve en toda la web.`}</p>${Object.entries(ZONA).map(([z, t]) => `<h3>${t}</h3><ul class="prendas">${ROPA.filter(r => r[1] === z).map(([id, , n, c, d]) => { const m = S.ropa.includes(id), on = S.puesto[z] === id; return `<li><button data-a="prenda" data-v="${id}" class="${on ? 'on' : ''}" aria-pressed="${on}" ${m || S.cantos >= c ? '' : 'disabled'}><svg viewBox="${{ cab: '100 0 312 140', cara: '100 130 312 140', cuello: '100 280 312 140' }[z]}" aria-hidden="true">${d}</svg><b>${n}</b><small>${on ? Tx('Puesto') : m ? Tx('Ponérselo') : Tx`${c} cantos`}</small></button></li>`; }).join('')}</ul>`).join('')}</div></section>`;
}
function prenda(id) {
  const [, z, n, c] = PRENDA[id], y = scrollY; if (!S.ropa.includes(id)) { if (S.cantos < c) { aviso(Tx`Te faltan ${c - S.cantos} cantos.`); return; } S.cantos -= c; S.ropa.push(id); S.puesto[z] = id; aviso(Tx`${n}: ya es del gato`); pip(true, 3); }
  else if (S.puesto[z] === id) delete S.puesto[z]; else S.puesto[z] = id;
  guardar(); pinta(); scrollTo(0, y); $(`[data-a=prenda][data-v=${id}]`)?.focus({ preventScroll: true });
}

/* ---------- compañero de las lecciones ---------- */
const compi = t => S.compi ? `<div class="compi"><span class="cg" id="cg">${gatoSuelto('normal', 'g-vivo')}</span><h1 class="enun globo-c">${esc(t)}</h1></div>` : `<h1 class="enun">${esc(t)}</h1>`;
function reacciona(ok, serie = 0) {
  const g = $('#cg'); if (g) { g.innerHTML = gatoSuelto(ok ? 'feliz' : 'duda', ok ? 'g-salta' : 'g-niega'); }
  if (ok) gotasDe($('.op.bien,.op.sel') || g || $('#bsig'), serie > 0 && serie % 5 === 0 ? 34 : 12);
}

/* ---------- gotas de los cinco ríos ---------- */
let lienzo = null, G_ = [], cuadro = 0;
function gotas(x, y, n, lluvia) {
  if (sinMov() || !S.gotas) return; if (!lienzo) { lienzo = document.createElement('canvas'); lienzo.className = 'lienzo'; lienzo.setAttribute('aria-hidden', 'true'); }
  if (!lienzo.isConnected) document.body.append(lienzo); const d = Math.min(2, devicePixelRatio || 1); if (lienzo.width !== Math.round(innerWidth * d) || lienzo.height !== Math.round(innerHeight * d)) { lienzo.width = Math.round(innerWidth * d); lienzo.height = Math.round(innerHeight * d); }
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 3 + Math.random() * 6; G_.push(lluvia ? { x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .7, vx: (Math.random() - .5) * 1.2, vy: 2 + Math.random() * 3, r: 5 + Math.random() * 7, c: CORR[i % 5], v: 1, g: .035 } : { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 5, c: CORR[i % 5], v: 1, g: .24, m: .018 }); }
  if (!cuadro) { let u = performance.now(); const f = t => { const k = Math.min(3, (t - u) / 16.7), c = lienzo.getContext('2d'); u = t; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
    G_ = G_.filter(p => { p.vy += p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.v -= (p.m || 0) * k; if (p.v <= 0 || p.y > innerHeight + 30) return false; c.globalAlpha = Math.min(1, p.v * 1.6); c.fillStyle = p.c; const A = Math.atan2(p.vy, p.vx) + Math.PI / 2, r = p.r; c.save(); c.translate(p.x, p.y); c.rotate(A + Math.PI); c.beginPath(); c.moveTo(0, -r * 1.7); c.quadraticCurveTo(r, -r * .3, r, r * .2); c.arc(0, r * .2, r, 0, Math.PI); c.quadraticCurveTo(-r, -r * .3, 0, -r * 1.7); c.fill(); c.restore(); return true; });
    if (G_.length) cuadro = requestAnimationFrame(f); else { cuadro = 0; lienzo.remove(); } }; cuadro = requestAnimationFrame(f); }
}
function gotasDe(el, n) { if (!el || !el.isConnected) return; const r = el.getBoundingClientRect(); gotas(r.left + r.width / 2, r.top + r.height / 3, n); }

const seca = () => { G_ = []; };
/* el gato saluda según la hora, con las frases del curso */
function saludo(l) { const h = new Date().getHours(), es = h >= 21 || h < 6 ? 'Buenas noches' : h >= 14 ? 'Buenas tardes' : '', w = es && Object.values(BAS).find(x => x.es.startsWith(es)); return (w && w[l] ? w[l][0] : U[0].d[0][l]).split(/[.!]/)[0]; }

/* ---------- finales ---------- */
const trio = a => `<dl class="trio">${a.map(([n, t]) => `<div><dd data-n="${n}">${n}</dd><dt>${t}</dt></div>`).join('')}</dl>`;
function vistasHoy(s) {
  const k = Object.keys(s.vis || {}).filter(x => palabra(x)?.[s.l]); if (!k.length) return '';
  return `<section class="vistas"><h2>${k.length === 1 ? Tx('La palabra de esta sesión') : Tx`Las ${k.length} palabras de esta sesión`}</h2><ul>${k.slice(0, 24).map(x => { const w = palabra(x), t = w[s.l][0], a = tieneAudio(s.l, t), d = `<i class="pt ${s.vis[x] ? 'apr' : 'rep'}"></i><span><b ${lang(s.l)}>${esc(t)}</b><small>${esc(sg(w, s.l))}</small></span>`; return `<li>${a ? `<button data-a="son" data-l="${s.l}" data-t="${esc(t)}" aria-label="${Tx`Escuchar ${esc(t)}, ${esc(sg(w, s.l))}. ${s.vis[x] ? Tx('Acertada') : Tx('Fallada')}`}">${d}</button>` : `<div>${d}</div>`}</li>`; }).join('')}</ul></section>`;
}
function celebra(bien) {
  if (bien) gotas(0, 0, Math.min(90, Math.round(innerWidth / 11)), true); if (sinMov()) return;
  $$('.trio dd').forEach(e => { const n = +e.dataset.n; if (n < 3) return; const t0 = performance.now(), f = t => { if (!e.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / 900)); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; e.textContent = 0; requestAnimationFrame(f); });
}
