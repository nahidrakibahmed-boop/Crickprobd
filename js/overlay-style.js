/* Overlay style engine: custom colours, shapes, positions. Loaded last. */
(function () {
  var DEMO = params.get('demo') === '1';
  var lsGet = window.__lsGet || Storage.prototype.getItem;

  /* ---------- demo match for the Studio preview (never touches your real data) ---------- */
  if (DEMO) {
    var n1 = ['Rakib', 'Tamim', 'Sakib', 'Musfic', 'Tawhid', 'Hridoy', 'Taskin', 'Soriful', 'Nayeem', 'Tanjied', 'Tanber'];
    var n2 = ['Iqbal', 'Nafis', 'Sumon', 'Pailot', 'Efteyar', 'Khan', 'Hasan', 'Abul', 'Malek', 'Nikhil', 'Roy'];
    var DM = {
      id: 'demo', tournamentId: 'demo', no: 1, type: 'Group A', overs: 20, players: 11, venue: 'Tetli', date: '',
      team1: { name: 'Tetli Warriors', short: 'TET', players: n1 },
      team2: { name: 'Boldi Warriors', short: 'BOL', players: n2 },
      toss: { winner: 1, choice: 'bat' }, battingFirst: 1,
      score: { 1: { runs: 168, wickets: 6, balls: 120 }, 2: { runs: 0, wickets: 0, balls: 0 } },
      live: {
        inn: 2, bat: 2, bowl: 1, runs: 96, wkts: 3, balls: 62, extras: 5, target: 169,
        striker: { name: 'Nafis', r: 34, b: 21, f: 3, s: 2 }, non: { name: 'Sumon', r: 12, b: 9, f: 1, s: 0 },
        bowler: 'Taskin',
        bowlers: { Taskin: { name: 'Taskin', b: 14, r: 22, w: 1 }, Sakib: { name: 'Sakib', b: 24, r: 31, w: 2 } },
        over: ['1', '4', 'Wd', '6', 'W', '0'],
        out: [
          { inn: 2, name: 'Iqbal', r: 18, b: 15, f: 1, s: 1, how: 'caught', fielder: 'Rakib', by: 'Taskin' },
          { inn: 2, name: 'Pailot', r: 9, b: 8, f: 1, s: 0, how: 'bowled', fielder: '', by: 'Sakib' },
          { inn: 2, name: 'Efteyar', r: 14, b: 12, f: 2, s: 0, how: 'lbw', fielder: '', by: 'Sakib' }
        ],
        ovr: {}, pr: 0, pb: 0, wag: [], history: [], done: false
      }
    };
    var DT = { id: 'demo', name: 'Tetli Premier League', place: 'Tetli', sponsor: '' };
    Storage.prototype.getItem = function (k) {
      if (this !== localStorage) return lsGet.apply(this, arguments);
      if (k === 'crickbd_current_match') return JSON.stringify(DM);
      if (k === 'crickbd_current_tournament') return JSON.stringify(DT);
      if (k === 'crickbd_overlay') {
        var o = {};
        try { o = JSON.parse(lsGet.call(localStorage, k)) || {}; } catch (e) {}
        o.screen = lsGet.call(localStorage, 'crickbd_prevscr') || 'none';
        o.hide = false;
        return JSON.stringify(o);
      }
      return lsGet.apply(this, arguments);
    };
    lastRaw = '';
  }

  var cb = document.getElementById('cb');
  var shEl = document.getElementById('sheet');
  var strip = document.getElementById('strip');
  var ST = {}, TH = '1', phase = 'crr', phaseTimer = null, curSecs = 0, lastSig = '';

  var ANIM = { none: 'none', fade: 'kfFade', left: 'shl', right: 'kfRight', down: 'kfDown', up: 'kfUp', zoom: 'kfZoom' };
  var KV = ['kx', 'ky', 'kr', 'ksw', 'ksh', 'ko', 'k1', 'k2', 'k3', 'kg', 'kfg', 'kts', 'kfw', 'kfs', 'ktr', 'kan', 'kdir', 'ksk', 'krad', 'kb1', 'kb2', 'kb3', 'krb', 'kw', 'kh'];

  function mixc(a, b, t) {
    var h = function (x) { var n = parseInt(x.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    var p = h(a), q = h(b);
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(p[i] * (1 - t) + q[i] * t).toString(16)).slice(-2); }).join('');
  }
  function readStyle() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem('crickbd_style')); } catch (e) {}
    return o && typeof o === 'object' ? o : {};
  }
  function curTheme() { var m = /\bt([1-4])\b/.exec(stage.className); return m ? m[1] : '1'; }
  function cfg() { var t = ST[TH] || {}; return { card: t.card || {}, b: t.b || {}, s: t.s || {} }; }

  /* ---------- graphics card: values go to CSS variables of every [data-k] part ---------- */
  function paint(n, k, o) {
    var s = n.style, set = function (a, v) { s.setProperty('--' + a, v); };
    o = o || {};
    KV.forEach(function (a) { s.setProperty('--' + a, 'initial'); });
    set('kx', (o.x || 0) + 'px'); set('ky', (o.y || 0) + 'px'); set('kr', (o.r || 0) + 'deg');
    var sw = (o.sw == null ? 100 : o.sw) / 100, sh = (o.sh == null ? 100 : o.sh) / 100;
    if (k === 'row') {
      set('ksw', 1); set('ksh', 1);
      if (o.sw != null) set('kw', sw);
      if (o.sh != null) set('kh', sh);
    } else { set('ksw', sw); set('ksh', sh); }
    if (o.o != null && o.o !== 100) set('ko', o.o / 100);
    if (o.ts != null && o.ts !== 100) set('kts', o.ts / 100);
    if (o.c1) set('k1', o.c1);
    if (o.c2) set('k2', o.c2);
    if (okHex(o.c1) && okHex(o.c2)) set('k3', mixc(o.c1, o.c2, 0.5));
    if (o.ang != null) set('kg', o.ang + 'deg');
    if (o.fg) set('kfg', o.fg);
    if (o.bold === 1) set('kfw', '700'); else if (o.bold === 0) set('kfw', '400');
    if (o.ital === 1) set('kfs', 'italic'); else if (o.ital === 0) set('kfs', 'normal');
    if (o.tr) set('ktr', o.tr + 'ms');
    if (o.an && ANIM[o.an]) set('kan', ANIM[o.an]);
    if (o.dir === 'rev') set('kdir', 'reverse');
    if (o.sk) set('ksk', o.sk);
    if (o.rad != null) set('krad', o.rad + 'px');
    if (o.b1) set('kb1', o.b1);
    if (o.b2) set('kb2', o.b2);
    if (okHex(o.b1) && okHex(o.b2)) set('kb3', mixc(o.b1, o.b2, 0.5));
    if (o.rb) set('krb', o.rb);
    n.hidden = !!o.hide;
  }
  function runDuration() {
    var q = document.querySelector('#sheet .mq'), w = document.querySelector('#sheet .mqw');
    if (!q || !w) return;
    var spd = Number((cfg().s.run || {}).spd) || 90;
    var half = q.scrollWidth / 2;
    if (half > 200) w.style.setProperty('--krd', Math.max(4, half / spd).toFixed(1) + 's');
  }
  function applySheet() {
    var S = cfg().s;
    [].forEach.call(document.querySelectorAll('#sheet [data-k]'), function (n) { paint(n, n.dataset.k, S[n.dataset.k]); });
    paint(shEl, 'bg', S.bg);
    shEl.hidden = false;
    runDuration();
  }

  /* ---------- score card ---------- */
  var MAP = {
    '1': { team: '.a-team:not(.bw)', score: '.a-score', ovr: '.a-ovr .stt:nth-child(1)', crr: '.a-ovr .stt:nth-child(2)', bat: '.a-bat', bowl: '.a-bowl', bwt: '.a-team.bw', info: '.a-info' },
    '3': { team: '.b3 > .b3-team:first-child', score: '.b3-score', ovr: '.b3-ovr', crr: '', bat: '.b3-bats', bowl: '.b3-bowl', bwt: '.b3 > .b3-team:last-child', info: '.b3-proj' },
    '4': { team: '.c4 > .c-team:first-child', score: '.c-score .cs', ovr: '.c-ovr', crr: '.c-tgt', bat: '.c-bat', bowl: '.c-bowl', bwt: '.c4 > .c-team.b', info: '.c-score small' }
  };
  MAP['2'] = MAP['1'];

  function clean(el) {
    var s = el.style;
    s.translate = s.transition = s.color = s.fontWeight = s.fontStyle = s.background = s.isolation = s.visibility = '';
    var l = el.querySelector(':scope > .bgl');
    if (l) l.remove();
    [].forEach.call(el.querySelectorAll('*'), function (n) {
      n.style.fontSize = n.style.color = n.style.fontWeight = n.style.fontStyle = n.style.transition = '';
    });
  }
  function decorate(el, o, T) {
    clean(el);
    if (!o) return;
    var s = el.style;
    if (o.x || o.y) s.translate = (o.x || 0) + 'px ' + (o.y || 0) + 'px';
    if (T) s.transition = 'translate ' + T + 'ms ease,color ' + T + 'ms ease,background-color ' + T + 'ms ease';
    if (o.hide) s.visibility = 'hidden';
    var kids = [el].concat([].slice.call(el.querySelectorAll('*'))).filter(function (n) { return !n.closest('.dots') && !n.classList.contains('bgl'); });
    if (o.ts != null && o.ts !== 100) {
      var sizes = kids.map(function (n) { return parseFloat(getComputedStyle(n).fontSize); });
      kids.forEach(function (n, i) { n.style.fontSize = (sizes[i] * o.ts / 100) + 'px'; });
    }
    kids.forEach(function (n) {
      if (o.fg) n.style.color = o.fg;
      if (o.bold === 1) n.style.fontWeight = '700'; else if (o.bold === 0) n.style.fontWeight = '400';
      if (o.ital === 1) n.style.fontStyle = 'italic'; else if (o.ital === 0) n.style.fontStyle = 'normal';
      if (T && n !== el) n.style.transition = 'color ' + T + 'ms ease,font-size ' + T + 'ms ease';
    });
    var shape = o.c1 || o.c2 || (o.sw != null && o.sw !== 100) || (o.sh != null && o.sh !== 100) || o.rad != null;
    if (shape) {
      var cs = getComputedStyle(el);
      var layer = document.createElement('i');
      layer.className = 'bgl';
      if (o.c1 || o.c2) {
        layer.style.background = 'linear-gradient(' + (o.ang == null ? 90 : o.ang) + 'deg,' + (o.c1 || o.c2) + ',' + (o.c2 || o.c1) + ')';
      } else {
        layer.style.backgroundColor = cs.backgroundColor;
        layer.style.backgroundImage = cs.backgroundImage;
        layer.style.backgroundSize = cs.backgroundSize;
        layer.style.backgroundRepeat = cs.backgroundRepeat;
      }
      layer.style.scale = ((o.sw == null ? 100 : o.sw) / 100) + ' ' + ((o.sh == null ? 100 : o.sh) / 100);
      if (o.rad != null) layer.style.borderRadius = o.rad + 'px';
      if (cs.position === 'static') s.position = 'relative';
      s.isolation = 'isolate';
      s.background = 'none';
      el.insertBefore(layer, el.firstChild);
    }
  }
  function cbTheme() { var m = /th([1-4])/.exec(cb.className); return m ? m[1] : TH; }
  function applyBlocks() {
    var th = cbTheme(), B = cfg().b, T = Number(cfg().card.trans) || 0, map = MAP[th] || MAP['1'];
    Object.keys(map).forEach(function (k) {
      if (!map[k]) return;
      var el = cb.querySelector(map[k]);
      if (el) decorate(el, B[k], T);
    });
    swapCrr();
  }
  function applyCard() {
    var c = cfg().card, sc = (c.sc == null ? 100 : c.sc) / 100;
    cb.style.scale = sc === 1 ? '' : String(sc);
    cb.style.translate = (c.x || c.y) ? (c.x || 0) + 'px ' + (c.y || 0) + 'px' : '';
    cb.style.transformOrigin = '50% 100%';
    var side = c.side == null ? 24 : c.side;
    cb.style.left = side + 'px';
    cb.style.right = side + 'px';
    var extra = (sc - 1) * cb.offsetHeight;
    var up = -extra + (c.y || 0);
    strip.style.translate = up ? '0px ' + up + 'px' : '';
  }

  /* ---------- CRR <-> Target every N seconds in the 2nd innings ---------- */
  function swapCrr() {
    var c = cfg().card;
    if (c.crrAuto === false) return;
    var m = read('crickbd_current_match');
    if (!m || !m.live) return;
    var L = m.live, th = cbTheme();
    if (L.inn !== 2 || !L.target || th === '3') return;
    var sel = (MAP[th] || {}).crr;
    var node = sel ? cb.querySelector(sel) : null;
    if (!node) return;
    var small = node.querySelector('small'), big = node.querySelector('b');
    if (!small || !big) return;
    if (phase === 'tgt') { small.textContent = 'TARGET'; big.textContent = L.target; }
    else { small.textContent = 'CRR'; big.textContent = rate(L.runs, L.balls); }
  }
  function restartTimer() {
    var secs = Math.max(3, Number(cfg().card.crrSecs) || 10);
    if (secs === curSecs && phaseTimer) return;
    curSecs = secs;
    clearInterval(phaseTimer);
    phaseTimer = setInterval(function () { phase = phase === 'crr' ? 'tgt' : 'crr'; swapCrr(); }, secs * 1000);
  }

  function applyAll() {
    ST = readStyle();
    TH = curTheme();
    applySheet();
    applyCard();
    applyBlocks();
    restartTimer();
  }

  new MutationObserver(function () { applyCard(); applyBlocks(); }).observe(cb, { childList: true });
  var shIn = shEl.querySelector('.sh-in');
  new MutationObserver(function () { applySheet(); }).observe(shIn, { childList: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { runDuration(); });

  setInterval(function () {
    var sig = String(localStorage.getItem('crickbd_style')) + '|' + curTheme();
    if (sig !== lastSig) { lastSig = sig; applyAll(); }
  }, 250);
  applyAll();
})();
