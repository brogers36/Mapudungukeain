/* Apps de mapudungun (the hub): offline support for this page only. Network first, cache as fallback.
   Manages only caches named apps-*; every app keeps its own service worker and cache. */
const CACHE='apps-v202611291745';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('apps-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);
  const scope=new URL(self.registration.scope).pathname;if(url.origin!==location.origin||!url.pathname.startsWith(scope))return;   // the apps themselves are never touched
  e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req.mode==='navigate'?'./index.html':req,c))}return r})
    .catch(()=>caches.match(req.mode==='navigate'?'./index.html':req,{ignoreSearch:true})))});
