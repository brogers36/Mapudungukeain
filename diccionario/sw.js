/* Tañi Nemülkawe: offline support. The page and data are fetched from the network first, so updates arrive as soon as
   there is a connection, and served from the cache when offline. The parser engine (motor.js) is cached too and revalidated on each load. */
const CACHE = 'nemulkawe-202612081200';
/* novedades: tells players about updates (novedades.js in the page; background check and notification click in novedades_sw.js) */
self.NOV_FEEDS = [['diccionario', 'Tañi Nemülkawe', 'novedades.json', 'icon-192.png', './']];
try { importScripts('../novedades_sw.js'); } catch (e) {}
/* Everything the dictionary needs is stored at install, so it works fully offline from the first visit: the word
   analyser (worker.js, stub.js, motor.js) and the data loaded later on demand (datos_es.js for Spanish search,
   ejemplos.js for examples) included. Before, motor.js was only cached when fetched, and the analyser could miss it offline. */
const CORE = ['./', './index.html', './datos.js', './datos_es.js', './ejemplos.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './worker.js', './stub.js', './motor.js', './motor_cond.js', './motor_am.js', './gramatica.js', './conjugar/', './conjugar/index.html', './herramientas.css', './oraciones/', './oraciones/index.html', './frases/', './frases/index.html', './frases/buscar.js',
  /* the verb builder page (conjugar/) has no rules of its own: it loads the verb app's files, one copy for both */
  '../verbos/app.js', '../verbos/app.css', '../verbos/reglas.js', '../verbos/raices.js', '../verbos/datos.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('nemulkawe-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/\/novedades\.json$/.test(new URL(req.url).pathname)) return;   /* always from the network: novedades.js compares it with what the player has seen */
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  const inScope = url.origin === location.origin && url.pathname.startsWith(scope.pathname);
  /* the dictionary's web page (acerca/) is a separate page: never cache it as the app page */
  if (url.origin === location.origin && url.pathname.startsWith(scope.pathname + 'acerca/')) return;
  /* the tool pages (verb builder, sentence builder, ¿Cómo lo dicen?): each its own cached copy (before, the verb builder
     was stored as the dictionary page and replaced it offline). frases/pares.json (13 MB) is not stored at install: it is
     cached the first time someone searches, below. */
  const sub = ['conjugar/', 'oraciones/', 'frases/'].find(d => url.pathname.startsWith(scope.pathname + d));
  if (req.mode === 'navigate' && inScope && sub) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./' + sub + 'index.html', copy)); } return r; })
      .catch(() => caches.match('./' + sub + 'index.html')));
    return;
  }
  /* the game's painted pictures shown on entries (../img/): stored the first time they are seen, so they stay offline */
  if (url.origin === location.origin && url.pathname.startsWith(scope.pathname.replace(/[^/]+\/$/, 'img/')) && /\.webp$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
    return;
  }
  /* the verb app's files used by that page live outside this folder (../verbos/): network first, revalidated, cached for offline */
  if (url.origin === location.origin && url.pathname.startsWith(scope.pathname.replace(/[^/]+\/$/, 'verbos/')) && /\.(js|css)$/.test(url.pathname)) {
    e.respondWith(fetch(req, {cache: 'no-cache'}).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req)));
    return;
  }
  if (req.mode === 'navigate' && inScope) {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  /* the manifest and the icons too: Android's installer re-reads them from the site, and a stale cached copy makes the
     install fall back to a Chrome shortcut */
  /* the parser engine (motor.js) too, and all of these revalidated with the server (no-cache): GitHub Pages lets browsers
     reuse a copy for ten minutes, and a cache-first engine kept the old parser after an update while the page was new */
  if (inScope && /\/(datos|datos_es|ejemplos|worker|stub|gramatica|motor|motor_cond|motor_am)\.js$|\/manifest\.webmanifest$|\/(icon-\d+|icon-maskable-\d+|apple-touch-icon)\.png$/.test(url.pathname)) {
    e.respondWith(fetch(req, {cache: 'no-cache'}).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req)));
    return;
  }
  if (inScope || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r; })));
  }
});
