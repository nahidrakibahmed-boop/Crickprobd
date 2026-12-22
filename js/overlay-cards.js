/* Match summary, top-5 lists, player position, Fall of Wickets, Over summary, Result, Man of the Match.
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

  /* ---------- Fall of Wickets ---------- */
  function fowCard(m, t) {
    var L = m.live, bt = team(m, L.bat);
    var w = (L.out || []).filter(function (x) { return x.inn === L.inn && x.how !== 'retired'; });
    var rows = w.slice(0, 11).map(function (x, i) {
      return { n: nameHtml(x.name), c: ['<b>' + (x.tr != null ? x.tr : '—') + '-' + (i + 1) + '</b>', x.tb != null ? ovs(x.tb) : '—'] };
    });
    if (!rows.length) rows.push({ n: 'No wicket yet', c: ['', ''] });
    return ['sheet', window.sheet({
      tour: tourName(t), mtc: mtcOf(m), team: bt, title: '<b>Fall of</b> Wickets', kind: 'Fall of wickets',
      head: ['Batter', 'Score', 'Over'], cols: [170, 170], rows: rows,
      foot: esc(bt.short + ' ' + L.runs + '-' + L.wkts + ' (' + ovs(L.balls) + ' ov)')
    })];
  }

  /* ---------- Over summary ---------- */
  function ballRuns(x) {
    x = String(x);
    if (/^(Wd|Nb)/i.test(x)) return 1 + (parseInt((x.split('+')[1] || '0'), 10) || 0);
    if (/^(B|Lb)/.test(x)) return parseInt(x.replace(/\D/g, ''), 10) || 0;
    return parseInt(x, 10) || 0;
  }
  function ballCls(x) {
    x = String(x);
    if (/^(Wd|Nb)/i.test(x)) return 'x';
    if (/W/.test(x)) return 'w';
    if (x === '4') return 'f';
    if (x === '6') return 's';
    if (/^(B|Lb)/.test(x)) return 'x';
    return '';
  }
  function ballTxt(x) {
    x = String(x);
    if (/^Wd/i.test(x)) return 'wd';
    if (/^Nb/i.test(x)) return 'nb';
    if (/W/.test(x)) return 'W';
    if (/^(B|Lb)/.test(x)) return x.toLowerCase();
    return x;
  }
  function overCard(m) {
    var L = m.live, bt = team(m, L.bat);
    var cur = L.over || [], lo = L.lastOver;
    var balls = cur.length ? cur : (lo ? lo.balls : []);
    var no = cur.length ? Math.floor(L.balls / 6) + 1 : (lo ? lo.no : Math.floor(L.balls / 6));
    var runs = cur.length ? cur.reduce(function (a, x) { return a + ballRuns(x); }, 0) : (lo ? lo.runs : 0);
    var bw = cur.length ? L.bowler : (lo ? lo.bowler : '');
    var dots = balls.map(function (x, i) {
      return '<span class="ob ' + ballCls(x) + '" style="--i:' + i + '">' + esc(ballTxt(x)) + '</span>';
    }).join('');
    var runTxt = (!cur.length && balls.length >= 6 && runs === 0) ? 'Maiden' : runs + ' runs';
    return ['panel', 'Over ' + no + (cur.length ? ' · in progress' : ''),
      '<div class="obs">' + (dots || '<div class="mid">No balls yet</div>') + '</div>' +
      '<div class="mid"><b style="color:var(--acc)">' + runTxt + '</b>' + (bw ? ' · ' + esc(bw) : '') + ' · ' + esc(bt.short) + ' ' + L.runs + '-' + L.wkts + '</div>'];
  }

  /* ---------- Result card ---------- */
  function scoreOf(m, n) {
    var L = m.live, S = m.score || {};
    if (L.bat === n) return { r: L.runs, w: L.wkts, b: L.balls };
    if (S[n] && (L.inn === 2 || L.done)) return { r: S[n].runs, w: S[n].wickets, b: S[n].balls };
    return null;
  }
  function resultCard(m, t) {
    var L = m.live, win = m.winner;
    var row = function (n) {
      var tm = team(m, n), sc = scoreOf(m, n);
      return { n: nameHtml(tm.name), c: [sc ? '<b>' + sc.r + '-' + sc.w + '</b>' : '-', sc ? ovs(sc.b) : ''], gold: !!win && win === tm.name };
    };
    var wt = win === m.team1.name ? m.team1 : win === m.team2.name ? m.team2 : team(m, L.bat);
    var foot = L.done ? (m.result || '') : (L.inn === 2
      ? team(m, L.bat).short + ' need ' + Math.max(L.target - L.runs, 0) + ' from ' + (m.overs * 6 - L.balls) + ' balls'
      : '1st innings in progress');
    return ['sheet', window.sheet({ tour: tourName(t), mtc: mtcOf(m), team: wt, title: '<b>Match</b> Result', kind: 'Result', head: ['Team', 'Score', 'Overs'], cols: [230, 190], rows: [row(1), row(2)], foot: esc(foot) })];
  }

  /* ---------- Man of the Match ---------- */
  function statsOf(m, name) {
    var L = m.live;
    var cur = L.done ? [] : [{ bats: battersNow(L), bowls: Object.keys(L.bowlers || {}).map(function (k) { return L.bowlers[k]; }) }];
    var src = (m.archive || []).concat(cur);
    var bt = null, bw = null;
    src.forEach(function (a) {
      (a.bats || []).forEach(function (p) {
        if (p.name !== name) return;
        bt = bt || { r: 0, b: 0, f: 0, s: 0 };
        bt.r += p.r || 0; bt.b += p.b || 0; bt.f += p.f || 0; bt.s += p.s || 0;
      });
      (a.bowls || []).forEach(function (p) {
        if (p.name !== name) return;
        bw = bw || { w: 0, r: 0, b: 0 };
        bw.w += p.w || 0; bw.r += p.r || 0; bw.b += p.b || 0;
      });
    });
    return { bat: bt, bowl: bw };
  }
  function motmCard(m, ov, t) {
    var L = m.live;
    var name = ov.player || (L.striker ? L.striker.name : '');
    var tm = (m.team1.players || []).indexOf(name) > -1 ? m.team1 : (m.team2.players || []).indexOf(name) > -1 ? m.team2 : team(m, L.bat);
    var s = statsOf(m, name), rows = [];
    if (s.bat) rows.push({ n: 'Batting', c: ['<b>' + s.bat.r + '</b> (' + s.bat.b + ') · ' + s.bat.f + ' × 4 · ' + s.bat.s + ' × 6'], gold: true });
    if (s.bowl) rows.push({ n: 'Bowling', c: ['<b>' + s.bowl.w + '-' + s.bowl.r + '</b> (' + ovs(s.bowl.b) + ' ov)'], gold: !s.bat });
    if (!rows.length) rows.push({ n: 'Match performance', c: [''] });
    return ['sheet', window.sheet({ tour: tourName(t), mtc: mtcOf(m), team: tm, title: nameHtml(name || 'Player'), kind: 'Man of the Match', head: ['Performance', 'Figures'], cols: [420], rows: rows })];
  }

  window.build = function (k, m, ov, t) {
    var L = m.live, bt = team(m, L.bat), bo = team(m, L.bowl);
    var tt = { name: tourName(t), short: initials(tourName(t)), logo: t && t.logo };
    var ts;
    switch (k) {
      case 'match': return summary(m, t);
      case 'playerPos': return posCard(m, t);
      case 'fow': return fowCard(m, t);
      case 'overSum': return overCard(m);
      case 'result': return resultCard(m, t);
      case 'motm': return motmCard(m, ov, t);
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
