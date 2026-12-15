const CACHE = 'crickbd-v1';
const FILES = [
  './', './index.html', './tournament.html', './match.html', './matches.html',
  './controller.html', './team.html', './player.html', './themes.html', './overlay.html',
  './css/style.css', './css/pages.css', './css/overlay.css',
  './js/app.js', './js/tournament.js', './js/match.js', './js/matches.js',
  './js/team.js', './js/player.js', './js/controller.js', './js/controller-extra.js',
  './js/overlay.js', './js/overlay-extra.js', './js/overlay-squad.js', './js/sync.js',
  './js/firebase-config.js', './js/pwa.js',
  './manifest.json', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(FILES.map((f) => c.add(f).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* network first (always the newest code), cache as the offline fallback.
   Only this site's own files are handled, so Firebase and fonts are never touched. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
