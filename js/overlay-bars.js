/* Score bars for all 6 themes. One skeleton, updated in place (no flicker). Loaded after overlay.js */
(function () {
  var root = document.createElement('div');
  root.id = 'cb';
  root.className = 'off';
  stage.appendChild(root);

  var built = false, shown = false, cache = {}, slotKey = '', slots = [null, null];

  function S(k, c) { return '<i class="cbs' + (c ? ' ' + c : '') + '" data-e="' + k + '"></i>'; }
  function T(k, c) { return '<span class="cbt' + (c ? ' ' + c : '') + '" data-e="' + k + '"></span>'; }
  function skeleton() {
    return '<div class="cbin" data-e="main">' +
      '<div class="btop">' +
        '<div class="g g-tour">' + S('tour') + T('tourT') + '</div>' +
        '<div class="g g-inn">' + S('inn') + T('innT') + '</div>' +
        '<div class="g g-info">' + S('info') + T('infoT') + '</div>' +
      '</div>' +
      '<div class="bmain">' +
        '<div class="g g-bat">' + S('bat') + S('batX', 'cbx') + T('batL', 'lab') + T('batT') + '</div>' +
        '<div class="g g-run">' + S('run') + T('runT') + T('pp', 'ppb') + T('runS') + T('runO') + '</div>' +
        '<div class="g g-ovr">' + S('ovr') + T('ovrL', 'lab') + T('ovrT') + '</div>' +
        '<div class="g g-crr">' + S('crr') + T('crrL', 'lab') + T('crrT') + '</div>' +
        '<div class="bbat">' +
          '<div class="g g-b1">' + S('b1') + T('b1n', 'nm') + T('b1r') + T('b1b') + '</div>' +
          '<div class="g g-b2">' + S('b2') + T('b2n', 'nm') + T('b2r') + T('b2b') + '</div>' +
        '</div>' +
        '<div class="g g-bw">' + S('bw') + '<div class="rw">' + T('bwn', 'nm2') + T('bwf') + '</div><div class="cbt dots" data-e="bwb"></div></div>' +
        '<div class="g g-bwt">' + S('bwt') + S('bwtX', 'cbx') + T('bwtL', 'lab') + T('bwtT') + '</div>' +
      '</div></div>';
  }

  function set(k, v) {
    if (cache[k] === v) return;
    var first = cache[k] === undefined;
    cache[k] = v;
    var el = root.querySelector('[data-e="' + k + '"]');
    if (!el) return;
    el.innerHTML = v;
    if (!first) { el.classList.remove('chg'); void el.offsetWidth; el.classList.add('chg'); }
  }

  /* long names: shrink the letters until the whole name fits (never cut with "...") */
  function fitNames() {
    var els = root.querySelectorAll('[data-e="b1n"],[data-e="b2n"],[data-e="bwn"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.style.fontSize = '';
      var w = el.clientWidth, sw = el.scrollWidth;
      if (w > 0 && sw > w + 1) {
        var fs = parseFloat(getComputedStyle(el).fontSize) || 28;
        var nf = Math.max(fs * 0.5, Math.floor(fs * (w / sw) * 10) / 10);
        el.style.fontSize = nf + 'px';
      }
    }
  }
  addEventListener('resize', fitNames);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);

  /* batter names keep their place, only the highlight moves when strike changes */
  function stable(L, mid) {
    var key = mid + ':' + L.inn;
    if (key !== slotKey) { slotKey = key; slots = [null, null]; }
    var pres = [L.striker, L.non].filter(Boolean);
    if (pres.length === 2 && pres[0].name === pres[1].name) return [L.striker, L.non];
    var names = pres.map(function (p) { return p.name; });
    for (var i = 0; i < 2; i++) { if (slots[i] && names.indexOf(slots[i]) < 0) slots[i] = null; }
    pres.forEach(function (p) {
      if (slots.indexOf(p.name) < 0) { var k = slots.indexOf(null); if (k > -1) slots[k] = p.name; }
    });
    return slots.map(function (n) { return pres.filter(function (p) { return p.name === n; })[0] || null; });
  }

  function dot(x, sq) {
    x = String(x);
    var c = '', t = x;
    if (/^Wd/i.test(x)) { c = 'x'; t = 'wd'; }
    else if (/^Nb/i.test(x)) { c = 'x'; t = 'nb'; }
    else if (/W/.test(x)) { c = 'w'; t = 'W'; }
    else if (x === '4') c = 'f';
    else if (x === '6') c = 's';
    else if (/^(B|Lb)/.test(x)) { c = 'x'; t = x.toLowerCase(); }
    else if (sq && x === '0') { c = 'z'; t = ''; }
    return '<i class="d ' + c + '">' + esc(t) + '</i>';
  }
  function dots(over, sq) {
    var a = (over || []).slice(-8).map(function (x) { return dot(x, sq); });
    while (a.length < 6) a.push('<i class="d e"></i>');
    return a.join('');
  }
  var logo = function (tm) { return tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : esc(tm.short); };

  function infoText(m, L, ov, bat) {
    var c = window.cbInfo && window.cbInfo(m, L, ov);
    if (c) return c;
    var s;
    if (L.done) s = m.result || '';
    else if (L.inn === 2) {
      var left = m.overs * 6 - L.balls, need = Math.max(L.target - L.runs, 0);
      s = bat.short + ' need ' + need + ' from ' + left + ' balls · RRR ' + (left > 0 ? rate(need, left) : '0.00');
    } else s = team(m, m.toss.winner).short + ' won the toss · elected to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl');
    if (ov.speed && ov.speedVal) s += ' · ' + ov.speedVal + ' km/h';
    return s;
  }
  /* theme 5: the white strip under the score box (like "FINAL, CAPE TOWN") */
  function info5(m, L, ov, bat) {
    var c = window.cbInfo && window.cbInfo(m, L, ov);
    if (c) return c;
    var s;
    if (L.done) s = m.result || '';
    else if (L.inn === 2) s = bat.short + ' need ' + Math.max(L.target - L.runs, 0) + ' from ' + (m.overs * 6 - L.balls) + ' balls';
    else s = (m.type || ('Match ' + m.no)) + (m.venue ? ', ' + m.venue : '');
    if (ov.speed && ov.speedVal) s += ' · ' + ov.speedVal + ' km/h';
    return s;
  }

  window.CBBars = {
    draw: function (c) {
      var m = c.m, L = m.live, ov = c.ov, t = c.t, th = c.th, opt = (c.td && c.td.opt) || {};
      var t3 = th === 3, t5 = th === 5, t6 = th === 6;
      if (!built) { root.innerHTML = skeleton(); built = true; }
      root.className = 'th' + th + (ov.hideInfo ? ' noinfo' : '') + (shown ? '' : ' off');

      var bat = team(m, L.bat), bowl = team(m, L.bowl);
      var b = L.bowler ? L.bowlers[L.bowler] : null;
      var sl = stable(L, m.id), st = L.striker;

      set('tourT', esc(t && t.name ? t.name : 'CRICKBD'));
      set('innT', L.inn === 2 ? '2ND INNINGS · TARGET ' + L.target : '1ST INNINGS');
      set('infoT', esc(t5 ? info5(m, L, ov, bat) : infoText(m, L, ov, bat)));

      set('batL', 'BATTING');
      set('batT', (t3 || t5) ? logo(bat) : esc(bat.short));
      set('runT', L.runs + '<i>-</i>' + L.wkts);
      var pp = m.overs >= 40 ? 10 : Math.max(1, Math.round(m.overs * 0.3));
      set('pp', (L.balls < pp * 6 && !L.done) ? 'P' : '');
      set('runS', t5 ? esc(bat.short)
        : t6 ? esc('TOSS : ' + team(m, m.toss.winner).short + (ov.speed && ov.speedVal ? ' · ' + ov.speedVal + ' KM/H' : '')) : '');
      set('runO', t5 ? ovs(L.balls) : '');
      set('ovrL', 'OVERS');
      set('ovrT', ovs(L.balls) + '<small>' + (t6 ? '(' + m.overs + ')' : '/' + m.overs) + '</small>');

      var useT = L.inn === 2 && L.target && opt.crrAuto !== false && c.ph === 1;
      set('crrL', useT ? 'TARGET' : 'CRR');
      set('crrT', useT ? String(L.target) : rate(L.runs, L.balls));

      [0, 1].forEach(function (i) {
        var p = sl[i], q = i + 1;
        set('b' + q + 'n', p ? esc(p.name) : '-');
        set('b' + q + 'r', p ? String(p.r) : '');
        set('b' + q + 'b', p ? (t5 ? String(p.b) : '(' + p.b + ')') : '');
        var g = root.querySelector('.g-b' + q);
        if (g) g.classList.toggle('st', !!(p && p === st));
      });

      set('bwn', b ? esc(b.name) : '-');
      set('bwf', b ? (t5 ? b.w + '-' + b.r + '<small>' + ovs(b.b) + '</small>' : b.w + '-' + b.r + ' <small>(' + ovs(b.b) + ')</small>') : '');
      set('bwb', dots(L.over, t5));

      set('bwtL', 'BOWLING');
      set('bwtT', (t3 || t5) ? logo(bowl) : esc(bowl.short));

      if (!shown) { shown = true; setTimeout(function () { root.classList.remove('off'); }, 60); }

      fitNames();
      requestAnimationFrame(fitNames);
    }
  };

  if (window.tick) tick(true);
})();
