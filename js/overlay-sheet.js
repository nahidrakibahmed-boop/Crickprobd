/* Team sheet (graphics card). Every part has a data-e key so the Studio can edit it. Loaded after overlay.js */
(function () {
  function cur() { return window.CBCUR || { el: {}, ex: [], opt: {} }; }

  function exHtml(z) {
    return (cur().ex || []).filter(function (e) { return (e.z || 'f') === z; }).map(function (e) {
      var inner = '';
      if (e.t === 'img' && e.src) {
        inner = '<img alt="" src="' + esc(e.src) + '" style="object-position:' + (e.ix == null ? 50 : e.ix) + '% ' + (e.iy == null ? 50 : e.iy) + '%;transform:scale(' + ((e.iz || 100) / 100) + ')">';
      }
      return '<div class="xs xs-' + e.t + '" data-e="ex_' + esc(e.id) + '">' + inner + '</div>';
    }).join('');
  }

  /* ---------- running team name ---------- */
  function marquee(name) {
    var o = (cur().el || {}).srun || {};
    var t = String(o.rtxt || name || '').trim().toUpperCase() || 'TEAM';
    var est = t.length * (0.4 * 260 + 14) + 2 * 90 + 46;
    var n = Math.max(1, Math.ceil(1300 / est));
    var item = '<span class="nm">' + esc(t) + '</span><b class="sp"></b>';
    var copy = new Array(n + 1).join(item);
    var sp = Math.max(20, Math.min(400, o.rsp || 90));
    var dur = Math.max(6, Math.round(n * est / sp));
    return '<div class="rbc"><div class="srw" data-e="srun"><div class="mqw"><div class="mq" style="--dur:' + dur + 's;animation-direction:' + (o.rdir === 'r' ? 'reverse' : 'normal') + '">' + copy + copy + '</div></div></div></div>';
  }

  /* ---------- background decoration ---------- */
  function decor(full, name) {
    var left =
      '<svg class="xs2" data-e="sline" style="left:0;top:0" width="1400" height="560" viewBox="0 0 1400 560" aria-hidden="true">' +
      '<g fill="none" stroke="var(--xc,rgba(255,255,255,.17))" stroke-width="3"><polygon points="250,60 1330,60 1180,540 100,540"/><polygon points="292,86 1298,86 1160,514 142,514" stroke-width="2"/></g></svg>' +
      '<i class="shp sstripe" data-e="sstripe"></i>' +
      '<svg class="xs2" data-e="sbars" style="left:0;top:340px" width="130" height="140" viewBox="0 0 130 140" aria-hidden="true"><defs><linearGradient id="dgL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--xc,#fff)" stop-opacity=".6"/><stop offset="1" stop-color="var(--xc,#fff)" stop-opacity="0"/></linearGradient></defs>' +
      '<g fill="url(#dgL)"><polygon points="4,0 118,0 104,16 4,16"/><polygon points="4,36 92,36 78,52 4,52"/><polygon points="4,72 64,72 50,88 4,88"/><polygon points="4,108 40,108 26,124 4,124" opacity=".7"/></g></svg>';
    var right = '<i class="shp sy" data-e="sy"></i>';
    if (full) {
      right += '<i class="shp sband" data-e="sband"><svg class="bl" viewBox="0 0 623 1080" width="623" height="1080"><line x1="420" y1="0" x2="0" y2="1080" stroke="rgba(255,255,255,.42)" stroke-width="6"/></svg></i>' +
        marquee(name) +
        '<svg class="xs2" data-e="sring" style="right:0;top:0" width="623" height="260" viewBox="0 0 623 260" aria-hidden="true"><circle cx="563" cy="84" r="108" fill="none" stroke="var(--xc,rgba(255,255,255,.3))" stroke-width="4"/></svg>';
    }
    return left + right;
  }

  /* ---------- team shield ---------- */
  function bat(rot) {
    return '<g transform="rotate(' + rot + ' 200 135)"><rect x="188" y="60" width="24" height="134" rx="10" fill="url(#sgA)" stroke="#6b4c08" stroke-width="2"/><rect x="194" y="188" width="12" height="34" rx="5" fill="#7a4a1a"/></g>';
  }
  function shieldSvg(hasLogo) {
    var P = 'M200 6 L388 56 L388 262 C388 380 296 452 200 494 C104 452 12 380 12 262 L12 56 Z';
    return '<svg class="shs" viewBox="0 0 400 500" aria-hidden="true"><defs>' +
      '<linearGradient id="sgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--sGa,#fff3b8)"/><stop offset=".5" stop-color="#e2b232"/><stop offset="1" style="stop-color:var(--sGb,#8e6810)"/></linearGradient>' +
      '<linearGradient id="sgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sD1)"/><stop offset="1" style="stop-color:var(--sD2)"/></linearGradient></defs>' +
      '<path d="' + P + '" fill="url(#sgA)" stroke="#5a3f06" stroke-width="3"/>' +
      '<path d="' + P + '" transform="translate(200 250) scale(.92) translate(-200 -250)" fill="url(#sgB)" stroke="#f7dd86" stroke-width="3"/>' +
      (hasLogo ? '' : bat(-32) + bat(32) + '<circle cx="200" cy="150" r="25" fill="#d3202f" stroke="#fff" stroke-width="2"/>') +
      '<path d="M36 398 Q200 436 364 398 L364 448 Q200 486 36 448 Z" fill="url(#sgA)" stroke="#5a3f06" stroke-width="3"/></svg>';
  }
  function shield(tm) {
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
    var frame = cur().shImg ? '<img class="shs shfr" alt="" src="' + esc(cur().shImg) + '">' : shieldSvg(!!tm.logo);
    return '<div class="shw" data-e="shield"><div class="shd">' + frame +
      (tm.logo ? '<img class="shl" alt="" src="' + esc(tm.logo) + '">' : '') +
      '<div class="shn' + (tm.logo ? ' lg' : '') + '" data-e="shieldT" style="font-size:' + fs + 'px">' + lines + '</div>' +
      '<div class="shc" data-e="shieldC">' + esc(tm.short || '') + '</div></div></div>';
  }

  /* ---------- table ---------- */
  function rowsHtml(c) {
    var tpl = '1fr ' + (c.cols || []).map(function (w) { return w + 'px'; }).join(' ');
    var h = '';
    if (c.head) {
      h += '<div class="sh-row head" style="grid-template-columns:' + tpl + '">' +
        c.head.map(function (x, i) { return '<span class="' + (i ? 'c' : 'nmx') + '">' + esc(x) + '</span>'; }).join('') + '</div>';
    }
    h += c.rows.map(function (r, i) {
      return '<div class="sh-row' + (r.gold ? ' gold' : '') + (r.dim ? ' dim' : '') + '" style="--i:' + i + ';grid-template-columns:' + tpl + '">' +
        '<i class="rbg' + (r.gold ? ' gold' : '') + '" data-e="srow"></i>' +
        '<span class="nmx"><span data-e="srowT">' + r.n + '</span></span>' +
        r.c.map(function (x) { return '<span class="c"><span data-e="srowN">' + x + '</span></span>'; }).join('') + '</div>';
    }).join('');
    return '<div class="sh-tbl" data-e="stbl">' + h + '</div>';
  }

  window.sheet = function (c) {
    var plain = String(c.title).replace(/<[^>]*>/g, '');
    var tfs = plain.length > 20 ? 52 : plain.length > 15 ? 62 : 74;
    return exHtml('b') + decor(true, c.team && c.team.name) +
      '<div class="sh-left"><div class="sh-title" style="font-size:' + tfs + 'px"><span data-e="sTitle">' + c.title + '</span></div>' +
      '<div class="sh-sub"><span data-e="sTour">' + esc(c.tour) + '</span><span class="sep"> · </span><span data-e="sMatch">' + esc(c.mtc) + '</span><span class="sep"> · </span><span data-e="sXI">' + esc(c.kind || '') + '</span></div>' +
      rowsHtml(c) + (c.foot ? '<div class="sh-foot"><span data-e="sFoot">' + c.foot + '</span></div>' : '') + '</div>' +
      shield(c.team || {}) + exHtml('f');
  };

  window.squadHtml = function (m, tour, mtc) {
    var col = function (tm) {
      var pl = tm.players || [];
      var rows = pl.length
        ? pl.map(function (p, i) { return { n: nameHtml(p), c: ['#' + (i + 1)] }; })
        : [{ n: 'No players added', c: [''] }];
      return '<div><div class="sq-h">' + (tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : '') + '<span data-e="sTitle">' + nameHtml(tm.name) + '</span></div>' + rowsHtml({ cols: [96], rows: rows }) + '</div>';
    };
    return exHtml('b') + decor(false, '') +
      '<div class="sq"><div class="sq-t"><span data-e="sTour">' + esc(tour) + '</span> · <span data-e="sMatch">' + esc(mtc) + '</span> · <span data-e="sXI">Squads</span></div>' +
      '<div class="sq-g">' + col(m.team1) + col(m.team2) + '</div></div>' + exHtml('f');
  };

  lastRaw = '';
})();
