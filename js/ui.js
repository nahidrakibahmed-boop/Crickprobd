/* passcode lock first (loaded on every page that uses ui.js) */
if (!/overlay(\.html)?$/.test(location.pathname) && !window.__cbLock) { document.write('<script src="js/lock.js"><\/script>'); }

/* CrickBD shared UI: top bar, bottom bar, create menu, settings. Include at the end of <body>. */
(function () {
  if (window.CB) return;
  var d = document, b = d.body;
  b.classList.add('ui');
  d.documentElement.style.background = '#060d26';

  var $ = function (id) { return d.getElementById(id); };
  var rd = function (k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ovs = function (n) { return Math.floor(n / 6) + '.' + (n % 6); };
  var svg = function (p, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M5.5 6.5c4 2.5 4 8.5 0 11M18.5 6.5c-4 2.5-4 8.5 0 11"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    set: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2.3" fill="#0b1740"/><circle cx="15" cy="12" r="2.3" fill="#0b1740"/><circle cx="8" cy="18" r="2.3" fill="#0b1740"/>'
  };

  /* ---------- shared helpers for the pages ---------- */
  function lg(tm, cls) {
    var t = tm || {};
    var txt = esc(String(t.short || t.name || '?').slice(0, 3).toUpperCase());
    return '<i class="lg ' + (cls || '') + '">' + (t.logo ? '<img alt="" src="' + esc(t.logo) + '">' : txt) + '</i>';
  }
  function openMatch(id) {
    var all = rd('crickbd_matches', []);
    var cur = rd('crickbd_current_match', null);
    var m = cur && cur.id === id ? cur : all.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    try {
      localStorage.setItem('crickbd_current_match', JSON.stringify(m));
      var t = rd('crickbd_tournaments', []).filter(function (x) { return x.id === m.tournamentId; })[0];
      if (t) localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
      else localStorage.removeItem('crickbd_current_tournament');
    } catch (e) { alert('Could not open the match.'); return; }
    location.href = 'controller.html';
  }
  function tcard(t, ms) {
    var mm = ms.filter(function (x) { return x.tournamentId === t.id; });
    var live = mm.filter(function (x) { return x.live && !x.live.done; }).length;
    var done = mm.filter(function (x) { return x.live && x.live.done; }).length;
    var names = {};
    mm.forEach(function (x) { names[x.team1.name.toLowerCase()] = 1; names[x.team2.name.toLowerCase()] = 1; });
    (t.teamList || []).forEach(function (x) { names[x.name.toLowerCase()] = 1; });
    var st = live ? ['live', 'LIVE'] : (mm.length && done === mm.length ? ['res', 'COMPLETED'] : (mm.length ? ['up', 'ONGOING'] : ['up', 'UPCOMING']));
    return '<a class="tc" href="tournament-view.html?id=' + esc(t.id) + '"><div class="tct">' +
      lg({ logo: t.logo, short: String(t.name).slice(0, 2) }, 'big') +
      '<div class="tci"><b>' + esc(t.name) + '</b><span>📍 ' + esc(t.place || 'No location') + (t.sponsor ? ' · ' + esc(t.sponsor) : '') + '</span></div>' +
      '<em class="pill ' + st[0] + '">' + st[1] + '</em></div>' +
      '<div class="tcs"><div><b>' + mm.length + '</b><small>MATCHES</small></div><div><b>' + Object.keys(names).length + '</b><small>TEAMS</small></div><div><b>' + esc(t.format || '-') + '</b><small>FORMAT</small></div></div>' +
      '<div class="tcm">View full details ›</div></a>';
  }
  function getTheme() { return Number((rd('crickbd_overlay', {}) || {}).theme) || 1; }
  function setTheme(n) {
    var ov = rd('crickbd_overlay', {}) || {};
    ov.theme = n; ov.t = Date.now();
    try { localStorage.setItem('crickbd_overlay', JSON.stringify(ov)); } catch (e) {}
    d.dispatchEvent(new Event('cbtheme'));
  }
  window.CB = { $: $, rd: rd, esc: esc, ovs: ovs, lg: lg, openMatch: openMatch, tcard: tcard, getTheme: getTheme, setTheme: setTheme };

  /* ---------- chrome ---------- */
  var nav = b.dataset.nav || '';
  var tab = function (id, href, ic, label) {
    return '<a href="' + href + '" class="' + (nav === id ? 'on' : '') + '">' + svg(IC[ic], 24) + label + '</a>';
  };
  var html =
    '<header class="uhead">' +
      '<a class="ulogo uglass" href="index.html" aria-label="CrickBD home"><b>CRICK<i>BD</i></b><small>MADE BY RAKIB ALI</small></a>' +
      '<button class="uplus uglass" id="uPlus" aria-label="Create">' + svg(IC.plus, 30).replace('stroke-width="1.9"', 'stroke-width="2.2"') + '</button>' +
    '</header>' +
    '<nav class="unav uglass">' +
      tab('tournament', 'tournament.html', 'trophy', 'Tournament') +
      tab('match', 'matches.html', 'ball', 'Match') +
      tab('team', 'team.html', 'users', 'Team') +
      '<button id="uSetBtn" class="' + (nav === 'settings' ? 'on' : '') + '">' + svg(IC.set, 24) + 'Settings</button>' +
    '</nav>' +
    '<div class="uscrim" id="uScrim"></div>' +
    '<div class="ucenter" id="uCreate"><div class="uct">Create</div>' +
      '<button class="uopt" data-c="match">Create a Match<small id="uCmSub">Friendly or tournament match</small></button>' +
      '<button class="uopt" data-c="tour">Create Tournament</button>' +
      '<button class="uopt" data-c="team">Create Team</button>' +
      '<button class="uopt" data-c="no">Cancel</button></div>' +
    '<section class="ushe" id="uSet"><div class="ugrab"></div><h3>Settings</h3><p class="unote">Everything you need to run the overlay.</p>' +
      '<div class="ugrp"><small>Default overlay theme</small><div class="useg" id="sTheme" style="grid-template-columns:repeat(3,1fr)"><button data-t="1">PSL</button><button data-t="2">Champ.</button><button data-t="3">BBL</button><button data-t="4">Retro</button><button data-t="5">SA20</button><button data-t="6">Heroes</button></div></div>' +
      '<div class="ugrp"><small>Safe area for PRISM / phone</small><div class="useg" id="sSafe" style="grid-template-columns:repeat(4,1fr)"><button data-s="100">100%</button><button data-s="90">90%</button><button data-s="85">85%</button><button data-s="80">80%</button></div><p class="unote">If the top or bottom is cut off in PRISM, pick a smaller value and copy the link again.</p></div>' +
      '<div class="ugrp"><small>Overlay link (OBS / PRISM)</small><div class="ufld"><input type="text" id="sLink" readonly><button class="ub g" id="sCopy">Copy</button></div><p class="unote">Room code: <b id="sRoom">-</b> · Browser Source size 1920 × 1080. Keep the room code private.</p></div>' +
      '<div class="ugrp"><small>Install app</small><button class="ub g" id="sInst" style="width:100%">⬇ Install App</button><p class="unote" id="sInstHint" hidden></p></div>' +
      '<div class="ugrp"><small>Security</small><button class="ub d" id="sLock" style="width:100%">🔒 Lock app now</button><p class="unote">The passcode is asked again next time on this phone.</p></div>' +
      '<div class="ugrp"><small>Backup</small><div class="u2"><button class="ub d" id="sExp">Export backup</button><button class="ub d" id="sImp">Import backup</button></div><input type="file" id="sFile" accept="application/json,.json" hidden></div>' +
      '<div class="ugrp"><small>Maintenance</small><div class="u2"><button class="ub d" id="sUpd">Update app</button><button class="ub r" id="sClr">Delete all data</button></div><p class="unote">“Update app” clears the saved copy so you always get the newest version. Deleting data cannot be undone, so export a backup first.</p></div>' +
      '<div class="ugrp"><button class="ub d" id="sClose" style="width:100%">Close</button></div>' +
      '<p class="unote" style="text-align:center;margin-top:14px">CrickBD · Made by Rakib Ali</p></section>';
  var w = d.createElement('div');
  w.innerHTML = html;
  while (w.firstChild) b.appendChild(w.firstChild);

  var scrim = $('uScrim'), cr = $('uCreate'), se = $('uSet');
  function closeAll() { cr.classList.remove('on'); se.classList.remove('on'); scrim.classList.remove('on'); }
  scrim.addEventListener('click', closeAll);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  /* create menu */
  $('uPlus').addEventListener('click', function () {
    $('uCmSub').textContent = b.dataset.tid ? 'Add a match to this tournament' : 'Friendly or tournament match';
    se.classList.remove('on'); cr.classList.add('on'); scrim.classList.add('on');
  });
  cr.addEventListener('click', function (e) {
    var x = e.target.closest('[data-c]');
    if (!x) return;
    var c = x.dataset.c;
    if (c === 'no') { closeAll(); return; }
    if (c === 'tour') location.href = 'tournament-new.html';
    else if (c === 'team') location.href = 'team.html';
    else {
      var tid = b.dataset.tid;
      var t = tid ? rd('crickbd_tournaments', []).filter(function (q) { return q.id === tid; })[0] : null;
      try {
        if (t) localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
        else localStorage.removeItem('crickbd_current_tournament');
      } catch (er) {}
      location.href = 'match.html';
    }
  });

  /* settings */
  function room() {
    var r = localStorage.getItem('crickbd_room');
    if (!r) {
      var chars = 'abcdefghjkmnpqrstuvwxyz23456789', a = new Uint8Array(8);
      crypto.getRandomValues(a);
      r = '';
      for (var i = 0; i < 8; i++) r += chars[a[i] % chars.length];
      try { localStorage.setItem('crickbd_room', r); } catch (e) {}
    }
    return r;
  }
  function safeNow() {
    var v = Number(localStorage.getItem('crickbd_safe'));
    return v >= 50 && v <= 100 ? v : 85;
  }
  function linkFor() {
    var u = new URL('overlay.html', location.href).href + '?room=' + room();
    var s = safeNow();
    return s < 100 ? u + '&safe=' + s : u;
  }
  function markTheme() {
    var t = getTheme();
    Array.prototype.forEach.call(d.querySelectorAll('#sTheme button'), function (x) { x.classList.toggle('on', Number(x.dataset.t) === t); });
  }
  function markSafe() {
    var s = safeNow();
    Array.prototype.forEach.call(d.querySelectorAll('#sSafe button'), function (x) { x.classList.toggle('on', Number(x.dataset.s) === s); });
  }
  $('uSetBtn').addEventListener('click', function () {
    $('sRoom').textContent = room();
    $('sLink').value = linkFor();
    markTheme();
    markSafe();
    cr.classList.remove('on'); se.classList.add('on'); scrim.classList.add('on');
  });
  $('sClose').addEventListener('click', closeAll);
  $('sLock').addEventListener('click', function () { if (window.CBLock) window.CBLock.lock(); });
  Array.prototype.forEach.call(d.querySelectorAll('#sTheme button'), function (x) {
    x.addEventListener('click', function () { setTheme(Number(x.dataset.t)); markTheme(); });
  });
  Array.prototype.forEach.call(d.querySelectorAll('#sSafe button'), function (x) {
    x.addEventListener('click', function () {
      try { localStorage.setItem('crickbd_safe', x.dataset.s); } catch (e) {}
      $('sLink').value = linkFor();
      markSafe();
    });
  });
  $('sCopy').addEventListener('click', function () {
    var btn = this, url = $('sLink').value;
    function done() { btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = 'Copy'; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(function () { prompt('Copy this link:', url); });
    else prompt('Copy this link:', url);
  });

  /* install */
  var deferred = null;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) $('sInst').parentNode.hidden = true;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  $('sInst').addEventListener('click', function () {
    var h = $('sInstHint');
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; }); return; }
    h.hidden = false;
    h.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent)
      ? 'On iPhone: tap the Share button, then “Add to Home Screen”.'
      : 'Tap the browser menu (⋮) and choose “Install app” or “Add to Home screen”.';
  });
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });

  /* backup + maintenance */
  $('sExp').addEventListener('click', function () {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k.indexOf('crickbd_') === 0 && k !== 'crickbd_room') data[k] = localStorage.getItem(k);
    }
    var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    var a = d.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'crickbd-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    d.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  $('sImp').addEventListener('click', function () { $('sFile').click(); });
  $('sFile').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var data = JSON.parse(r.result);
        var keys = Object.keys(data).filter(function (k) { return k.indexOf('crickbd_') === 0 && k !== 'crickbd_room'; });
        if (!keys.length) throw new Error('empty');
        if (!confirm('Restore ' + keys.length + ' items? Current data will be replaced.')) return;
        keys.forEach(function (k) { localStorage.setItem(k, data[k]); });
        alert('Backup restored.');
        location.reload();
      } catch (err) { alert('This is not a valid CrickBD backup file.'); }
    };
    r.readAsText(f);
    this.value = '';
  });
  $('sUpd').addEventListener('click', function () {
    var jobs = [];
    if ('serviceWorker' in navigator) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (x) { return x.unregister(); })); }));
    if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
    Promise.all(jobs).then(function () { location.reload(); }).catch(function () { location.reload(); });
  });
  $('sClr').addEventListener('click', function () {
    if (!confirm('Delete ALL tournaments, teams, matches and settings from this phone?')) return;
    if (!confirm('Last check: this cannot be undone. Delete everything?')) return;
    Object.keys(localStorage).filter(function (k) { return k.indexOf('crickbd_') === 0 && k !== 'crickbd_room'; })
      .forEach(function (k) { localStorage.removeItem(k); });
    location.href = 'index.html';
  });
})();
