/* Ruka mew: offline support. Network first so updates arrive as soon as there is a connection; served from the cache offline. */
const CACHE = 'rukamew-202612020009';
/* novedades: tells players about updates (novedades.js in the page; background check and notification click in novedades_sw.js) */
self.NOV_FEEDS = [['ruka', 'Ruka mew', 'novedades.json', 'icon-192.png', './']];
try { importScripts('../novedades_sw.js'); } catch (e) {}
const CORE = ['./', './index.html', './datos.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rukamew-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  if (/\/novedades\.json$/.test(new URL(req.url).pathname)) return;   /* always from the network: novedades.js compares it with what the player has seen */
  const url = new URL(req.url), scope = new URL(self.registration.scope);
  if (url.origin !== location.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(fetch(req, {cache: 'no-cache'}).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
    .catch(() => caches.match(req)));
});
