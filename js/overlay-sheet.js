/* Team sheet look, safe area, customize colours. Loaded after overlay.js */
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

  /* ---------- Customize colours -> sheet colours ---------- */
  function hex2(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    var x = hex2(a), y = hex2(b);
    return '#' + [0, 1, 2].map(function (i) {
      return ('0' + Math.round(x[i] * (1 - t) + y[i] * t).toString(16)).slice(-2);
    }).join('');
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

  /* ---------- running team name in the diagonal band ---------- */
  function marquee(name) {
    var t = String(name || '').trim().toUpperCase() || 'TEAM';
    var est = t.length * (0.4 * 260 + 14) + 2 * 90 + 46;
    var n = Math.max(1, Math.ceil(1300 / est));
    var item = '<span class="nm">' + esc(t) + '</span><b class="sp"></b>';
    var copy = new Array(n + 1).join(item);
    var dur = Math.max(10, Math.round(n * est / 90));
    return '<div class="rbc"><div class="mqw"><div class="mq" style="--dur:' + dur + 's">' + copy + copy + '</div></div></div>';
  }
  function tune() {
    var q = document.querySelector('#sheet .mq');
    if (!q) return;
    var w = q.scrollWidth / 2;
    if (w > 200) q.style.setProperty('--dur', Math.max(10, Math.round(w / 90)) + 's');
  }
  var shIn = document.querySelector('#sheet .sh-in');
  if (window.MutationObserver && shIn) new MutationObserver(tune).observe(shIn, { childList: true });

  /* ---------- background decoration ---------- */
  function decor(full, name) {
    var left = '<svg class="decl" viewBox="0 0 1400 1080" width="1400" height="1080" aria-hidden="true"><defs>' +
      '<linearGradient id="dgL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<pattern id="dgP" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="6" height="18" fill="#fff" fill-opacity=".11"/></pattern></defs>' +
      '<g fill="none" stroke="rgba(255,255,255,.17)" stroke-width="3"><polygon points="250,60 1330,60 1180,540 100,540"/><polygon points="292,86 1298,86 1160,514 142,514" stroke-width="2"/></g>' +
      '<polygon points="0,560 100,515 100,1080 0,1080" fill="url(#dgP)"/>' +
      '<polygon points="0,880 560,690 560,1080 0,1080" fill="url(#dgP)" opacity=".7"/>' +
      '<g fill="url(#dgL)"><polygon points="4,340 118,340 104,356 4,356"/><polygon points="4,376 92,376 78,392 4,392"/><polygon points="4,412 64,412 50,428 4,428"/><polygon points="4,448 40,448 26,464 4,464" opacity=".7"/></g></svg>';
    var defs = '<defs><linearGradient id="dgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sD1)"/><stop offset="1" style="stop-color:var(--sD2)"/></linearGradient>' +
      '<linearGradient id="dgY" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--sY)"/><stop offset="1" style="stop-color:var(--sY2)"/></linearGradient></defs>';
    var right;
    if (full) {
      right = '<div class="decr"><svg viewBox="0 0 623 1080" width="623" height="1080" aria-hidden="true">' + defs +
        '<polygon points="623,172 623,1080 336,1080" fill="url(#dgY)"/>' +
        '<polygon points="420,0 623,0 623,172 336,1080 0,1080" fill="url(#dgB)"/>' +
        '<line x1="420" y1="0" x2="0" y2="1080" stroke="rgba(255,255,255,.42)" stroke-width="3"/>' +
        '<circle cx="563" cy="84" r="108" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="4"/></svg>' +
        marquee(name) + '</div>';
    } else {
      right = '<div class="decr"><svg viewBox="0 0 623 1080" width="623" height="1080" aria-hidden="true">' + defs +
        '<polygon points="463,820 623,740 623,1080 303,1080" fill="url(#dgY)" opacity=".9"/></svg></div>';
    }
    return left + right;
  }

  /* ---------- team shield (team name inside) ---------- */
  function bat(rot) {
    return '<g transform="rotate(' + rot + ' 200 135)"><rect x="188" y="60" width="24" height="134" rx="10" fill="url(#sgA)" stroke="#6b4c08" stroke-width="2"/><rect x="194" y="188" width="12" height="34" rx="5" fill="#7a4a1a"/></g>';
  }
  function shieldSvg(code, hasLogo) {
    var P = 'M200 6 L388 56 L388 262 C388 380 296 452 200 494 C104 452 12 380 12 262 L12 56 Z';
    return '<svg class="shs" viewBox="0 0 400 500" aria-hidden="true"><defs>' +
      '<linearGradient id="sgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#e2b232"/><stop offset="1" stop-color="#8e6810"/></linearGradient>' +
      '<linearGradient id="sgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sD1)"/><stop offset="1" style="stop-color:var(--sD2)"/></linearGradient>' +
      '<path id="sgR" d="M58 428 Q200 480 342 428"/></defs>' +
      '<path d="' + P + '" fill="url(#sgA)" stroke="#5a3f06" stroke-width="3"/>' +
      '<path d="' + P + '" transform="translate(200 250) scale(.92) translate(-200 -250)" fill="url(#sgB)" stroke="#f7dd86" stroke-width="3"/>' +
      (hasLogo ? '' : bat(-32) + bat(32) + '<circle cx="200" cy="150" r="25" fill="#d3202f" stroke="#fff" stroke-width="2"/>') +
      '<path d="M36 398 Q200 436 364 398 L364 448 Q200 486 36 448 Z" fill="url(#sgA)" stroke="#5a3f06" stroke-width="3"/>' +
      '<text font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="40" letter-spacing="6" fill="#2a1a00" text-anchor="middle"><textPath href="#sgR" startOffset="50%">' + esc(code) + '</textPath></text></svg>';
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
    return '<div class="shd">' + shieldSvg(tm.short || '', !!tm.logo) +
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
      return '<div class="sh-row' + (r.gold ? ' gold' : '') + (r.dim ? ' dim' : '') + '" style="--i:' + i + ';grid-template-columns:' + tpl + '"><span class="nmx">' + r.n + '</span>' +
        r.c.map(function (x) { return '<span class="c">' + x + '</span>'; }).join('') + '</div>';
    }).join('');
    return h + '<div class="sh-tbl">' + rows + '</div>';
  };

  window.sheet = function (c) {
    var plain = String(c.title).replace(/<[^>]*>/g, '');
    var tfs = plain.length > 20 ? 52 : plain.length > 15 ? 62 : 74;
    return decor(true, c.team && c.team.name) +
      '<div class="sh-left"><div class="sh-title" style="font-size:' + tfs + 'px">' + c.title + '</div><div class="sh-sub">' + c.sub + '</div>' +
      window.rowsHtml(c) + (c.foot ? '<div class="sh-foot">' + c.foot + '</div>' : '') + '</div>' +
      '<div class="sh-right">' + window.emblem(c.team) + '</div>';
  };

  window.squadHtml = function (m, tsub) {
    var col = function (tm) {
      var pl = tm.players || [];
      return '<div><div class="sq-h">' + (tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : '') + '<span>' + nameHtml(tm.name) + '</span></div><div class="sh-tbl">' +
        (pl.length
          ? pl.map(function (p, i) { return '<div class="sh-row" style="--i:' + i + ';grid-template-columns:1fr 96px"><span class="nmx">' + nameHtml(p) + '</span><span class="c">#' + (i + 1) + '</span></div>'; }).join('')
          : '<div class="sh-row" style="grid-template-columns:1fr"><span class="nmx">No players added</span></div>') +
        '</div></div>';
    };
    return decor(false, '') + '<div class="sq"><div class="sq-t">Squads · ' + tsub + '</div><div class="sq-g">' + col(m.team1) + col(m.team2) + '</div></div>';
  };

  lastRaw = '';   // redraw with the new look
})();
