/* Team sheet markup, safe area, palette. Loaded after overlay.js */
(function () {
  /* ---------- fit: always centred, width stretches on wide screens ---------- */
  var SAFE = Math.min(100, Math.max(50, Number(params.get('safe')) || 100)) / 100;
  function fit2() {
    var vw = innerWidth, vh = innerHeight;
    var s = Math.min(vw / 1920, vh * SAFE / 1080);
    var W = Math.max(1920, vw / s);
    stage.style.width = W + 'px';
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = '0px';
    stage.style.top = ((vh - 1080 * s) / 2) + 'px';
  }
  addEventListener('resize', fit2);
  fit2();

  /* ---------- Customize colours (controller) -> sheet palette ---------- */
  function hex2(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    var x = hex2(a), y = hex2(b);
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(x[i] * (1 - t) + y[i] * t).toString(16)).slice(-2); }).join('');
  }
  var VARS = ['--sA', '--sB', '--sC', '--sG', '--sY', '--sY2', '--sD1', '--sD2', '--sDiv'];
  function sheetColors() {
    var ov = read('crickbd_overlay') || {};
    var any = ['c1', 'c2', 'acc', 'acc2'].some(function (k) { return okHex(ov[k]); });
    if (!any) { VARS.forEach(function (n) { stage.style.removeProperty(n); }); return; }
    var cs = getComputedStyle(stage);
    var g = function (k) { return cs.getPropertyValue('--' + k).trim(); };
    var c1 = g('c1'), c2 = g('c2'), a2 = g('acc2');
    if (!okHex(c1) || !okHex(c2) || !okHex(a2)) return;
    var set = function (n, v) { stage.style.setProperty(n, v); };
    set('--sA', mix(c1, c2, .4)); set('--sB', c1); set('--sC', mix(c1, '#ffffff', .24));
    set('--sG', a2); set('--sY', a2); set('--sY2', mix(a2, '#000000', .2));
    set('--sD1', mix(c1, '#ffffff', .16)); set('--sD2', mix(c1, c2, .5)); set('--sDiv', mix(c1, c2, .25));
  }
  sheetColors();
  setInterval(sheetColors, 500);

  /* ---------- running team name ---------- */
  function marquee(name) {
    var t = String(name || '').trim().toUpperCase() || 'TEAM';
    var est = t.length * (0.4 * 260 + 14) + 2 * 90 + 46;
    var n = Math.min(14, Math.max(1, Math.ceil(1500 / (est * 0.4))));
    var item = '<span class="nm">' + esc(t) + '</span><b class="sp"></b>';
    var copy = new Array(n + 1).join(item);
    return '<div class="rbc"><div class="mqw" data-k="run"><div class="mq">' + copy + copy + '</div></div></div>';
  }

  /* ---------- decoration ---------- */
  function decorLeft() {
    return '<div class="decl">' +
      '<div class="dc tex3" data-k="tex3"><svg viewBox="0 0 1230 480" aria-hidden="true"><polygon points="150,0 1230,0 1080,480 0,480" stroke-width="3"/><polygon points="192,26 1198,26 1060,454 42,454" stroke-width="2"/></svg></div>' +
      '<div class="dc tex1" data-k="tex1"><i class="t1a"></i><i class="t1b"></i></div>' +
      '<div class="dc tex2" data-k="tex2"><i></i><i></i><i></i><i></i></div></div>';
  }
  function decorRight(full, name) {
    if (!full) return '<div class="decr"><div class="dc yel sm" data-k="yel"></div></div>';
    return '<div class="decr"><div class="dc yel" data-k="yel"></div>' +
      '<div class="dc band" data-k="band"><div class="bsh"></div><svg class="bedge" viewBox="0 0 623 1080" aria-hidden="true"><line x1="420" y1="0" x2="0" y2="1080"/></svg>' + marquee(name) + '</div>' +
      '<div class="dc ring" data-k="ring"></div></div>';
  }

  /* ---------- team shield ---------- */
  function bat(rot) {
    return '<g transform="rotate(' + rot + ' 200 135)"><rect x="188" y="60" width="24" height="134" rx="10" fill="url(#sgA)" stroke="#6b4c08" stroke-width="2"/><rect x="194" y="188" width="12" height="34" rx="5" fill="#7a4a1a"/></g>';
  }
  function shieldSvg(code, hasLogo) {
    var P = 'M200 6 L388 56 L388 262 C388 380 296 452 200 494 C104 452 12 380 12 262 L12 56 Z';
    return '<svg class="shs" viewBox="0 0 400 500" aria-hidden="true"><defs>' +
      '<linearGradient id="sgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--kb1,#fff3b8)"/><stop offset=".5" style="stop-color:var(--kb3,#e2b232)"/><stop offset="1" style="stop-color:var(--kb2,#8e6810)"/></linearGradient>' +
      '<linearGradient id="sgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--k1,var(--sD1))"/><stop offset="1" style="stop-color:var(--k2,var(--sD2))"/></linearGradient>' +
      '<path id="sgR" d="M58 428 Q200 480 342 428"/></defs>' +
      '<path d="' + P + '" fill="url(#sgA)" stroke="#5a3f06" stroke-width="3"/>' +
      '<path d="' + P + '" transform="translate(200 250) scale(.92) translate(-200 -250)" fill="url(#sgB)" stroke="#f7dd86" stroke-width="3"/>' +
      (hasLogo ? '' : bat(-32) + bat(32) + '<circle cx="200" cy="150" r="25" fill="#d3202f" stroke="#fff" stroke-width="2"/>') +
      '<path d="M36 398 Q200 436 364 398 L364 448 Q200 486 36 448 Z" fill="url(#sgA)" stroke="#5a3f06" stroke-width="3"/>' +
      '<text font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="40" letter-spacing="6" style="fill:var(--krb,#2a1a00)" text-anchor="middle"><textPath href="#sgR" startOffset="50%">' + esc(code) + '</textPath></text></svg>';
  }
  window.emblem = function (tm) {
    var words = String(tm.name || '').trim().toUpperCase().split(/\s+/).filter(Boolean);
    if (!words.length) words = ['TEAM'];
    while (words.length > 3) {
      var bi = 0, bl = 1e9;
      for (var i = 0; i < words.length - 1; i++) {
        var l = words[i].length + words[i + 1].length;
        if (l < bl) { bl = l; bi = i; }
      }
      words.splice(bi, 2, words[bi] + ' ' + words[bi + 1]);
    }
    var longest = 1;
    words.forEach(function (w) { longest = Math.max(longest, w.length); });
    var fs = Math.max(30, Math.min(92, Math.floor(520 / longest), Math.floor(205 / words.length)));
    if (tm.logo) fs = Math.min(fs, 44, Math.floor(120 / words.length));
    var lines = words.map(function (w, i) { return '<span style="--i:' + i + '">' + esc(w) + '</span>'; }).join('');
    return '<div class="shd" data-k="shield">' + shieldSvg(tm.short || '', !!tm.logo) +
      (tm.logo ? '<img class="shl" alt="" src="' + esc(tm.logo) + '">' : '') +
      '<div class="shn' + (tm.logo ? ' lg' : '') + '" style="font-size:' + fs + 'px">' + lines + '</div></div>';
  };

  /* ---------- table rows ---------- */
  window.rowsHtml = function (c) {
    var tpl = '1fr ' + (c.cols || []).map(function (w) { return w + 'px'; }).join(' ');
    var h = '';
    if (c.head) {
      h += '<div class="sh-row head" style="grid-template-columns:' + tpl + '">' +
        c.head.map(function (x, i) { return '<span class="' + (i ? 'c' : '') + '">' + esc(x) + '</span>'; }).join('') + '</div>';
    }
    var rows = c.rows.map(function (r, i) {
      return '<div class="sh-row' + (r.gold ? ' gold' : '') + (r.dim ? ' dim' : '') + '" style="--i:' + i + ';grid-template-columns:' + tpl + '"><span class="nmx" data-k="name">' + r.n + '</span>' +
        r.c.map(function (x) { return '<span class="c">' + x + '</span>'; }).join('') + '</div>';
    }).join('');
    return '<div class="sh-tbl" data-k="row">' + h + rows + '</div>';
  };

  window.sheet = function (c) {
    var plain = String(c.title).replace(/<[^>]*>/g, '');
    var tfs = plain.length > 20 ? 52 : plain.length > 15 ? 62 : 74;
    var parts = String(c.sub).split(' · ');
    var sub = '<span class="sb" data-k="tour">' + (parts[0] || '') + '</span>' +
      (parts[1] ? '<i class="dt">·</i><span class="sb" data-k="match">' + parts[1] + '</span>' : '') +
      (parts.length > 2 ? '<i class="dt">·</i><span class="sb" data-k="xi">' + parts.slice(2).join(' · ') + '</span>' : '');
    return decorLeft() + decorRight(true, c.team && c.team.name) +
      '<div class="sh-left"><div class="sh-title" data-k="title" style="--fs0:' + tfs + 'px">' + c.title + '</div><div class="sh-sub">' + sub + '</div>' +
      window.rowsHtml(c) + (c.foot ? '<div class="sh-foot" data-k="foot">' + c.foot + '</div>' : '') + '</div>' +
      '<div class="sh-right">' + window.emblem(c.team) + '</div>';
  };

  window.squadHtml = function (m, tsub) {
    var col = function (tm) {
      var pl = tm.players || [];
      return '<div><div class="sq-h" data-k="title">' + (tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : '') + '<span>' + nameHtml(tm.name) + '</span></div><div class="sh-tbl" data-k="row">' +
        (pl.length
          ? pl.map(function (p, i) { return '<div class="sh-row" style="--i:' + i + ';grid-template-columns:1fr 96px"><span class="nmx" data-k="name">' + nameHtml(p) + '</span><span class="c">#' + (i + 1) + '</span></div>'; }).join('')
          : '<div class="sh-row" style="grid-template-columns:1fr"><span class="nmx" data-k="name">No players added</span></div>') +
        '</div></div>';
    };
    return decorLeft() + decorRight(false) + '<div class="sq"><div class="sq-t" data-k="tour">Squads · ' + tsub + '</div><div class="sq-g">' + col(m.team1) + col(m.team2) + '</div></div>';
  };

  lastRaw = '';
})();
