// Guarda el juego en el móvil para poder abrirlo sin conexión.
const CACHE = 'vidria-10';
const FILES = ['./', 'js/juego.js?v=10', 'js/mundo.js?v=10', 'js/modelos.js?v=10', 'js/three.min.js?v=10',
  'manifest.webmanifest', 'velero-180.png', 'velero-192.png', 'velero-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('vidria-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Con red, abre siempre la versión más reciente; sin red (o si tarda), usa la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate', key = nav ? './' : e.request;
  const fresh = fetch(e.request.url, {cache: 'no-cache'}).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const hit = await caches.match(key);
    if (!hit) return fresh;
    if (!nav) return hit;
    const wait = new Promise(ok => setTimeout(ok, 3000, hit));
    return Promise.race([fresh.then(r => r.ok ? r : hit, () => hit), wait]);
  })());
});
