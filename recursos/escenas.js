'use strict';
/* Paisajes de los cinco ríos y adornos del recorrido, dibujados a mano en SVG */
const PAL = {
  it: { a: '#f9d9a8', b: '#fbf0d8', sol: '#f2a24b', f: '#b7c79a', m: '#86a86b', n: '#4d7a4f', p: '#f1d5a4', s: '#d7ad74', t: '#bd5b38', w: '#3d9674', o: '#2f5b3f' },
  arn: { a: '#b5dbf3', b: '#eef6f5', sol: '#fff3c4', f: '#8eaecb', m: '#54808f', n: '#2c5b50', p: '#e9e1d2', s: '#c1b5a1', t: '#47566a', w: '#357fc0', o: '#1e4740' },
  ca: { a: '#f7c3b6', b: '#fdeadb', sol: '#ee7f68', f: '#c195a4', m: '#926f84', n: '#566c52', p: '#f2cf98', s: '#d59d6d', t: '#9c4236', w: '#4d8f98', o: '#3d4f3b' },
  va: { a: '#ffcf8b', b: '#fff0cb', sol: '#f0803a', f: '#d6a273', m: '#a7b964', n: '#6d963f', p: '#fefaee', s: '#e2d6ba', t: '#b2824a', w: '#58aeb4', o: '#3f6a2c' },
  arg: { a: '#f0dfb2', b: '#fbf5e2', sol: '#e9b43c', f: '#cda66f', m: '#939e59', n: '#59713c', p: '#dcc294', s: '#b99663', t: '#85563a', w: '#3a99a8', o: '#3f5429' },
  cas: { a: '#cdb9ea', b: '#fbe9dc', sol: '#f6b765', f: '#b3a0c4', m: '#cbb375', n: '#8f8a4c', p: '#f0d7a6', s: '#d3ab73', t: '#a65a3a', w: '#5b7fb8', o: '#4c5a34' }
};
const mezclaC = (c, d, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(d.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
function paleta(l, noche) {
  const p = PAL[l]; if (!noche) return { ...p, nieve: '#ffffff', luz: p.o, nar: '#ee7a2e', col: p.sol };
  const r = {}; for (const k in p) r[k] = mezclaC(p[k], '#0a2030', { a: .86, b: .7, f: .66, m: .7, n: .72, p: .5, s: .6, t: .58, w: .42, o: .74, sol: 0 }[k]);
  return { ...r, sol: '#f4edd2', nieve: '#a9bfcd', luz: '#ffd77a', nar: '#b5662e', col: mezclaC(p.sol, '#0a2030', .55) };
}
/* sierra: puntos de cresta unidos en línea quebrada; lomas: en curva */
const sierra = (pts, c, base = 440) => `<path fill="${c}" d="M${pts[0][0]} ${base}L${pts.map(p => p.join(' ')).join('L')}L${pts[pts.length - 1][0]} ${base}Z"/>`;
const lomas = (pts, c, base = 440) => { let d = `M${pts[0][0]} ${base}L${pts[0].join(' ')}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], x = (a[0] + b[0]) / 2; d += `C${x} ${a[1]} ${x} ${b[1]} ${b.join(' ')}`; } return `<path fill="${c}" d="${d}L${pts[pts.length - 1][0]} ${base}Z"/>`; };
const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const T = (x, y, w, h, c) => `<path fill="${c}" d="M${x} ${y}l${w / 2} ${-h}l${w / 2} ${h}Z"/>`;
const ventanas = (x, y, nx, ny, dx, dy, c, w = 7, h = 11) => { let s = ''; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += R(x + i * dx, y + j * dy, w, h, c); return s; };
const abeto = (x, y, h, c) => `<path fill="${c}" d="M${x} ${y - h}l${h * .17} ${h * .36}h${-h * .06}l${h * .13} ${h * .3}h${-h * .07}l${h * .11} ${h * .26}h${-h * .56}l${h * .11} ${-h * .26}h${-h * .07}l${h * .13} ${-h * .3}h${-h * .06}Z"/>${R(x - h * .03, y - h * .09, h * .06, h * .12, c)}`;
const cipres = (x, y, h, c) => `<path fill="${c}" d="M${x} ${y - h}c${h * .15} ${h * .3} ${h * .15} ${h * .75} 0 ${h}c${-h * .15} ${-h * .25} ${-h * .15} ${-h * .7} 0 ${-h}Z"/>`;
const arbol = (x, y, r, c, d) => `${R(x - r * .1, y - r * .9, r * .2, r, d)}<circle cx="${x}" cy="${y - r * 1.5}" r="${r}" fill="${c}"/><circle cx="${x - r * .7}" cy="${y - r * 1.1}" r="${r * .65}" fill="${c}"/><circle cx="${x + r * .7}" cy="${y - r * 1.15}" r="${r * .7}" fill="${c}"/>`;
const casa = (x, y, w, h, p, q, t = 1) => `${R(x, y - h, w, h, p.p)}${R(x + w * .68, y - h, w * .32, h, p.s)}<path fill="${p.t}" d="M${x - 5} ${y - h}l${w / 2 + 5} ${-w * .34 * t}l${w / 2 + 5} ${w * .34 * t}Z"/>${ventanas(x + w * .16, y - h + 10, 2, Math.max(1, Math.floor(h / 26)), w * .28, 24, q)}`;
const LUGAR = {
  it: p => lomas([[0, 250], [180, 190], [380, 235], [600, 175], [820, 225], [1010, 180], [1200, 215]], p.f) + lomas([[0, 290], [240, 240], [470, 285], [760, 250], [1000, 290], [1200, 250]], p.m) +
    /* cúpula de Santa Maria del Fiore y campanario */
    R(770, 235, 190, 90, p.p) + R(905, 235, 55, 90, p.s) + `<path fill="${p.t}" d="M792 236c0-66 38-100 73-108c35 8 73 42 73 108Z"/><path fill="none" stroke="${p.p}" stroke-width="4" d="M865 128v108M832 146c-12 28-16 56-16 90M898 146c12 28 16 56 16 90"/>` + R(857, 104, 16, 26, p.p) + T(855, 106, 20, 20, p.t) + R(864, 80, 2, 8, p.t) + ventanas(792, 246, 6, 1, 26, 0, p.luz, 9, 16) +
    R(704, 150, 40, 175, p.p) + R(731, 150, 13, 175, p.s) + R(700, 144, 48, 8, p.t) + ventanas(713, 164, 1, 5, 0, 32, p.luz, 12, 18) +
    /* Palazzo Vecchio */
    R(1000, 238, 92, 88, p.s) + `<path fill="${p.s}" d="M996 238v-14h12v8h10v-8h12v8h10v-8h12v8h10v-8h12v8h10v-8h12v14Z"/>` + R(1028, 142, 22, 90, p.p) + `<path fill="${p.p}" d="M1022 142v-16h8v7h6v-7h7v7h6v-7h8v16Z"/>` + T(1028, 126, 22, 22, p.t) + ventanas(1012, 256, 4, 2, 20, 30, p.luz) +
    casa(620, 326, 62, 58, p, p.luz) + casa(1104, 326, 70, 66, p, p.luz) + lomas([[0, 330], [160, 296], [360, 322], [560, 318], [900, 322], [1200, 316]], p.n) + [40, 72, 100, 300, 330, 520, 548, 1180].map((x, i) => cipres(x, 332 + i % 3 * 3, 70 + i % 4 * 16, p.o)).join(''),
  arn: p => sierra([[0, 190], [90, 110], [160, 165], [290, 40], [390, 150], [470, 95], [580, 190], [700, 70], [800, 155], [900, 30], [1020, 145], [1100, 85], [1200, 170]], p.f) +
    [[290, 40, 62, 74], [700, 70, 62, 52], [900, 30, 70, 78], [90, 110, 40, 38], [1100, 85, 44, 44], [470, 95, 40, 40]].map(([x, y, a, h]) => `<path fill="${p.nieve}" d="M${x} ${y}l${a * .82} ${h}l${-a * .4} ${-h * .22}l${-a * .3} ${h * .3}l${-a * .3} ${-h * .34}l${-a * .38} ${h * .26}Z"/>`).join('') +
    sierra([[0, 270], [140, 215], [260, 262], [420, 205], [560, 268], [740, 212], [900, 262], [1060, 200], [1200, 256]], p.m) +
    /* iglesia románica con aguja y casas de pizarra */
    R(806, 232, 46, 96, p.p) + R(836, 232, 16, 96, p.s) + `<path fill="${p.t}" d="M800 234l29-112l29 112Z"/>` + ventanas(818, 244, 1, 3, 0, 28, p.luz, 10, 14) + R(852, 276, 92, 52, p.p) + `<path fill="${p.t}" d="M846 278l14-34h78l16 34Z"/>` + ventanas(872, 292, 3, 1, 24, 0, p.luz, 8, 16) +
    casa(640, 328, 70, 44, p, p.luz, 1.7) + casa(722, 330, 58, 38, p, p.luz, 1.7) + casa(966, 330, 76, 48, p, p.luz, 1.7) + casa(1062, 332, 62, 42, p, p.luz, 1.7) +
    lomas([[0, 322], [200, 298], [420, 326], [700, 324], [960, 328], [1200, 312]], p.n) + [30, 70, 112, 160, 330, 372, 560, 596, 1150, 1184].map((x, i) => abeto(x, 338 + i % 3 * 3, 74 + i * 17 % 48, p.o)).join(''),
  ca: p => lomas([[0, 230], [200, 160], [420, 215], [640, 150], [860, 200], [1040, 140], [1200, 190]], p.f) + lomas([[0, 280], [260, 226], [520, 270], [800, 205], [1010, 212], [1200, 262]], p.m) +
    /* catedral de Girona sobre las casas del río */
    R(806, 150, 128, 100, p.s) + R(824, 128, 92, 122, p.p) + `<path fill="${p.p}" d="M820 130l50-20l50 20Z"/><circle cx="870" cy="160" r="13" fill="${p.luz}"/>` + R(894, 66, 40, 100, p.p) + R(922, 66, 12, 100, p.s) + `<path fill="${p.t}" d="M892 68c0-22 10-30 22-34c12 4 22 12 22 34Z"/>` + ventanas(906, 80, 1, 3, 0, 26, p.luz, 12, 16) + `<path fill="${p.s}" d="M850 250l8-46h24l8 46Z"/>` + R(960, 178, 26, 90, p.s) + `<path fill="${p.p}" d="M958 180l15-70l15 70Z"/>` +
    [[600, 74, 76], [676, 62, 92], [738, 70, 80], [808, 60, 98], [868, 74, 84], [942, 64, 96], [1006, 72, 78], [1078, 66, 90]].map(([x, w, h], i) => R(x, 334 - h, w, h, [p.p, p.col, p.s, mezclaC(p.p, p.col, .4)][i % 4]) + `<path fill="${p.t}" d="M${x - 3} ${334 - h}h${w + 6}l-6 -10h${-w + 6}Z"/>` + ventanas(x + 10, 346 - h, 3, 3, (w - 16) / 3, 25, p.luz, 8, 13)).join('') +
    lomas([[0, 316], [180, 292], [380, 322], [590, 332], [900, 336], [1200, 332]], p.n) + [40, 96, 150, 300, 360, 430, 530].map((x, i) => arbol(x, 334, 17 + i * 7 % 12, i % 2 ? p.o : p.n, p.o)).join(''),
  va: p => sierra([[0, 262], [120, 232], [210, 246], [380, 178], [470, 214], [560, 206], [690, 250]], p.f) + lomas([[620, 262], [780, 226], [900, 170], [990, 178], [1090, 232], [1200, 244]], p.f) +
    /* castillo sobre el cerro de Cullera */
    `<path fill="${p.s}" d="M884 174v-30h8v7h8v-7h8v7h10v-24h8v6h8v-6h8v24h8v-7h8v7h8v-7h8v32Z"/>` + ventanas(926, 142, 1, 1, 0, 0, p.luz) +
    /* arrozales */
    R(0, 262, 1200, 80, p.m) + [272, 284, 300, 320].map((y, i) => R(0, y, 1200, 3 + i * 2, mezclaC(p.m, p.w, .6))).join('') + [[120, 262, 60, 340], [330, 262, 300, 340], [560, 262, 580, 340], [760, 262, 830, 340], [980, 262, 1110, 340]].map(a => `<path stroke="${p.n}" stroke-width="5" d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}"/>`).join('') +
    /* barracas */
    [[690, 1], [1010, .8]].map(([x, k]) => `<g transform="translate(${x} 334) scale(${k})">${R(8, -54, 118, 54, p.p)}${R(126, -54, 62, 54, p.s)}<path fill="${p.t}" d="M-4 -46l71 -104l71 104Z"/><path fill="${mezclaC(p.t, p.o, .3)}" d="M67 -150h72l66 104h-67Z"/><path fill="${p.p}" d="M24 -54l43 -64l43 64Z"/>${R(65, -178, 4, 30, p.o)}${R(58, -170, 18, 4, p.o)}${R(56, -40, 22, 40, p.t)}${ventanas(144, -40, 1, 1, 0, 0, p.luz, 16, 16)}</g>`).join('') +
    lomas([[0, 326], [220, 318], [480, 336], [760, 334], [1200, 330]], p.n) + [60, 130, 200, 290, 936, 1172].map((x, i) => arbol(x, 338, 19, p.o, p.t) + [[-9, -30], [7, -36], [2, -20], [-16, -20], [14, -24]].map(([a, b]) => `<circle cx="${x + a}" cy="${338 + b}" r="4" fill="${p.nar}"/>`).join('')).join(''),
  arg: p => sierra([[0, 170], [70, 150], [110, 92], [250, 84], [300, 40], [400, 34], [450, 88], [560, 96], [610, 58], [720, 52], [780, 118], [900, 128], [960, 74], [1080, 66], [1130, 130], [1200, 140]], p.f) +
    [[118, 104, 128], [300, 56, 108], [612, 72, 112], [958, 88, 124]].map(([x, y, w]) => [0, 24, 50].map((d, i) => `<path fill="${mezclaC(p.f, p.t, .32)}" d="M${x - i * 12} ${y + d}h${w + i * 20}l6 9h${-w - i * 20 - 12}Z"/>`).join('')).join('') + `<path fill="${p.nieve}" d="M300 40l100 -6l14 18l-30 -4l-20 12l-30 -8l-24 10l-16 -8ZM610 58l110 -6l12 16l-36 -6l-26 12l-30 -10l-34 8Z"/>` +
    lomas([[0, 262], [180, 216], [400, 258], [640, 212], [900, 250], [1200, 214]], p.m) +
    /* torre y casas con chimenea troncocónica */
    R(842, 176, 44, 152, p.p) + R(872, 176, 14, 152, p.s) + `<path fill="${p.s}" d="M838 178v-14h10v7h8v-7h10v7h8v-7h16v14Z"/>` + ventanas(855, 192, 1, 4, 0, 32, p.luz, 12, 16) + R(886, 274, 88, 54, p.p) + `<path fill="${p.t}" d="M882 276h98l-14 -24h-84Z"/>` + ventanas(902, 290, 3, 1, 24, 0, p.luz) +
    [[660, 82, 58], [764, 66, 48], [1000, 80, 62], [1096, 64, 48]].map(([x, w, h]) => casa(x, 330, w, h, p, p.luz) + `<path fill="${p.s}" d="M${x + w * .22} ${330 - h - 6}l4 -30h12l4 30Z"/><path fill="${p.t}" d="M${x + w * .22 + 2} ${330 - h - 35}l8 -10l8 10Z"/>`).join('') +
    lomas([[0, 320], [240, 296], [460, 328], [760, 326], [1200, 318]], p.n) + [40, 84, 300, 344, 540, 580, 1180].map((x, i) => i % 2 ? arbol(x, 336, 18, p.o, p.t) : abeto(x, 338, 72 + i * 6, p.o)).join(''),
  cas: p => lomas([[0, 236], [220, 214], [460, 232], [700, 206], [960, 226], [1200, 204]], p.f) +
    /* castillo alargado sobre su cerro, a orillas del Duero */
    `<path fill="${p.m}" d="M560 330C660 318 700 214 760 200H1010C1060 214 1100 312 1200 322V340H560Z"/>` + R(752, 158, 262, 44, p.p) + R(752, 184, 262, 18, p.s) + Array.from({ length: 16 }, (_, i) => R(752 + i * 16.8, 150, 9, 9, p.p)).join('') +
    [748, 800, 936, 990].map(x => R(x, 144, 26, 58, p.p) + R(x + 17, 144, 9, 58, p.s) + [0, 1, 2].map(k => R(x + k * 10, 137, 6, 8, p.p)).join('')).join('') +
    R(856, 86, 50, 116, p.p) + R(888, 86, 18, 116, p.s) + `<path fill="${p.p}" d="M850 88v-14h10v7h9v-7h10v7h9v-7h10v7h4v-7h10v14Z"/>` + ventanas(870, 104, 1, 3, 0, 28, p.luz, 10, 16) + ventanas(778, 170, 2, 1, 40, 0, p.luz, 6, 12) + ventanas(916, 170, 1, 1, 0, 0, p.luz, 6, 12) +
    /* pueblo con espadaña */
    R(604, 262, 30, 66, p.p) + `<path fill="${p.p}" d="M600 264l19 -26l19 26Z"/>` + `<path fill="${p.luz}" d="M612 292v-16a7 7 0 0 1 14 0v16Z"/>` + casa(640, 330, 72, 44, p, p.luz) + casa(1078, 330, 66, 46, p, p.luz) + casa(1140, 332, 54, 36, p, p.luz) +
    lomas([[0, 306], [200, 282], [420, 318], [640, 328], [900, 330], [1200, 326]], p.n) +
    /* viñas en hileras */
    [0, 1, 2, 3].map(f => Array.from({ length: 11 - f }, (_, i) => { const x = 30 + f * 8 + i * 36, y = 312 + f * 9 - Math.max(0, 14 - Math.abs(i * 36 - 180) * .1); return `<ellipse cx="${x}" cy="${y.toFixed(1)}" rx="11" ry="6" fill="${f % 2 ? p.o : mezclaC(p.o, p.n, .3)}"/>`; }).join('')).join('') +
    [470, 494, 520, 726, 1040].map((x, i) => `<path fill="${p.o}" d="M${x} ${250 + i % 3 * 6}c9 20 9 60 0 84c-9 -24 -9 -64 0 -84Z"/>`).join('')
};
const PUENTE = { /* cada río lo cruza su puente */
  it: p => [0, 1, 2].map(i => `<path fill="${p.s}" d="M${330 + i * 84} 330h88v62h-12c0 -44 -64 -44 -64 0h-12Z"/>`).join('') + R(326, 306, 262, 26, p.p) + [0, 1, 2, 3, 4, 5, 6].map(i => R(330 + i * 36, 288 - i % 2 * 6, 32, 28 + i % 2 * 6, [p.p, p.col, p.s][i % 3]) + R(328 + i * 36, 284 - i % 2 * 6, 36, 6, p.t) + R(341 + i * 36, 298, 8, 10, p.luz)).join(''),
  arn: p => `<path fill="${p.s}" d="M300 338q110 -52 220 0v52h-30c0 -62 -160 -62 -160 0h-30Z"/>`,
  ca: p => `<path fill="none" stroke="${p.t}" stroke-width="6" d="M330 322h258M330 356h258${[0, 1, 2, 3, 4, 5].map(i => `M${330 + i * 43} 322l43 34M${373 + i * 43} 322l-43 34`).join('')}"/>`,
  va: p => `<path fill="${p.o}" d="M396 372h132c-8 20 -26 26 -46 26h-46c-20 0 -34 -8 -40 -26Z"/>${R(458, 262, 5, 112, p.o)}<path fill="${p.p}" d="M414 352L486 236c18 40 24 80 18 116Z"/>`,
  arg: p => `<path fill="${p.s}" d="M290 350l130 -48l130 48v42h-26c-6 -78 -202 -78 -208 0h-26Z"/>`,
  cas: p => R(262, 318, 330, 14, p.p) + [0, 1, 2, 3, 4].map(i => `<path fill="${p.s}" d="M${266 + i * 65} 330h65v58h-9c0 -50 -47 -50 -47 0h-9Z"/>`).join('') + R(400, 276, 40, 44, p.p) + `<path fill="${p.t}" d="M396 278l24 -20l24 20Z"/>`
};
let nEsc = 0;
const NUBES = (c, o) => `<g fill="${c}" opacity="${o}">${[[250, 70, 1], [760, 44, .8], [1040, 104, .62]].map(([x, y, k], i) => `<g class="e-nube n${i}"><path transform="translate(${x} ${y}) scale(${k})" d="M-70 18a20 20 0 0 1 14 -36a34 34 0 0 1 62 -10a26 26 0 0 1 42 16a16 16 0 0 1 14 30Z"/></g>`).join('')}</g>`;
function escena(l, noche, clase = '', caja = '0 0 1200 440') {
  const p = paleta(l, noche), id = 'cielo' + ++nEsc, viva = clase.includes('viva'), h = new Date().getHours() + new Date().getMinutes() / 60, k = Math.min(1, Math.max(0, noche ? ((h + 6) % 24) / 14 : (h - 7) / 13));
  /* en la portada, el sol o la luna van donde toca a esa hora */
  const sol = clase.includes('portada-e') ? [Math.round(560 + 480 * k), Math.round(150 - 104 * Math.sin(Math.PI * k))] : [650, 96];
  return `<svg class="escena ${clase}" xmlns="http://www.w3.org/2000/svg" viewBox="${caja}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset=".75" stop-color="${p.b}"/></linearGradient></defs><rect width="1200" height="440" fill="url(#${id})"/>${noche ? [[80, 40], [190, 90], [340, 20], [520, 60], [640, 24], [760, 80], [980, 26], [1120, 70], [430, 110], [1050, 110]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3 * .7}" fill="#f4edd2"/>`).join('') : ''}<g transform="translate(${sol[0]} ${sol[1]})"><circle r="${noche ? 26 : 38}" fill="${p.sol}"/>${noche ? `<circle cx="11" cy="-8" r="22" fill="${mezclaC(p.a, p.b, .25)}"/>` : ''}</g>${viva ? NUBES(noche ? mezclaC(p.a, '#ffffff', .1) : '#ffffff', noche ? .5 : .75) : ''}${LUGAR[l](p)}<path fill="${p.w}" d="M0 352c180 -22 340 -14 520 -12s460 -14 680 -4V440H0Z"/>${PUENTE[l](p)}<path class="e-ondas" fill="none" stroke="${mezclaC(p.w, noche ? '#ffffff' : '#ffffff', noche ? .18 : .42)}" stroke-width="4" stroke-linecap="round" d="M60 384h90M200 404h150M640 376h120M820 402h180M1040 380h80M560 418h130M90 424h60"/></svg>`;
}
/* adornos de las orillas: de la alta montaña al mar */
function adorno(n, l, noche) {
  const p = paleta(l, noche), s = {
    A1: [`<path fill="${p.f}" d="M2 96L40 18L62 58L74 40L98 96Z"/><path fill="${p.nieve}" d="M40 18l14 30l-8 -5l-7 9l-6 -9l-8 5Z"/>`, abeto(30, 96, 78, p.n) + abeto(66, 96, 56, p.o), `<path fill="${p.f}" d="M8 96l10 -28l22 -12l20 10l8 30Z"/><path fill="${p.m}" d="M50 96l6 -20l18 -6l16 26Z"/>`],
    A2: [abeto(26, 96, 64, p.o) + abeto(54, 96, 84, p.n) + abeto(80, 96, 52, p.o), `<path fill="${p.f}" d="M4 96C6 60 10 30 22 22h54c12 8 16 40 20 74Z"/><path fill="${p.m}" d="M4 96C6 60 10 30 22 22h12c-6 24 -8 50 -8 74ZM96 96c-4 -34 -8 -66 -20 -74h-10c6 24 8 50 8 74Z"/><path fill="${p.w}" d="M38 22h24c4 22 6 46 6 64c8 2 12 6 14 10H18c2 -4 6 -8 14 -10c0 -18 2 -42 6 -64Z"/><path fill="none" stroke="${p.nieve}" stroke-width="3" stroke-linecap="round" opacity=".7" d="M46 30c-3 16 -4 32 -4 48M55 38c2 14 3 26 3 38"/>`, casa(18, 96, 62, 40, p, p.luz, 1.4)],
    B1: [arbol(34, 96, 20, p.n, p.t) + arbol(72, 96, 14, p.o, p.t), casa(10, 96, 46, 44, p, p.luz) + R(64, 46, 20, 50, p.p) + T(60, 48, 28, 24, p.t), `<path fill="${p.m}" d="M0 96c20 -34 44 -34 60 -10c10 -16 28 -18 40 10Z"/>` + arbol(50, 80, 13, p.o, p.t)],
    B2: [cipres(24, 96, 70, p.n) + cipres(48, 96, 84, p.o) + cipres(72, 96, 62, p.n), `<path fill="${p.p}" d="M30 96l6 -52h28l6 52Z"/><path fill="${p.t}" d="M32 46l18 -20l18 20Z"/><path stroke="${p.o}" stroke-width="4" d="M50 44L18 16M50 44L84 18M50 44L22 76M50 44L82 74"/>`, casa(8, 96, 40, 52, p, p.luz) + casa(52, 96, 42, 38, p, p.luz)],
    C1: [`<path fill="${p.o}" d="M14 76h72c-4 14 -14 20 -26 20H36c-12 0 -20 -8 -22 -20Z"/>` + R(48, 14, 4, 62, p.o) + `<path fill="${p.p}" d="M54 16c22 14 28 34 26 54H54ZM46 28v42H20c4 -18 12 -32 26 -42Z"/>`, `<path fill="${p.p}" d="M38 96l5 -64h14l5 64Z"/>` + R(41, 50, 18, 12, p.t) + R(40, 74, 21, 12, p.t) + R(42, 20, 16, 12, p.luz) + T(39, 21, 22, 12, p.t), `<path fill="none" stroke="${p.o}" stroke-width="4" stroke-linecap="round" d="M8 40q12 -14 22 0q10 -14 22 0M50 66q10 -12 18 0q8 -12 18 0"/>`],
    C2: [`<path fill="${p.w}" d="M0 78q12 -10 25 0t25 0t25 0t25 0v18H0Z"/><path fill="${p.o}" d="M26 70c10 -30 40 -34 54 -8l12 -8l-4 14l6 10l-14 -4c-16 12 -40 10 -54 -4Z"/><circle cx="40" cy="62" r="3" fill="${p.nieve}"/>`, `<path fill="${p.s}" d="M8 96c4 -22 18 -30 34 -28c4 -14 30 -14 36 4c10 2 16 12 16 24Z"/><path fill="${p.o}" d="M48 72c-2 -20 0 -34 6 -46l4 1c-6 14 -7 28 -5 45Z"/><path fill="none" stroke="${p.n}" stroke-width="6" stroke-linecap="round" d="M56 28q-18 -10 -28 4M56 28q-8 -18 -24 -12M56 28q18 -14 30 0M56 28q10 -18 26 -10"/>`, `<circle cx="50" cy="52" r="30" fill="none" stroke="${p.t}" stroke-width="5"/><path fill="${p.t}" d="M50 28l8 24l-8 24l-8 -24Z"/><path fill="${p.p}" d="M50 52h8l-8 24l-8 -24Z"/>`]
  }[n]; return s;
}
/* el gato de LinguaViva: su cola es el río de las cinco lenguas */
const CORR = ['#6fcf9c', '#7fbcf2', '#f194a6', '#f5ab5c', '#dcbd55'];
/* cinco franjas paralelas a una sola curva: la cola nace fina y se ensancha hasta ser río */
const COLA = (() => {
  const tr = [[340, 372, 400, 340, 452, 290, 462, 330], [462, 330, 474, 386, 420, 420, 360, 416], [360, 416, 290, 412, 240, 384, 170, 400], [170, 400, 90, 418, 20, 440, -110, 408]], pts = [];
  tr.forEach((c, n) => { for (let i = n ? 1 : 0; i <= 14; i++) { const t = i / 14, u = 1 - t, f = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; pts.push([0, 1].map(k => f.reduce((a, x, j) => a + x * c[j * 2 + k], 0))); } });
  const N = pts.length, borde = (k, a, b) => pts.slice(a, b).map((q, i) => { const j = i + a, p0 = pts[Math.max(0, j - 1)], p1 = pts[Math.min(N - 1, j + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], m = Math.hypot(dx, dy) || 1, w = 7 + 13 * Math.min(1, j / 30), o = (k - 2.5) * w; return [(q[0] + dy / m * -o).toFixed(1), (q[1] - dx / m * -o).toFixed(1)]; });
  const tira = (a, b) => CORR.map((c, i) => `<path fill="${c}" stroke="${c}" stroke-width="1" d="M${borde(i, a, b).map(p => p.join(' ')).join('L')}L${borde(i + 1, a, b).reverse().map(p => p.join(' ')).join('L')}Z"/>`).join('');
  return { detras: tira(0, 20), delante: tira(14, N), rosca: tira(0, 42) };
})();
const BORDE = 'stroke="#12343b" stroke-width="9" stroke-linejoin="round"';
function gatoDibujo(modo = 'normal', ropa = typeof ropaPuesta === 'function' ? ropaPuesta() : {}, suelto = false) {
  const tinta = '#12343b';
  const ojo = x => ({ normal: `<ellipse cx="${x}" cy="199" rx="19" ry="25" fill="${tinta}"/><circle cx="${x + 7}" cy="190" r="7" fill="#f1f6f5"/>`, feliz: `<path d="M${x - 22} 206q22 -30 44 0" fill="none" stroke="${tinta}" stroke-width="10" stroke-linecap="round"/>`, duda: `<ellipse cx="${x}" cy="202" rx="17" ry="20" fill="${tinta}"/><circle cx="${x - 5}" cy="194" r="6" fill="#f1f6f5"/><path d="M${x - 20} ${x < 256 ? 168 : 158}l40 ${x < 256 ? -10 : 10}" stroke="${tinta}" stroke-width="8" stroke-linecap="round"/>`, duerme: `<path d="M${x - 22} 198q22 20 44 0" fill="none" stroke="${tinta}" stroke-width="9" stroke-linecap="round"/>` }[modo]);
  return `${suelto ? `<g class="g-cola">${COLA.rosca}</g>` : `<path fill="#1d4a52" d="M-90 420L90 214L150 290L230 190L330 300L410 206L610 420V610H-90Z"/>${COLA.detras}`}<path fill="#f1f6f5" ${suelto ? BORDE : ''} d="M150 440C120 368 142 300 188 270H324C382 300 408 372 390 440Z"/>${suelto ? '<path fill="#dbe7e6" d="M196 440c0 -34 14 -52 34 -52s30 18 30 52ZM262 440c0 -34 14 -52 34 -52s30 18 30 52Z"/>' : COLA.delante}${ropa.cuello || ''}<g class="g-cara"><path fill="#f1f6f5" ${suelto ? BORDE : ''} d="M118 196C112 160 112 110 118 66C120 48 138 42 151 54L206 102C238 94 274 94 306 102L361 54C374 42 392 48 394 66C400 110 400 160 394 196C398 262 336 302 256 302S114 262 118 196Z"/><path fill="#7fbcf2" d="M140 128L143 88L176 117ZM372 128L369 88L336 117Z"/><g class="g-ojos">${ojo(196)}${ojo(316)}</g><path fill="#f194a6" d="M238 232q18 -8 36 0q-4 14 -18 20q-14 -6 -18 -20Z"/><path fill="none" stroke="${tinta}" stroke-width="7" stroke-linecap="round" d="${modo === 'duda' ? 'M256 252v8M238 270q18 -12 36 0' : 'M256 252v8M256 260q-10 14 -26 8M256 260q10 14 26 8'}"/>${ropa.cara || ''}${ropa.cab || ''}</g>`;
}
const gato = (modo, clase = '') => `<svg class="gato ${clase}" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" fill="#12343b"/>${gatoDibujo(modo)}</svg>`;
/* el mismo gato sentado y sin fondo: acompaña en lecciones, juegos y portada */
const gatoSuelto = (modo = 'normal', clase = '') => `<svg class="gs ${clase}" viewBox="96 -6 412 450" aria-hidden="true">${gatoDibujo(modo, undefined, true)}</svg>`;
/* el gato en su barca, para la portada */
const barcaGato = () => `<svg class="gs g-vivo" viewBox="60 -10 460 520" aria-hidden="true">${gatoDibujo('normal', undefined, true)}<path fill="#a85100" d="M70 384H500C492 460 452 500 400 500H176C120 500 78 460 70 384Z"/><path fill="#c9742a" d="M60 372H510V402H60Z"/><path fill="none" stroke="#f1f6f5" stroke-width="8" stroke-linecap="round" d="M112 446H456"/></svg>`;
