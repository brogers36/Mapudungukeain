/* Novedades, service-worker side (loaded with importScripts by each app's sw.js, after it sets self.NOV_FEEDS).
   Where the browser offers periodic background sync (Chrome and Edge, installed app, after the player pressed
   "Avisarme"), checks each app's novedades.json about twice a day and shows a notification for entries not yet seen.
   Shares the seen state with novedades.js through Cache Storage ('nov-state'). */
(function () {
  var FEEDS = self.NOV_FEEDS || [];
  var STATE = 'nov-state';
  function key(app) { return new URL('__nov_' + encodeURIComponent(app), self.location.origin + '/').href; }
  function check() {
    if (!self.registration.showNotification || (self.Notification && Notification.permission !== 'granted')) return Promise.resolve();
    return caches.open(STATE).then(function (c) {
      return FEEDS.reduce(function (p, f) {
        return p.then(function () {
          var url = new URL(f[2], self.registration.scope).href;
          return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'n=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            var items = ((j && j.items) || []).filter(function (i) { return i && i.id; }).sort(function (a, b) { return a.id < b.id ? 1 : -1; });
            if (!items.length) return;
            return c.match(key(f[0])).then(function (r) { return r ? r.json() : {}; }).then(function (st) {
              if (!st.seen) { st.seen = items[0].id; return c.put(key(f[0]), new Response(JSON.stringify(st))); }
              var fresh = items.filter(function (i) { return i.id > st.seen; });
              if (!fresh.length) return;
              var en = st.lang === 'en';
              var body = fresh.slice(0, 3).map(function (i) { return en ? (i.en || i.es) : (i.es || i.en); }).join('\n');
              st.seen = fresh[0].id;
              return self.registration.showNotification((en ? "What's new: " : 'Novedades: ') + f[1], {
                body: body, tag: 'nov-' + f[0], icon: new URL(f[3] || 'icon-192.png', self.registration.scope).href,
                data: { url: f[4] ? new URL(f[4], self.registration.scope).href : self.registration.scope }
              }).then(function () {
                try { if (self.navigator && self.navigator.setAppBadge) self.navigator.setAppBadge(fresh.length).catch(function () {}); } catch (e) {}   /* number on the app icon */
                return c.put(key(f[0]), new Response(JSON.stringify(st)));
              });
            });
          }).catch(function () {});
        });
      }, Promise.resolve());
    }).catch(function () {});
  }
  self.addEventListener('periodicsync', function (e) { if (e.tag === 'novedades') e.waitUntil(check()); });
  self.addEventListener('notificationclick', function (e) {
    if (!e.notification.tag || e.notification.tag.indexOf('nov-') !== 0) return;
    e.notification.close();
    var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(url) === 0 && cs[i].focus) return cs[i].focus();
      return self.clients.openWindow ? self.clients.openWindow(url) : null;
    }));
  });
})();
