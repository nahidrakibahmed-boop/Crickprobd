/* Match summary (photo layout), top-5 lists with totals, player position card, strip/panel hooks.
   Loaded last, after overlay-bars.js */
(function () {
  var orig = window.build;
  var BAT = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4l6 6-9 9-3-1-1-3z"/><path d="M5 19l-1 1"/></svg>';
  var BALL = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M6.5 6.5c3 2 3 9 0 11M17.5 6.5c-3 2-3 9 0 11"/></svg>';
  var tourName = function (t) { return (t && t.name) ? t.name : 'CrickBD'; };
  var mtcOf = function (m) { return 'Match ' + m.no + (m.type ? ' · ' + m.type : ''); };
  var initials = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 3).toUpperCase() || 'TR'; };

  function exHtml(z) {
    var cur = window.CBCUR || {};
    return (cur.ex || []).filter(function (e) { return (e.z || 'f') === z; }).map(function (e) {
      var inner = (e.t === 'img' && e.src)
        ? '<img alt="" src="' + esc(e.src) + '" style="object-position:' + (e.ix == null ? 50 : e.ix) + '% ' + (e.iy == null ? 50 : e.iy) + '%;transform:scale(' + ((e.iz || 100) / 100) + ')">' : '';
      return '<div class="xs xs-' + e.t + '" data-e="ex_' + esc(e.id) + '">' + inner + '</div>';
    }).join('');
  }

  /* ---------- one team: its batting and the bowlers it bowled with ---------- */
  function side(m, n) {
    var L = m.live, A = m.archive || [], o = n === 1 ? 2 : 1, S = m.score || {};
    var sc = null, bats = [], bowls = [], a;
    if (L.bat === n) {
      sc = { r: L.runs, w: L.wkts, b: L.balls };
      bats = battersNow(L).map(function (p) { return { name: p.name, r: p.r, b: p.b, no: (p === L.striker || p === L.non) && !L.done }; });
    } else if (L.inn === 2 && S[n]) {
      sc = { r: S[n].runs, w: S[n].wickets, b: S[n].balls };
      a = A.filter(function (x) { return x.bat === n; }).pop();
      if (a) bats = a.bats.map(function (p) { return { name: p.name, r: p.r, b: p.b, no: false }; });
    }
    if (L.bowl === n) {
      bowls = Object.keys(L.bowlers || {}).map(function (k) { return L.bowlers[k]; });
    } else if (L.inn === 2 && S[o]) {
      a = A.filter(function (x) { return x.bat === o; }).pop();
      if (a) bowls = a.bowls.slice();
    }
    return { sc: sc, bats: bats, bowls: bowls };
  }

  function row3(i, a, b, c) {
    return '<div class="mrow" style="--i:' + i + '"><i class="mbg" data-e="mRow"></i><span class="mn" data-e="mName">' + a + '</span>' +
      '<span class="mv" data-e="mNum">' + b + '</span><span class="mv s" data-e="mNum">' + c + '</span></div>';
  }
  /* own = the batting team of this column, opp = the other team (its bowlers bowled to own) */
  function colHtml(own, opp, right) {
    var bats = own.bats.slice().sort(function (x, y) { return y.r - x.r; }).slice(0, 4);
    var bowls = opp.bowls.slice().sort(function (x, y) { return y.w - x.w || x.r - y.r; }).slice(0, 3);
    var h = '<div class="mcol' + (right ? ' r' : '') + '">';
    h += '<div class="mch"><i class="mbg" data-e="mCol"></i><span class="mic">' + BAT + '</span><span data-e="mColT">' + (own.sc ? own.sc.r + ' - ' + own.sc.w : '—') + '</span></div>';
    for (var i = 0; i < 4; i++) {
      var p = bats[i];
      h += p ? row3(i, esc(p.name) + (p.no ? '*' : ''), p.r, p.b) : row3(i, '', '', '');
    }
    h += '<div class="mch"><i class="mbg" data-e="mCol"></i><span class="mic">' + BALL + '</span><span data-e="mColT">' + (own.sc && own.sc.b ? ovs(own.sc.b) + ' OVERS' : '—') + '</span></div>';
    for (var j = 0; j < 3; j++) {
      var q = bowls[j];
      h += q ? row3(j, esc(q.name), q.w + ' - ' + q.r, ovs(q.b)) : row3(j, '', '', '');
    }
    return h + '</div>';
  }
  function summary(m, t) {
    var L = m.live, a = side(m, 1), b = side(m, 2);
    var stage = (m.type ? m.type + ' | ' : '') + 'Match ' + m.no;
    var res = L.done ? (m.result || '') : (L.inn === 2
      ? team(m, L.bat).short + ' need ' + Math.max(L.target - L.runs, 0) + ' from ' + (m.overs * 6 - L.balls) + ' balls'
      : '1st innings in progress');
    return ['sheet', exHtml('b') +
      '<div class="ms">' +
        '<div class="mtop"><i class="mbg" data-e="mHead"></i><span class="mtt" data-e="mHeadT">' + esc(m.team1.name) + '</span>' +
          '<div class="mpl"><i class="mbg" data-e="mPill"></i><span data-e="mPillT">' + esc(tourName(t)) + '</span></div>' +
          '<span class="mtt" data-e="mHeadT">' + esc(m.team2.name) + '</span></div>' +
        '<div class="mstg"><i class="mbg" data-e="mStage"></i><span data-e="mStageT">' + esc(stage) + '</span></div>' +
        '<div class="mcols">' + colHtml(a, b, false) + colHtml(b, a, true) + '</div>' +
        '<div class="mban"><i class="mbg" data-e="mBan"></i><span data-e="mBanT">' + esc(res) + '</span></div>' +
      '</div>' + exHtml('f')];
  }

  /* ---------- top-5 lists with a total at the bottom ---------- */
  function listCard(m, t, o) {
    var rows = o.list.slice(0, 5).map(function (p) { return { n: nameHtml(p.name), c: ['<b>' + p.v + '</b>'] }; });
    if (!rows.length) rows.push({ n: 'No data yet', c: [''] });
    rows.push({ n: '<b>' + esc(o.tl) + '</b>', c: ['<b>' + o.total + '</b>'], gold: true });
    return ['sheet', window.sheet({ tour: tourName(t), mtc: mtcOf(m), team: o.team, title: o.title, kind: o.kind, head: [o.h1, o.h2], cols: [210], rows: rows })];
  }
  var sumOf = function (arr, k) { return arr.reduce(function (a, p) { return a + (p[k] || 0); }, 0); };
  var byKey = function (arr, k) { return arr.filter(function (p) { return p[k] > 0; }).sort(function (a, b) { return b[k] - a[k]; }); };

  /* ---------- player position as a graphics card ---------- */
  function posCard(m, t) {
    var L = m.live, bt = team(m, L.bat);
    var list = battersNow(L);
    var seen = {};
    list.forEach(function (p) { seen[p.name] = 1; });
    var rows = list.map(function (p, i) {
      return { n: nameHtml(p.name) + (p === L.striker ? ' *' : ''), c: ['#' + (i + 1), '<b>' + p.r + '</b> (' + p.b + ')'], gold: p === L.striker };
    });
    (bt.players || []).filter(function (n) { return !seen[n]; }).forEach(function (n, i) {
      rows.push({ n: nameHtml(n), c: ['#' + (list.length + i + 1), '—'], dim: true });
    });
    return ['sheet', window.sheet({ tour: tourName(t), mtc: mtcOf(m), team: bt, title: nameHtml(bt.name), kind: 'Player position', head: ['Player', 'Pos', 'Score'], cols: [130, 230], rows: rows.slice(0, 11) })];
  }

  window.build = function (k, m, ov, t) {
    var L = m.live, bt = team(m, L.bat), bo = team(m, L.bowl);
    var tt = { name: tourName(t), short: initials(tourName(t)), logo: t && t.logo };
    var ts;
    switch (k) {
      case 'match': return summary(m, t);
      case 'playerPos': return posCard(m, t);
      case 'innSix': {
        var bs = battersNow(L);
        return listCard(m, t, { team: bt, title: '<b>Innings</b> Sixes', kind: 'Innings sixes', h1: 'Batter', h2: 'Sixes', tl: 'Total sixes', total: sumOf(bs, 's'), list: byKey(bs, 's').map(function (p) { return { name: p.name, v: p.s }; }) });
      }
      case 'innFour': {
        var bf = battersNow(L);
        return listCard(m, t, { team: bt, title: '<b>Innings</b> Fours', kind: 'Innings fours', h1: 'Batter', h2: 'Fours', tl: 'Total fours', total: sumOf(bf, 'f'), list: byKey(bf, 'f').map(function (p) { return { name: p.name, v: p.f }; }) });
      }
      case 'innWkt': {
        var bl = Object.keys(L.bowlers || {}).map(function (x) { return L.bowlers[x]; });
        return listCard(m, t, { team: bo, title: '<b>Innings</b> Wickets', kind: 'Innings wickets', h1: 'Bowler', h2: 'Wickets', tl: 'Total wickets', total: L.wkts, list: byKey(bl, 'w').map(function (p) { return { name: p.name, v: p.w }; }) });
      }
      case 'tourSix':
        ts = tourStats(m).bat;
        return listCard(m, t, { team: tt, title: '<b>Tournament</b> Sixes', kind: 'Tournament sixes', h1: 'Batter', h2: 'Sixes', tl: 'Total sixes', total: sumOf(ts, 's'), list: byKey(ts, 's').map(function (p) { return { name: p.name, v: p.s }; }) });
      case 'tourFour':
        ts = tourStats(m).bat;
        return listCard(m, t, { team: tt, title: '<b>Tournament</b> Fours', kind: 'Tournament fours', h1: 'Batter', h2: 'Fours', tl: 'Total fours', total: sumOf(ts, 'f'), list: byKey(ts, 'f').map(function (p) { return { name: p.name, v: p.f }; }) });
      case 'tourWkt':
        ts = tourStats(m).bowl;
        return listCard(m, t, { team: tt, title: '<b>Tournament</b> Wickets', kind: 'Tournament wickets', h1: 'Bowler', h2: 'Wickets', tl: 'Total wickets', total: sumOf(ts, 'w'), list: byKey(ts, 'w').map(function (p) { return { name: p.name, v: p.w }; }) });
    }
    return orig(k, m, ov, t);
  };

  /* ---------- let the Studio edit the info strip and the panels ---------- */
  $('strip').setAttribute('data-e', 'strip');
  var sc = $('screen');
  if (window.MutationObserver) {
    new MutationObserver(function () {
      var h = sc.querySelector('.p-head'), b = sc.querySelector('.p-body');
      if (h && h.getAttribute('data-e') !== 'phead') h.setAttribute('data-e', 'phead');
      if (b && b.getAttribute('data-e') !== 'pbody') b.setAttribute('data-e', 'pbody');
    }).observe(sc, { childList: true });
  }

  lastRaw = '';
})();
