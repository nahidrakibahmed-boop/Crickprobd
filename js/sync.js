/* CrickBD live sync (Firebase Realtime Database)
   - Scoring page: pushes data to the cloud
   - Overlay page: reads data from the cloud
   - Studio preview (overlay.html?local=1): shows the LIVE match from the cloud, design from this phone
   If Firebase is not configured, everything still works locally. */
(function () {
  'use strict';

  var KEYS = [
    'crickbd_current_match', 'crickbd_overlay', 'crickbd_current_tournament',
    'crickbd_matches', 'crickbd_tournaments', 'crickbd_studio', 'crickbd_photos', 'crickbd_stars', 'crickbd_shapes'
  ];
  var LIVE = ['crickbd_current_match', 'crickbd_overlay', 'crickbd_current_tournament', 'crickbd_matches', 'crickbd_tournaments'];
  var isOverlay = /overlay(\.html)?$/.test(location.pathname);
  var params = new URLSearchParams(location.search);
  var pvLocal = isOverlay && params.get('local') === '1';
  var ls = window.localStorage;
  var realGet = Storage.prototype.getItem;
  var realSet = Storage.prototype.setItem;

  /* ---------- room code ---------- */
  function clean(r) { return String(r || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20); }
  function makeCode() {
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
    var a = new Uint8Array(8);
    crypto.getRandomValues(a);
    for (var i = 0; i < 8; i++) out += chars[a[i] % chars.length];
    return out;
  }
  var room = clean(params.get('room')) || clean(realGet.call(ls, 'crickbd_room'));
  if (!room && !isOverlay) room = makeCode();
  if (room && !isOverlay) { try { realSet.call(ls, 'crickbd_room', room); } catch (e) {} }

  window.CRICKBD_SYNC = {
    room: room,
    overlayUrl: function () {
      return new URL('overlay.html', location.href).href + '?room=' + room;
    }
  };

  /* ---------- is Firebase configured? ---------- */
  var cfg = window.CRICKBD_FIREBASE;
  var ok = !!(window.firebase && cfg && cfg.apiKey && cfg.databaseURL &&
              cfg.apiKey.indexOf('PASTE') < 0 && cfg.databaseURL.indexOf('PASTE') < 0);

  /* ================= STUDIO PREVIEW: live match from the cloud, design from this phone ================= */
  if (pvLocal) {
    if (!ok || !room) return;
    firebase.initializeApp(cfg);
    var pdb = firebase.database();
    var pc = {};
    LIVE.forEach(function (k) {
      pdb.ref('rooms/' + room + '/' + k).on('value', function (s) {
        var v = s.val();
        if (v == null) delete pc[k]; else pc[k] = v;
      });
    });
    Storage.prototype.getItem = function (k) {
      if (this === ls && LIVE.indexOf(k) > -1 && Object.prototype.hasOwnProperty.call(pc, k)) return pc[k];
      return realGet.apply(this, arguments);
    };
    return;
  }

  /* ---------- status badge ---------- */
  var ready = false, connected = false, errText = '';
  var badge = null;
  var showBadge = !isOverlay || params.get('debug') === '1';

  function drawBadge() {
    if (!showBadge || !document.body) return;
    if (!badge) {
      badge = document.createElement('div');
      badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;padding:5px 12px;border-radius:99px;' +
        'font:600 12px Rubik,sans-serif;color:#fff;background:#111c;cursor:pointer';
      badge.addEventListener('click', function () {
        var r = prompt('Room code (use the same code on the scoring page and the overlay link):', room);
        if (r === null) return;
        r = clean(r);
        if (!r) return;
        try { realSet.call(ls, 'crickbd_room', r); } catch (e) {}
        location.reload();
      });
      document.body.appendChild(badge);
    }
    var color, text;
    if (!ok) { color = '#6b7280'; text = 'Local only (Firebase not set)'; }
    else if (errText) { color = '#ef4444'; text = errText; }
    else if (isOverlay) { color = connected ? '#10b981' : '#f59e0b'; text = (connected ? 'Live · room ' : 'Connecting · room ') + room; }
    else if (ready && connected) { color = '#10b981'; text = 'Live · room ' + room; }
    else { color = '#f59e0b'; text = 'Connecting…'; }
    badge.innerHTML = '<span style="color:' + color + '">●</span> ' + text;
  }
  drawBadge();

  if (!ok) { console.warn('CrickBD: Firebase not configured, running in local-only mode.'); return; }

  firebase.initializeApp(cfg);
  var db = firebase.database();
  db.ref('.info/connected').on('value', function (s) { connected = !!s.val(); drawBadge(); });

  /* ================= OVERLAY: read from cloud ================= */
  if (isOverlay) {
    if (!room) { errText = 'No room code in link'; drawBadge(); return; }
    var cache = {};
    KEYS.forEach(function (k) {
      db.ref('rooms/' + room + '/' + k).on('value', function (s) {
        var v = s.val();
        if (v == null) delete cache[k]; else cache[k] = v;
      }, function (e) { errText = 'Read error'; console.error(e); drawBadge(); });
    });
    Storage.prototype.getItem = function (k) {
      if (this === ls && KEYS.indexOf(k) > -1) {
        return Object.prototype.hasOwnProperty.call(cache, k) ? cache[k] : null;
      }
      return realGet.apply(this, arguments);
    };
    return;
  }

  /* ================= SCORING PAGES: push to cloud ================= */
  var base = db.ref('rooms/' + room);
  var timers = {};

  function payload(k) {
    var v = realGet.call(ls, k);
    if (v == null) return null;
    if (k === 'crickbd_current_match') {
      try { var o = JSON.parse(v); if (o && o.live) o.live.history = []; v = JSON.stringify(o); } catch (e) {}
    }
    if (k === 'crickbd_matches') {
      try { var a = JSON.parse(v); a.forEach(function (x) { x.team1.logo = ''; x.team2.logo = ''; }); v = JSON.stringify(a); } catch (e) {}
    }
    return v;
  }
  function push(k) {
    if (!ready) return;
    var v = payload(k);
    if (v == null) return;
    base.child(k).set(v).then(function () {
      if (errText) { errText = ''; drawBadge(); }
    }).catch(function (e) {
      errText = 'Sync error'; console.error(e); drawBadge();
    });
  }
  function schedule(k) {
    clearTimeout(timers[k]);
    timers[k] = setTimeout(function () { push(k); }, k === 'crickbd_studio' ? 500 : 120);
  }

  Storage.prototype.setItem = function (k) {
    realSet.apply(this, arguments);
    if (this === ls && KEYS.indexOf(k) > -1) schedule(k);
  };

  firebase.auth().signInAnonymously().then(function (cred) {
    /* the first phone to use a room becomes its owner (see database rules) */
    base.child('owner').set(cred.user.uid).catch(function () {
      errText = 'This room belongs to another phone'; drawBadge();
    });
    ready = true;
    drawBadge();
    KEYS.forEach(push);
  }).catch(function (e) {
    errText = 'Sign-in failed'; console.error(e); drawBadge();
  });
})();
