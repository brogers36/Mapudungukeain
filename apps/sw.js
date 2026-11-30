/* The apps hub moved to https://brogers36.github.io/apps/ . This worker only removes itself and its old cache. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('apps-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()))});
