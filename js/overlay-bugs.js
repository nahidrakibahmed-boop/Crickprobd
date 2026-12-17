/* Score bars for all 4 themes. Loaded after overlay.js */
(function () {
  var root = document.createElement('div');
  root.id = 'cb';
  root.className = 'off';
  stage.appendChild(root);

  var CHECK = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>';
  var BALLI = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path d="M6 6c4 3 4 9 0 12M18 6c-4 3-4 9 0 12" stroke-width="1.8"/></svg>';

  /* batter names keep their place, only the highlight moves when strike changes */
  var slotKey = '', slots = [null, null];
  function stable(L, mid) {
    var key = mid + ':' + L.inn;
    if (key !== slotKey) { slotKey = key; slots = [null, null]; }
    var pres = [L.striker, L.non].filter(Boolean);
    if (pres.length === 2 && pres[0].name === pres[1].name) return [L.striker, L.non];
    var names = pres.map(function (p) { return p.name; });
    for (var i = 0; i < 2; i++) { if (slots[i] && names.indexOf(slots[i]) < 0) slots[i] = null; }
    pres.forEach(function (p) {
      if (slots.indexOf(p.name) < 0) {
        var k = slots.indexOf(null);
        if (k > -1) slots[k] = p.name;
      }
    });
    return slots.map(function (n) { return pres.filter(function (p) { return p.name === n; })[0] || null; });
  }

  function dotCls(x) {
    x = String(x);
    if (/^Wd/i.test(x)) return ['x', 'wd'];
    if (/^Nb/i.test(x)) return ['x', 'nb'];
    if (/W/.test(x)) return ['w', 'W'];
    if (x === '4') return ['f', '4'];
    if (x === '6') return ['s', '6'];
    if (/^(B|Lb)/.test(x)) return ['x', x.toLowerCase()];
    return ['', x];
  }
  function dots(over) {
    var a = (over || []).slice(-8).map(function (x) {
      var c = dotCls(x);
      return '<i class="d ' + c[0] + '">' + esc(c[1]) + '</i>';
    });
    while (a.length < 6) a.push('<i class="d e"></i>');
    return '<div class="dots">' + a.join('') + '</div>';
  }

  function infoText(m, L, ov, bat) {
    var s;
    if (L.done) s = m.result || '';
    else if (L.inn === 2) {
      var left = m.overs * 6 - L.balls, need = Math.max(L.target - L.runs, 0);
      s = bat.short + ' need ' + need + ' from ' + left + ' balls · RRR ' + (left > 0 ? rate(need, left) : '0.00');
    } else {
      s = team(m, m.toss.winner).short + ' won the toss · elected to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl');
    }
    if (ov.speed && ov.speedVal) s += ' · ' + ov.speedVal + ' km/h';
    return s;
  }

  function bowlFig(b) {
    return b ? b.w + '-' + b.r : '';
  }

  /* ---------- theme 1 and 2 ---------- */
  function barA(m, L, ov, t, bat, bowl, sl, b) {
    var st = L.striker;
    var line = function (p) {
      if (!p) return '<div class="ln"><span class="nm">-</span></div>';
      return '<div class="ln' + (p === st ? ' st' : '') + '"><span class="nm">' + esc(p.name) + (p === st ? ' <u>*</u>' : '') + '</span><b>' + p.r + '</b><em>(' + p.b + ')</em></div>';
    };
    return '<div class="a-top"><span class="a-tour">' + esc(t && t.name ? t.name : 'CRICKBD') + '</span>' +
      '<span class="a-inn">' + (L.inn === 2 ? '2ND INNINGS · TARGET ' + L.target : '1ST INNINGS') + '</span>' +
      '<span class="a-info">' + esc(infoText(m, L, ov, bat)) + '</span></div>' +
      '<div class="a-main">' +
        '<div class="a-team"><small>BATTING</small><b>' + esc(bat.short) + '</b></div>' +
        '<div class="a-score"><b>' + L.runs + '</b><i>-</i><b>' + L.wkts + '</b></div>' +
        '<div class="a-ovr"><div class="stt"><small>OVERS</small><b>' + ovs(L.balls) + '</b></div><div class="stt"><small>CRR</small><b>' + rate(L.runs, L.balls) + '</b></div></div>' +
        '<div class="a-bat">' + line(sl[0]) + line(sl[1]) + '</div>' +
        '<div class="a-bowl"><div class="ln"><span class="nm">' + (b ? esc(b.name) : '-') + '</span><b>' + bowlFig(b) + '</b><em>' + (b ? '(' + ovs(b.b) + ')' : '') + '</em></div>' + dots(L.over) + '</div>' +
        '<div class="a-team bw"><small>BOWLING</small><b>' + esc(bowl.short) + '</b></div>' +
      '</div>';
  }

  /* ---------- theme 3 (BBL) ---------- */
  function barB(m, L, ov, t, bat, bowl, sl, b) {
    var st = L.striker;
    var lg = function (tm) { return tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : esc(tm.short); };
    var box = function (p) {
      if (!p) return '<div class="b3-b"><span class="xn">-</span></div>';
      return '<div class="b3-b' + (p === st ? ' s' : '') + '"><span class="xn">' + esc(p.name) + '</span><b>' + p.r + '</b><em>' + p.b + '</em></div>';
    };
    var rem = m.overs * 6 - L.balls;
    var crr = L.balls ? L.runs / (L.balls / 6) : 0;
    var pj = function (rt) { return L.runs + Math.round(rt * rem / 6); };
    var proj;
    if (L.done) proj = esc(m.result || '');
    else if (L.inn === 2) {
      var need = Math.max(L.target - L.runs, 0);
      proj = 'NEED <b>' + need + '</b> FROM <b>' + rem + '</b> BALLS · RRR <b>' + (rem > 0 ? rate(need, rem) : '0.00') + '</b>';
    } else {
      proj = 'PROJECTED: CURRENT <b>' + pj(crr) + '</b> 6 RPO <b>' + pj(6) + '</b> 8 RPO <b>' + pj(8) + '</b> 10 RPO <b>' + pj(10) + '</b>';
    }
    if (ov.speed && ov.speedVal) proj += ' · ' + esc(ov.speedVal) + ' KM/H';
    return '<div class="b3">' +
      '<div class="b3-team"><div class="b3-logo">' + lg(bat) + '</div></div>' +
      '<div class="b3-left"><div class="b3-score">' + L.runs + '<i>-</i>' + L.wkts + '</div><div class="b3-ovr">OVERS<b>' + ovs(L.balls) + '</b></div></div>' +
      '<div class="b3-mid"><div class="b3-bats">' + box(sl[0]) + box(sl[1]) + '</div><div class="b3-proj">' + proj + '</div></div>' +
      '<div class="b3-bowl"><div class="b3-bl"><span class="bnm">' + (b ? esc(b.name) : '-') + '</span><span class="bfg"><b>' + (b ? b.w + ' - ' + b.r : '') + '</b><em>' + (b ? ovs(b.b) : '') + '</em></span></div>' + dots(L.over) + '</div>' +
      '<div class="b3-team"><div class="b3-logo">' + lg(bowl) + '</div></div>' +
    '</div>';
  }

  /* ---------- theme 4 (Retro Pulse) ---------- */
  function barC(m, L, ov, t, bat, bowl, sl, b) {
    var st = L.striker;
    var pp = m.overs >= 40 ? 10 : Math.max(1, Math.round(m.overs * 0.3));
    var line = function (p) {
      if (!p) return '<div class="cl"><span class="ic"></span><span class="nm">-</span></div>';
      return '<div class="cl"><span class="ic">' + (p === st ? CHECK : '') + '</span><span class="nm">' + esc(p.name) + '</span><b>' + p.r + '(' + p.b + ')</b></div>';
    };
    var toss = L.done ? (m.result || '') : 'TOSS : ' + team(m, m.toss.winner).short + (ov.speed && ov.speedVal ? ' · ' + ov.speedVal + ' KM/H' : '');
    var tg = (L.inn === 2 && L.target) ? ['TARGET', L.target] : ['CRR', rate(L.runs, L.balls)];
    return '<div class="c4">' +
      '<div class="c-team"><b>' + esc(bat.short) + '</b></div>' +
      '<div class="c-score"><div class="cs"><b>' + L.runs + '-' + L.wkts + '</b>' + ((L.balls < pp * 6 && !L.done) ? '<i>P</i>' : '') + '</div><small>' + esc(toss) + '</small></div>' +
      '<div class="c-mid"><div class="c-ovr">' + ovs(L.balls) + '(' + m.overs + ')</div><div class="c-bat">' + line(sl[0]) + line(sl[1]) + '</div></div>' +
      '<div class="c-tgt"><small>' + tg[0] + '</small><b>' + tg[1] + '</b></div>' +
      '<div class="c-bowl"><div class="cl"><span class="ic">' + BALLI + '</span><span class="nm">' + (b ? esc(b.name) : '-') + '</span><b>' + (b ? b.w + '-' + b.r + ' (' + ovs(b.b) + ')' : '') + '</b></div>' + dots(L.over) + '</div>' +
      '<div class="c-team b"><b>' + esc(bowl.short) + '</b></div>' +
    '</div>';
  }

  var shown = false, last = '';
  function draw() {
    var raw = localStorage.getItem('crickbd_current_match') + '|' + localStorage.getItem('crickbd_overlay') + '|' + localStorage.getItem('crickbd_current_tournament');
    if (raw === last) return;
    last = raw;

    var m = read('crickbd_current_match');
    var ov = read('crickbd_overlay') || {};
    var t = read('crickbd_current_tournament');
    if (!m || !m.live) return;
    var L = m.live;

    var f = params.get('theme');
    var want = f ? Number(f) : (ov.theme || 1);
    var th = [1, 2, 3, 4].indexOf(want) > -1 ? want : 1;

    var bat = team(m, L.bat), bowl = team(m, L.bowl);
    var b = L.bowler ? L.bowlers[L.bowler] : null;
    var sl = stable(L, m.id);

    var html = th === 3 ? barB(m, L, ov, t, bat, bowl, sl, b)
      : th === 4 ? barC(m, L, ov, t, bat, bowl, sl, b)
      : barA(m, L, ov, t, bat, bowl, sl, b);

    root.className = 'th' + th + (ov.hideInfo ? ' noinfo' : '') + (shown ? '' : ' off');
    root.innerHTML = html;
    if (!shown) {
      shown = true;
      setTimeout(function () { root.classList.remove('off'); }, 60);
    }
  }

  addEventListener('storage', draw);
  setInterval(draw, 300);
  draw();
})();
