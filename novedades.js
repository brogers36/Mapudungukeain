/* Novedades: tells players when an app has been updated and what changed.
   Same file in every Mapudungun app (game, dictionary, verb builder, Ruka mew, Kewün Newen, the apps hub).

   How it works, with no server and no account:
   - Each app has a novedades.json next to its page: {"items":[{"id":"2026-12-01T16:30","es":"...","en":"...","url":"..."}]}.
     A new entry goes in every time the app is updated (tools/novedad.py adds one).
   - On opening the app, and on coming back to it, this script reads that file from the network. Entries the player has
     not seen appear in a small notice with "Entendido". A first-time player sees nothing (everything counts as seen).
   - If the app itself was replaced while open (a new service worker took over) and there is no new entry, the notice
     says the app was updated and offers to reload.
   - While there is news not yet seen, the installed app's icon shows a small number (where the system supports app badges).
   - "Avisarme" asks once for permission to show system notifications. Where the browser supports background checks
     (Chrome and Edge on Android and desktop, installed app), the service worker then checks novedades.json about twice a
     day and shows a notification even when the app is closed. Elsewhere (iPhone, Firefox) the notice appears on the
     next opening.
   What has been seen is kept in the browser (Cache Storage, shared with the service worker; localStorage as fallback).

   Script tag:  <script src="novedades.js" data-app="diccionario" data-name="Tañi Nemülkawe" data-feed="novedades.json"
                 data-lang-key="mpk_lang" defer></script>
   Optional:    data-reload="0"  (the app reloads itself on update, so no reload offer)
                data-feeds='[["juego","Mapudungukeaiñ","/Mapudungukeain/novedades.json"], ...]'  (the hub: several apps)
                data-pos="top"   (notice at the top instead of the bottom) */
(function () {
  'use strict';
  var S = document.currentScript;
  if (!S || !window.fetch) return;
  var D = S.dataset;
  var FEEDS;
  try { FEEDS = D.feeds ? JSON.parse(D.feeds) : [[D.app, D.name, D.feed || 'novedades.json']]; } catch (e) { return; }
  FEEDS = FEEDS.map(function (f) { return [f[0], f[1], new URL(f[2], location.href).href]; });
  var LKEY = D.langKey || 'mpk_lang';
  var RELOAD = D.reload !== '0';
  var STATE = 'nov-state';
  /* notices began on 2026-12-01: a player who used the apps before then and opens one for the first time since sees what came
     after that date; a brand-new visitor starts with everything counted as seen */
  var SINCE = '2026-12-01T23:30:00';
  function returning() {
    try { for (var i = 0; i < localStorage.length; i++) if (/^(mpk_|kw_|apps-lang|nemulkawe|verbos|ruka)/.test(localStorage.key(i) || '')) return true; } catch (e) {}
    return false;
  }
  /* GitHub Pages lets its servers reuse a copy for up to ten minutes: a unique query string makes them fetch the new one */
  function bust(u) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'n=' + Date.now(); }

  function lang() {
    try { var v = (localStorage.getItem(LKEY) || '').replace(/"/g, ''); if (/^en/.test(v)) return 'en'; if (/^es/.test(v)) return 'es'; } catch (e) {}
    return D.lang || 'es';   /* the apps start in Spanish until the player picks English */
  }
  function T(es, en) { return lang() === 'en' ? en : es; }

  /* seen state: Cache Storage (so the service worker shares it), localStorage as fallback */
  function stateKey(app) { return new URL('__nov_' + encodeURIComponent(app), location.origin + '/').href; }
  function readState(app) {
    var ls = null; try { ls = JSON.parse(localStorage.getItem('nov_' + app) || 'null'); } catch (e) {}
    if (!window.caches) return Promise.resolve(ls || {});
    return caches.open(STATE).then(function (c) { return c.match(stateKey(app)); })
      .then(function (r) { return r ? r.json() : (ls || {}); }).catch(function () { return ls || {}; });
  }
  function writeState(app, st) {
    st.lang = lang();
    try { localStorage.setItem('nov_' + app, JSON.stringify(st)); } catch (e) {}
    if (!window.caches) return Promise.resolve();
    return caches.open(STATE).then(function (c) {
      return c.put(stateKey(app), new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } }));
    }).catch(function () {});
  }

  /* the notice */
  var box = null;
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
  var BTN = 'font:600 14px/1.2 system-ui,sans-serif;border-radius:8px;padding:8px 12px;cursor:pointer;min-height:36px;border:1px solid rgba(255,255,255,.35);';
  function show(groups, updatedOnly, onDone) {
    if (box) box.remove();
    var top = D.pos === 'top';
    box = el('div', 'position:fixed;left:50%;transform:translateX(-50%);' + (top ? 'top:calc(12px + env(safe-area-inset-top,0px));' : 'bottom:calc(12px + env(safe-area-inset-bottom,0px));') +
      'z-index:2147483000;width:min(520px,calc(100vw - 32px));max-height:60vh;overflow:auto;box-sizing:border-box;padding:14px 16px;' +
      'background:#1d1a33;color:#f6efdc;border:1px solid #e9b53c;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.45);' +
      'font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:left');
    box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    /* taps on the notice must not reach the app underneath (Kewün Newen reads taps anywhere on the page) */
    ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); }); });
    if (updatedOnly) {
      box.appendChild(el('div', 'font-weight:700;margin-bottom:4px', T('¡Nueva versión!', 'New version!')));
      box.appendChild(el('div', '', T(groups + ' se actualizó. Recarga para usar la versión nueva.', groups + ' has been updated. Reload to use the new version.')));
    } else {
      groups.forEach(function (g) {
        box.appendChild(el('div', 'font-weight:700;margin:2px 0 4px', T('Novedades en ', "What's new in ") + g.name));
        var ul = el('ul', 'margin:0 0 6px;padding-left:20px');
        g.items.slice(0, 4).forEach(function (it) {
          var li = el('li', 'margin:2px 0');
          li.appendChild(document.createTextNode(lang() === 'en' ? (it.en || it.es) : (it.es || it.en)));
          if (it.url) { var a = el('a', 'color:#e9b53c;margin-left:6px', T('Ver', 'Open')); a.href = it.url; li.appendChild(a); }
          ul.appendChild(li);
        });
        if (g.items.length > 4) ul.appendChild(el('li', 'list-style:none;opacity:.75', T('y ' + (g.items.length - 4) + ' más', 'and ' + (g.items.length - 4) + ' more')));
        box.appendChild(ul);
      });
    }
    var row = el('div', 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;justify-content:flex-end');
    var canAsk = ('Notification' in window) && Notification.permission === 'default' && ('serviceWorker' in navigator);
    if (canAsk) {
      var b0 = el('button', BTN + 'background:transparent;color:#f6efdc', T('🔔 Avisarme', '🔔 Notify me'));
      b0.type = 'button';
      b0.title = T('Recibir un aviso cuando haya novedades', 'Get a notification when there is something new');
      b0.onclick = function () { askNotify(); b0.remove(); };
      row.appendChild(b0);
    }
    if (updatedOnly && RELOAD) {
      var b1 = el('button', BTN + 'background:#e9b53c;color:#1d1a33;border-color:#e9b53c', T('Recargar', 'Reload'));
      b1.type = 'button'; b1.onclick = function () { onDone && onDone(); location.reload(); };
      row.appendChild(b1);
    }
    var b2 = el('button', BTN + (updatedOnly && RELOAD ? 'background:transparent;color:#f6efdc' : 'background:#e9b53c;color:#1d1a33;border-color:#e9b53c'), T('Entendido', 'Got it'));
    b2.type = 'button'; b2.onclick = function () { onDone && onDone(); box.remove(); box = null; };
    row.appendChild(b2);
    box.appendChild(row);
    (document.body || document.documentElement).appendChild(box);
  }

  /* app-icon badge (Badging API): a number on the installed app's icon while there is news not yet seen.
     Chrome and Edge on Windows, macOS and ChromeOS; Safari on iPhone and iPad for apps on the home screen once notifications
     are allowed; Android shows a dot when a notification is waiting. Elsewhere nothing happens. */
  function badge(n) {
    try {
      if (n > 0 && navigator.setAppBadge) navigator.setAppBadge(n).catch(function () {});
      else if (!n && navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
    } catch (e) {}
  }

  /* system notifications: permission on a click only, then background checks where supported */
  function askNotify() {
    if (!('Notification' in window)) return;
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted' || !navigator.serviceWorker) return;
      FEEDS.forEach(function (f) { readState(f[0]).then(function (st) { writeState(f[0], st); }); });   /* stores the language for the worker */
      navigator.serviceWorker.ready.then(function (reg) {
        if (!reg.periodicSync) return;
        var go = function () { return reg.periodicSync.register('novedades', { minInterval: 12 * 60 * 60 * 1000 }).catch(function () {}); };
        if (navigator.permissions && navigator.permissions.query) {
          navigator.permissions.query({ name: 'periodic-background-sync' }).then(function (s) { if (s.state === 'granted') go(); }).catch(go);
        } else go();
      }).catch(function () {});
    }).catch(function () {});
  }

  /* check the feeds */
  var lastCheck = 0, busy = false;
  function sorted(j) { return ((j && j.items) || []).filter(function (i) { return i && i.id; }).sort(function (a, b) { return a.id < b.id ? 1 : a.id > b.id ? -1 : 0; }); }
  function check(force) {
    if (busy || (!force && Date.now() - lastCheck < 5 * 60 * 1000) || navigator.onLine === false || box) return Promise.resolve(false);
    busy = true; lastCheck = Date.now();
    return Promise.all(FEEDS.map(function (f) {
      return fetch(bust(f[2]), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        .then(function (j) {
          var items = sorted(j);
          if (!items.length) return null;
          return readState(f[0]).then(function (st) {
            if (!st.seen) {
              st.seen = returning() ? SINCE : items[0].id;
              if (st.seen === items[0].id || !items.some(function (i) { return i.id > st.seen; })) return writeState(f[0], st).then(function () { return null; });
            }
            var fresh = items.filter(function (i) { return i.id > st.seen; });
            return fresh.length ? { app: f[0], name: f[1], items: fresh, st: st } : null;
          });
        });
    })).then(function (gs) {
      busy = false;
      gs = gs.filter(Boolean);
      if (!gs.length) { badge(0); return false; }
      badge(gs.reduce(function (n, g) { return n + g.items.length; }, 0));
      show(gs, false, function () { badge(0); gs.forEach(function (g) { g.st.seen = g.items[0].id; writeState(g.app, g.st); }); });
      return true;
    }).catch(function () { busy = false; return false; });
  }

  function start() {
    setTimeout(function () { check(true); }, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(false); });
    if (navigator.serviceWorker && RELOAD && !D.feeds) {
      var had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!had) { had = true; return; }
        setTimeout(function () { check(true).then(function (shown) { if (!shown && !box) show(FEEDS[0][1], true); }); }, 800);
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
