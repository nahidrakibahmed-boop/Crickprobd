/* Team sheet look + safe area. Loaded after overlay.js */
(function () {
  /* ---------- safe area: &safe=85 keeps everything inside the top 85% of the widget ---------- */
  var SAFE = Math.min(100, Math.max(50, Number(params.get('safe')) || 100)) / 100;
  function fit2() {
    var s = Math.min(innerWidth / 1920, innerHeight * SAFE / 1080);
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = (innerWidth - 1920 * s) / 2 + 'px';
    stage.style.top = SAFE < 1 ? '0px' : (innerHeight - 1080 * s) / 2 + 'px';
  }
  addEventListener('resize', fit2);
  fit2();

  /* ---------- background decoration ---------- */
  function decor(full, tag) {
    var len = Math.max(1, String(tag).length);
    var fs = Math.min(300, Math.floor((1440 - 28 * len) / len));
    var s = '<svg class="deco" viewBox="0 0 1920 1080" aria-hidden="true"><defs>' +
      '<linearGradient id="dgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d38bb"/><stop offset="1" stop-color="#33207e"/></linearGradient>' +
      '<linearGradient id="dgY" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7cd3e"/><stop offset="1" stop-color="#d9a415"/></linearGradient></defs>' +
      '<g fill="none" stroke="rgba(255,255,255,.14)" stroke-width="3"><polygon points="250,60 1330,60 1180,540 100,540"/><polygon points="290,84 1300,84 1160,516 140,516" stroke-width="2"/></g>' +
      '<g fill="rgba(255,255,255,.22)"><polygon points="14,372 106,372 98,382 6,382"/><polygon points="14,398 80,398 72,408 6,408"/><polygon points="14,424 50,424 42,434 6,434"/></g>';
    if (full) {
      s += '<polygon points="1700,640 1920,640 1920,1080 1600,1080" fill="url(#dgY)"/>' +
        '<g class="band"><polygon points="1717,0 1920,0 1657,1080 1297,1080" fill="url(#dgB)"/>' +
        '<line x1="1717" y1="0" x2="1297" y2="1080" stroke="rgba(255,255,255,.38)" stroke-width="3"/>' +
        '<text transform="translate(1597 1050) rotate(-72)" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="' + fs + '" letter-spacing="14" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="4">' + esc(tag) + '</text>' +
        '<circle cx="1832" cy="96" r="112" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="4"/></g>';
    } else {
      s += '<polygon points="1760,820 1920,740 1920,1080 1600,1080" fill="url(#dgY)" opacity=".9"/>';
    }
    return s + '</svg>';
  }

  function pickTag(c) {
    var s = String(c.sub || '') + ' ' + String(c.title || '').replace(/<[^>]*>/g, '');
    if (/Batting/i.test(s)) return 'BATTING';
    if (/Bowling/i.test(s)) return 'BOWLING';
    if (/Summary/i.test(s)) return 'MATCH';
    if (/Top/i.test(s)) return 'TOP';
    return 'TOSS';
  }

  /* ---------- team shield (team name inside) ---------- */
  function bat(rot) {
    return '<g transform="rotate(' + rot + ' 200 135)"><rect x="188" y="60" width="24" height="134" rx="10" fill="url(#sgA)" stroke="#6b4c08" stroke-width="2"/><rect x="194" y="188" width="12" height="34" rx="5" fill="#7a4a1a"/></g>';
  }
  function shieldSvg(code, hasLogo) {
    var P = 'M200 6 L388 56 L388 262 C388 380 296 452 200 494 C104 452 12 380 12 262 L12 56 Z';
    return '<svg class="shs" viewBox="0 0 400 500" aria-hidden="true"><defs>' +
      '<linearGradient id="sgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#e2b232"/><stop offset="1" stop-color="#8e6810"/></linearGradient>' +
      '<linearGradient id="sgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3dcc"/><stop offset="1" stop-color="#26126a"/></linearGradient>' +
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
    return decor(true, pickTag(c)) +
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
