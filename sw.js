/* LinguaViva sin conexión. Al publicar cambios, sube el número de V. */
const V = 'lv-8', AUDIO = 'lv-audio';
const BASE = ['index.html', ...['app.css', 'idiomas.js', 'idiomas/it.js', 'idiomas/arn.js', 'idiomas/ca.js', 'idiomas/va.js', 'idiomas/arg.js', 'idiomas/g-it.js', 'idiomas/g-arn.js', 'idiomas/g-ca.js', 'idiomas/g-va.js', 'idiomas/g-arg.js', 'iconos.js', 'escenas.js', 'nucleo.js', 'vida.js', 'cultas.js', 'practica.js', 'teatro.js', 'juegos.js', 'resumen.js', 'ajustes.js', 'cuenta.js', 'duelos.js', 'ejercicios.js', 'vistas.js', 'datos/datos.js', 'manifest.webmanifest', 'iconos/icono.svg', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-m-512.png', 'fuentes/andika-latin-400-normal.woff2', 'fuentes/andika-latin-700-normal.woff2', 'fuentes/andika-latin-ext-400-normal.woff2', 'fuentes/andika-latin-ext-700-normal.woff2', 'fuentes/bricolage-grotesque-latin-wght-normal.woff2', 'fuentes/bricolage-grotesque-latin-ext-wght-normal.woff2'].map(x => 'recursos/' + x)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('lv-') && x !== V && x !== AUDIO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* el audio se sirve por trozos: los navegadores lo piden con Range */
async function trozo(req, r) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(), n = b.byteLength, i = m[1] ? +m[1] : n - +m[2], f = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  return new Response(b.slice(i, f + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${i}-${f}/${n}`, 'Content-Length': f - i + 1, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.mp3')) { e.respondWith((async () => { const c = await caches.open(AUDIO); let r = await c.match(u.href); if (!r) { r = await fetch(u.href); if (!r.ok) return r; await c.put(u.href, r.clone()); } return trozo(e.request, r); })()); return; }
  e.respondWith((async () => { const c = await caches.open(V), r = await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true }); return r || fetch(e.request); })());
});
