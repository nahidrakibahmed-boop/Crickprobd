/* Offline support: saved copy first, refreshed in the background */
const CACHE = 'crickbd-v40';
const FILES = [
  './',
  './manifest.json',
  './live.html',
  './js/extras.js',
  './js/more.js',
  './js/update.js',
  './js/premium.js',
  './js/logobug.js',
  './js/overlay-cng.js',
  './js/overlay-stars.js',
  './js/pro.js',
  './js/pro2.js',
  './js/pro3.js',
  './js/stars-defs.js',
  './js/match-photos.js',
  './css/controller-pro.css',
  './apple-touch-icon.png',
  './controller.html',
  './css/controller-fit.css',
  './css/controller-fix.css',
  './css/controller.css',
  './css/customize.css',
  './css/overlay-auto.css',
  './css/overlay-bars.css',
  './css/overlay-cards.css',
  './css/overlay-final.css',
  './css/overlay-fix.css',
  './css/overlay-sheet.css',
  './css/overlay-t4.css',
  './css/overlay-t56.css',
  './css/overlay.css',
  './css/pages.css',
  './css/studio.css',
  './css/style.css',
  './css/ui.css',
  './customize.html',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './index.html',
  './js/adjust.js',
  './js/infoline.js',
  './js/account.js',
  './js/controller-extra.js',
  './js/controller.js',
  './js/customize.js',
  './js/editmatch.js',
  './js/firebase-config.js',
  './js/lock.js',
  './js/match.js',
  './js/matches.js',
  './js/overlay-bars.js',
  './js/overlay-bugs.js',
  './js/overlay-cards.js',
  './js/overlay-extra.js',
  './js/overlay-more.js',
  './js/overlay-sheet.js',
  './js/overlay-squad.js',
  './js/overlay-studio.js',
  './js/overlay-style.js',
  './js/overlay.js',
  './js/player.js',
  './js/studio-defs.js',
  './js/studio.js',
  './js/sync.js',
  './js/team.js',
  './js/tlist.js',
  './js/tournament.js',
  './js/tview.js',
  './js/ui.js',
  './match.html',
  './matches.html',
  './overlay.html',
  './player.html',
  './setpass.html',
  './studio.html',
  './team.html',
  './themes.html',
  './tournament-new.html',
  './tournament-view.html',
  './tournament.html',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'
];
const CDN = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  if (!own && CDN.indexOf(url.hostname) < 0) return;   // Firebase data is never cached

  const saved = () => caches.match(req, { ignoreSearch: own });
  const net = fetch(req).then((res) => {
    if (res && (res.status === 200 || res.type === 'opaque')) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  });
  e.waitUntil(net.catch(() => null));

  // open at once from the saved copy; the newer file is used next time
  e.respondWith(saved().then((r) => r || net));
});
