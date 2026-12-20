/* Mapudungukeaiñ Fill Püle: offline support.
   The game page is fetched from the network first, so updates arrive as soon as there is a connection,
   and served from the cache when offline. Icons and Google Fonts are served from the cache.
   Only caches named mapudungukeain-* are managed here; the dictionary keeps its own (nemulkawe-*). */
const CACHE = 'mapudungukeain-v202612040241__VERSION__';
/* novedades: tells players about updates (novedades.js in the page; background check and notification click in novedades_sw.js) */
self.NOV_FEEDS = [['juego', 'Mapudungukeaiñ Fill Püle', 'novedades.json', 'icon-192.png', './']];
try { importScripts('novedades_sw.js'); } catch (e) {}
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './trawun/', './trawun/figura.js',
  './weychan.js', './kewun_audio.js', './img/kewun/bg-lafken.png', './img/kewun/millaray-0.png', './img/kewun/millaray-1.png', './img/kewun/millaray-2.png', './img/kewun/millaray-3.png', './img/kewun/laftrache.png', './img/kewun/chonchon.png', './img/kewun/kolokolo.png',
  './img/lof/achawall.webp', './img/lof/bg-lafkenmapu.webp', './img/lof/bg-lelfun.webp', './img/lof/bg-pewenmapu.webp', './img/lof/bg-puelmapu.webp', './img/lof/bg-willimapu.webp', './img/lof/challa.webp', './img/lof/challwa.webp', './img/lof/challwafe.webp', './img/lof/choyke.webp', './img/lof/foye.webp', './img/lof/kachilla.webp', './img/lof/kawellu.webp', './img/lof/ko.webp', './img/lof/kudi.webp', './img/lof/kutral.webp', './img/lof/lafken.webp', './img/lof/lawal.webp', './img/lof/lawen.webp', './img/lof/lewfu.webp', './img/lof/lil.webp', './img/lof/luan.webp', './img/lof/mamull.webp', './img/lof/manke.webp', './img/lof/mansana.webp', './img/lof/mansun.webp', './img/lof/mawida.webp', './img/lof/mawun.webp', './img/lof/narki.webp', './img/lof/ngulliw.webp', './img/lof/palin.webp', './img/lof/pangi.webp', './img/lof/pewen.webp', './img/lof/pewentu.webp', './img/lof/ponu.webp', './img/lof/pu-choyke.webp', './img/lof/pudu.webp', './img/lof/ruka.webp', './img/lof/sanwe.webp', './img/lof/trayenko.webp', './img/lof/tregul.webp', './img/lof/trewa.webp', './img/lof/ufisa.webp', './img/lof/wa.webp', './img/lof/waka.webp', './img/lof/wampo.webp', './img/lof/witral.webp', './img/vest-pet-choyke.webp',
  './img/vest/bg-kuyen.webp', './img/vest/bg-lafken.webp', './img/vest/bg-lewfu.webp', './img/vest/bg-mawida.webp', './img/vest/bg-palin.webp', './img/vest/bg-pewen.webp', './img/vest/bg-puelmapu.webp', './img/vest/bg-pukem.webp', './img/vest/bg-rayen.webp', './img/vest/bg-ruka.webp', './img/vest/bg-trayenko.webp', './img/vest/bg-tripantu.webp', './img/vest/bg-willimapu.webp', './img/vest/bg-wingkul.webp', './img/vest/i-chamallwe.webp', './img/vest/i-chaway.webp', './img/vest/i-chiripa-kelu.webp', './img/vest/i-chiripa.webp', './img/vest/i-chumpiru.webp', './img/vest/i-kupam.webp', './img/vest/i-foye-hand.webp', './img/lof/namku.webp', './img/lof/pilmaykenn.webp', './img/lof/kollof.webp', './img/vest/pet-chinge.webp', './img/vest/pet-wakag.webp', './img/vest/pet-nguru.webp', './img/vest/pet-unum.webp', './img/vest/i-pifilka.webp', './img/vest/i-kullkull.webp', './img/vest/i-trutruka.webp', './img/vest/i-ikulla-chod.webp', './img/vest/i-ikulla-karu.webp', './img/vest/i-ikulla-lig.webp', './img/vest/i-ikulla-kuru.webp', './img/vest/i-ikulla-kelu.webp', './img/vest/i-ikulla.webp', './img/vest/i-makun-kolu.webp', './img/vest/p-kallfurungi.webp', './img/vest/i-awar-hand.webp', './img/vest/i-chillka.webp', './img/vest/i-ngulliw-hand.webp', './img/vest/i-challa-hand.webp', './img/vest/i-newen-hand.webp', './img/vest/i-challwa-hand.webp', './img/vest/i-shikill-hand.webp', './img/vest/i-witral-hand.webp', './img/vest/i-tokikura.webp', './img/vest/i-waiki.webp', './img/vest/i-pali-hand.webp', './img/vest/i-wuno.webp', './img/vest/i-lawen-hand.webp', './img/vest/i-wada.webp', './img/vest/i-kultrun.webp', './img/vest/i-llangka-kallfu.webp', './img/vest/i-llangka-kelu.webp', './img/vest/i-llangka.webp', './img/vest/i-makun-kallfu.webp', './img/vest/i-makun-karu.webp', './img/vest/i-makun-kuru.webp', './img/vest/i-makun-lig.webp', './img/vest/i-makun.webp', './img/vest/i-ngutrowe.webp', './img/vest/i-panu.webp', './img/vest/i-shikill.webp', './img/vest/i-trapelakucha.webp', './img/vest/i-trarilonko-kallfu.webp', './img/vest/i-trarilonko-karu.webp', './img/vest/i-trarilonko-lana.webp', './img/vest/i-trarilonko.webp', './img/vest/i-trariwe-chod.webp', './img/vest/i-trariwe-kallfu.webp', './img/vest/i-trariwe-karu.webp', './img/vest/i-trariwe-kuru.webp', './img/vest/i-trariwe.webp', './img/vest/i-tupu.webp', './img/vest/p-challwafe.webp', './img/vest/p-janequeo.webp', './img/vest/p-kimelfe.webp', './img/vest/p-kuku.webp', './img/vest/p-kulapang.webp', './img/vest/p-laku.webp', './img/vest/p-lawentuchefe.webp', './img/vest/p-leftraru.webp', './img/vest/p-lonko.webp', './img/vest/p-machi.webp', './img/vest/p-ngenpin.webp', './img/vest/p-palife.webp', './img/vest/p-pascual-kona.webp', './img/vest/p-pichi-domo.webp', './img/vest/p-pichi-wentru.webp', './img/vest/p-rutrafe.webp', './img/vest/p-tpl-domo.webp', './img/vest/p-tpl-wentru.webp', './img/vest/p-ulkantufe.webp', './img/vest/p-weychafe.webp', './img/vest/p-witralfe.webp', './img/vest/pet-choyke.webp', './img/vest/pet-luan.webp', './img/palin/blue-post.webp', './img/palin/blue-run.webp', './img/palin/blue-strike.webp', './img/palin/crowd.webp', './img/palin/field.webp', './img/palin/pali.webp', './img/palin/red-post.webp', './img/palin/red-run.webp', './img/palin/red-strike.webp'];   /* the Lof's painted art, so it shows offline */   /* Trawün opens offline too, showing the last messages and posts it saw */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mapudungukeain-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/\/novedades\.json$/.test(new URL(req.url).pathname)) return;   /* always from the network: novedades.js compares it with what the player has seen */
  const url = new URL(req.url);
  /* the dictionary (diccionario/), the verb builder (verbos/), Ruka mew (ruka/), the apps hub (apps/) and the about page (acerca/) are separate pages: never cache them as the game page,
     and leave the dictionary's files to its own service worker */
  const scope = new URL(self.registration.scope).pathname;
  const rel = url.pathname.slice(scope.length);
  /* Trawün (trawun/): network first, so it is current when online, and from the cache offline. Its messages and posts
     come from another address (the Cloudflare service) and are never cached here: the page keeps its own last copy. */
  if (url.origin === location.origin && /^trawun\//.test(rel)) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? './trawun/' : req, copy)); } return r; })
      .catch(() => caches.match(req.mode === 'navigate' ? './trawun/' : req, { ignoreSearch: true })));
    return;
  }
  if (url.origin === location.origin && /^(diccionario|acerca|verbos|ruka|apps)\//.test(rel)) return;   /* Ruka mew and the apps hub (apps/) have their own service workers */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  /* the manifest and icons are fetched from the network first: Android re-reads them to install or update the app, and a
     stale cached copy keeps an old scope or makes the install fall back to a Chrome shortcut */
  if (url.origin === location.origin && /\/manifest\.webmanifest$|\/(icon-\d+|icon-maskable-\d+|apple-touch-icon)\.png$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req)));
    return;
  }
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r; })));
  }
});
