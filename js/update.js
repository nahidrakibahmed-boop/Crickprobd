/* Home page: shows an Update bar when the GitHub repo has a new commit */
(function () {
  'use strict';
  const API = 'https://api.github.com/repos/nahidrakibahmed-boop/Crickprobd/commits/main';
  const KEY = 'cb_version';   // not "crickbd_" so backups never include it
  let latest = '';

  function show() {
    if (document.getElementById('cbUpdate')) return;
    const b = document.createElement('button');
    b.id = 'cbUpdate'; b.type = 'button';
    b.textContent = '⬆ Update available. Tap to update';
    b.style.cssText = 'display:block;width:calc(100% - 32px);margin:12px 16px;padding:14px;border:0;border-radius:14px;background:#19e68c;color:#04130c;font:700 16px Rubik,sans-serif';
    b.onclick = async () => {
      b.disabled = true; b.textContent = 'Updating…';
      try {
        for (const name of await caches.keys()) {
          const c = await caches.open(name);
          for (const req of await c.keys()) {
            if (new URL(req.url).origin !== location.origin) continue;
            const res = await fetch(req.url, { cache: 'reload' });
            if (res.ok) await c.put(req, res);
          }
        }
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
        localStorage.setItem(KEY, latest);
        location.reload();
      } catch (e) {
        b.disabled = false; b.textContent = 'Update failed. Check internet and tap again';
      }
    };
    document.body.prepend(b);
  }

  function check() {
    fetch(API, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.sha) return;
        latest = d.sha;
        const mine = localStorage.getItem(KEY);
        if (!mine) localStorage.setItem(KEY, latest);
        else if (mine !== latest) show();
      })
      .catch(() => {});   // offline: nothing to show
  }

  check();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
})();
