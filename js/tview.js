(function () {
  var C = window.CB, $ = C.$, esc = C.esc, rd = C.rd, ovs = C.ovs, lg = C.lg;
  var wr = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { alert('Could not save.'); return false; } };
  var qs = new URLSearchParams(location.search);
  var tid = qs.get('id') || (rd('crickbd_current_tournament', {}) || {}).id;
  var view = $('view');
  var TABS = [['overview', 'Overview'], ['matches', 'Matches'], ['teams', 'Teams'], ['points', 'Points'], ['stats', 'Stats'], ['board', 'Leaderboard']];
  var st = { tab: 'overview', mf: 'all', sf: 'six', lf: 'bat', open: '' };
  var hh = (location.hash || '').slice(1);
  if (TABS.some(function (t) { return t[0] === hh; })) st.tab = hh;
  document.body.dataset.tid = tid || '';

  var allT = function () { return rd('crickbd_tournaments', []); };
  var T = function () { return allT().filter(function (x) { return x.id === tid; })[0]; };
  var MS = function () { return rd('crickbd_matches', []).filter(function (m) { return m.tournamentId === tid; }).sort(function (a, b) { return (a.no || 0) - (b.no || 0); }); };
  var key = function (s) { return String(s).trim().toLowerCase(); };
  var fmtD = function (s) { if (!s) return ''; var x = new Date(s + 'T00:00:00'); return isNaN(x) ? s : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };

  /* ---------- match helpers ---------- */
  function scoreOf(m, n) {
    var L = m.live;
    if (!L) return null;
    if (n === L.bat) return { r: L.runs, w: L.wkts, b: L.balls };
    if (L.inn === 2 || L.done) { var s = m.score && m.score[n]; return s ? { r: s.runs, w: s.wickets, b: s.balls } : null; }
    return null;
  }
  function kind(m) { if (!m.live) return 'upcoming'; return m.live.done ? 'results' : 'live'; }
  function statusText(m) {
    var L = m.live;
    if (!L) return 'Not started yet';
    if (L.done) return m.result || 'Finished';
    var t = L.bat === 1 ? m.team1 : m.team2;
    return L.inn === 2 ? t.short + ' need ' + Math.max(L.target - L.runs, 0) + ' from ' + (m.overs * 6 - L.balls) + ' balls' : '1st innings · ' + t.short + ' batting';
  }
  function patchMatch(id, fn) {
    var all = rd('crickbd_matches', []);
    all.forEach(function (m) { if (m.id === id) fn(m); });
    wr('crickbd_matches', all);
    var c = rd('crickbd_current_match', null);
    if (c && c.id === id) { fn(c); wr('crickbd_current_match', c); }
  }

  /* ---------- teams ---------- */
  function teamsView() {
    var t = T() || {}, map = {};
    (t.teamList || []).forEach(function (x) {
      map[key(x.name)] = { name: x.name, short: x.short, players: x.players || [], logo: x.logo || '', mp: 0 };
    });
    MS().forEach(function (m) {
      [m.team1, m.team2].forEach(function (tm) {
        var k = key(tm.name);
        var x = map[k] || (map[k] = { name: tm.name, short: tm.short, players: [], logo: '', mp: 0 });
        if (!x.players.length) x.players = tm.players || [];
        if (!x.logo) x.logo = tm.logo || '';
        x.mp++;
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  /* ---------- numbers ---------- */
  function agg() {
    var bat = {}, bowl = {}, fld = {}, tot = { r: 0, wk: 0, s: 0, f: 0 };
    var gb = function (n) { return bat[n] || (bat[n] = { name: n, inn: 0, r: 0, b: 0, f: 0, s: 0, hs: 0 }); };
    var gw = function (n) { return bowl[n] || (bowl[n] = { name: n, b: 0, r: 0, w: 0 }); };
    var gf = function (n) { return fld[n] || (fld[n] = { name: n, c: 0, ro: 0, st: 0 }); };
    var addBat = function (p) {
      if (!(p.b > 0 || p.r > 0)) return;
      var o = gb(p.name); o.inn++; o.r += p.r; o.b += p.b; o.f += p.f || 0; o.s += p.s || 0;
      if (p.r > o.hs) o.hs = p.r;
      tot.s += p.s || 0; tot.f += p.f || 0;
    };
    var addBowl = function (p) { var o = gw(p.name); o.b += p.b; o.r += p.r; o.w += p.w; };
    var addOut = function (o) {
      if (!o.fielder) return;
      var x = gf(o.fielder);
      if (o.how === 'caught') x.c++; else if (o.how === 'runout') x.ro++; else if (o.how === 'stumped') x.st++;
    };
    MS().forEach(function (m) {
      var L = m.live;
      (m.archive || []).forEach(function (a) { a.bats.forEach(addBat); a.bowls.forEach(addBowl); (a.outs || []).forEach(addOut); });
      if (L && !L.done) {
        var outs = (L.out || []).filter(function (x) { return x.inn === L.inn; });
        outs.concat([L.striker, L.non].filter(Boolean)).forEach(addBat);
        Object.keys(L.bowlers || {}).forEach(function (k) { addBowl(L.bowlers[k]); });
        outs.forEach(addOut);
      }
      [1, 2].forEach(function (n) { var s = scoreOf(m, n); if (s) { tot.r += s.r; tot.wk += s.w; } });
    });
    var vals = function (o) { return Object.keys(o).map(function (k) { return o[k]; }); };
    return { bat: vals(bat), bowl: vals(bowl), fld: vals(fld), tot: tot };
  }
  function points() {
    var T0 = {};
    var g = function (n) { return T0[n] || (T0[n] = { name: n, p: 0, w: 0, l: 0, t: 0, pts: 0, rf: 0, of: 0, ra: 0, oa: 0 }); };
    teamsView().forEach(function (t) { g(t.name); });
    MS().forEach(function (m) {
      if (!(m.live && m.live.done) || (!m.winner && !m.nr)) return;
      var a = g(m.team1.name), b = g(m.team2.name), s1 = scoreOf(m, 1), s2 = scoreOf(m, 2);
      a.p++; b.p++;
      if (m.nr) { a.pts++; b.pts++; return; }
      if (m.winner === 'tie') { a.t++; b.t++; a.pts++; b.pts++; }
      else { var w = m.winner === a.name ? a : b, l = w === a ? b : a; w.w++; w.pts += 2; l.l++; }
      var full = function (s) { return s.w >= m.players - 1 ? m.overs : s.b / 6; };
      if (s1 && s2) {
        a.rf += s1.r; a.of += full(s1); a.ra += s2.r; a.oa += full(s2);
        b.rf += s2.r; b.of += full(s2); b.ra += s1.r; b.oa += full(s1);
      }
    });
    return Object.keys(T0).map(function (k) {
      var x = T0[k];
      x.nrr = (x.of ? x.rf / x.of : 0) - (x.oa ? x.ra / x.oa : 0);
      return x;
    }).sort(function (a, b) { return b.pts - a.pts || b.nrr - a.nrr; });
  }

  window.cbKnockout = function () {
    var p = points().map(function (x) { return x.name; });
    alert(p.length >= 4 ? 'Semi-final 1: ' + p[0] + ' vs ' + p[3] + '\nSemi-final 2: ' + p[1] + ' vs ' + p[2] : p.length >= 2 ? 'Final: ' + p[0] + ' vs ' + p[1] : 'Team kom ache');
  };

  /* ---------- modal ---------- */
  function modal(title, body, onSave, danger) {
    var old = $('uMod'); if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'uMod'; w.className = 'umod';
    w.innerHTML = '<div class="umb"><div class="umh">' + esc(title) + '</div><div class="uf">' + body + '</div><div class="uma">' +
      (danger ? '<button class="ub r" data-x="danger">' + esc(danger.label) + '</button>' : '') +
      '<button class="ub d" data-x="no">Cancel</button><button class="ub g" data-x="ok">Save</button></div></div>';
    document.body.appendChild(w);
    var get = function (id) { return w.querySelector('#' + id); };
    w.addEventListener('click', function (e) {
      var x = e.target.dataset ? e.target.dataset.x : '';
      if (e.target === w) x = 'no';
      if (x === 'no') w.remove();
      else if (x === 'ok') { if (onSave(get) !== false) w.remove(); }
      else if (x === 'danger') { if (danger.fn() !== false) w.remove(); }
    });
    return get;
  }
  var field = function (id, label, val, extra) { return '<label>' + label + '<input type="text" id="' + id + '" value="' + esc(val || '') + '" ' + (extra || '') + '></label>'; };
  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, 240 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/webp', 0.9));
      };
      img.onerror = function () { alert('Could not read this image.'); };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  /* ---------- edit match ---------- */
  function editMatch(id) {
    var m = MS().filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    modal('Edit Match',
      '<div class="two">' + field('e_no', 'Match No', m.no) + field('e_ov', 'Overs', m.overs) + '</div>' +
      field('e_ty', 'Match type / stage', m.type) + field('e_ve', 'Venue', m.venue) +
      '<label>Date<input type="date" id="e_da" value="' + esc(m.date || '') + '"></label>' +
      field('e_n1', 'Team 1 name', m.team1.name) + field('e_s1', 'Team 1 short', m.team1.short, 'maxlength="4"') +
      field('e_n2', 'Team 2 name', m.team2.name) + field('e_s2', 'Team 2 short', m.team2.short, 'maxlength="4"'),
      function (g) {
        var n1 = g('e_n1').value.trim(), n2 = g('e_n2').value.trim();
        if (!n1 || !n2 || key(n1) === key(n2)) { alert('Team names must be filled and different.'); return false; }
        var s1 = (g('e_s1').value.trim() || n1.slice(0, 3)).toUpperCase().slice(0, 4);
        var s2 = (g('e_s2').value.trim() || n2.slice(0, 3)).toUpperCase().slice(0, 4);
        var no = Number(g('e_no').value) || m.no, ov = Number(g('e_ov').value), ty = g('e_ty').value.trim(), ve = g('e_ve').value.trim(), da = g('e_da').value;
        var o1 = m.team1.name, o2 = m.team2.name;
        patchMatch(id, function (x) {
          x.no = no; x.type = ty; x.venue = ve; x.date = da;
          if (ov > 0) x.overs = ov;
          x.team1.name = n1; x.team1.short = s1; x.team2.name = n2; x.team2.short = s2;
          if (x.winner === o1) x.winner = n1; else if (x.winner === o2) x.winner = n2;
          if (x.result) x.result = x.result.split(o1).join(n1).split(o2).join(n2);
        });
        render();
      },
      { label: 'Delete', fn: function () { return delMatch(id); } });
  }
  function delMatch(id) {
    if (!confirm('Delete this match? This cannot be undone.')) return false;
    wr('crickbd_matches', rd('crickbd_matches', []).filter(function (x) { return x.id !== id; }));
    var c = rd('crickbd_current_match', null);
    if (c && c.id === id) localStorage.removeItem('crickbd_current_match');
    render();
  }

  /* ---------- edit tournament ---------- */
  function editTour() {
    var t = T();
    var fmts = ['T20', 'T10', 'ODI', 'Test', 'Custom'].map(function (f) { return '<option' + (t.format === f ? ' selected' : '') + '>' + f + '</option>'; }).join('');
    modal('Edit Tournament',
      field('t_n', 'Name', t.name) + field('t_p', 'Place', t.place) + field('t_o', 'Organizer', t.organizer) + field('t_s', 'Sponsor', t.sponsor) +
      '<div class="two"><label>Start<input type="date" id="t_a" value="' + esc(t.start || '') + '"></label><label>End<input type="date" id="t_b" value="' + esc(t.end || '') + '"></label></div>' +
      '<div class="two"><label>Format<select id="t_f">' + fmts + '</select></label><label>Number of teams<input type="number" id="t_t" min="2" max="64" value="' + esc(t.teams || 8) + '"></label></div>',
      function (g) {
        var name = g('t_n').value.trim();
        if (!name) { alert('Enter the tournament name.'); return false; }
        var all = allT(), x = all.filter(function (q) { return q.id === tid; })[0];
        x.name = name; x.place = g('t_p').value.trim(); x.organizer = g('t_o').value.trim(); x.sponsor = g('t_s').value.trim();
        x.start = g('t_a').value; x.end = g('t_b').value; x.format = g('t_f').value; x.teams = Number(g('t_t').value) || 8;
        wr('crickbd_tournaments', all);
        var cur = rd('crickbd_current_tournament', null);
        if (cur && cur.id === tid) wr('crickbd_current_tournament', x);
        render();
      },
      { label: 'Delete', fn: function () {
        var n = MS().length;
        if (!confirm('Delete this tournament' + (n ? ' and its ' + n + ' match(es)' : '') + '? This cannot be undone.')) return false;
        wr('crickbd_tournaments', allT().filter(function (q) { return q.id !== tid; }));
        wr('crickbd_matches', rd('crickbd_matches', []).filter(function (q) { return q.tournamentId !== tid; }));
        var cur = rd('crickbd_current_tournament', null);
        if (cur && cur.id === tid) localStorage.removeItem('crickbd_current_tournament');
        location.href = 'tournament.html';
      } });
  }

  /* ---------- add / edit team ---------- */
  function teamModal(tv) {
    var pend = tv ? tv.logo : '';
    var get = modal(tv ? 'Edit Team' : 'Add Team',
      field('tm_n', 'Team name', tv ? tv.name : '') + field('tm_s', 'Short name', tv ? tv.short : '', 'maxlength="4"') +
      '<label>Players (comma separated)<textarea id="tm_p" rows="4">' + esc(tv ? tv.players.join(', ') : '') + '</textarea></label>' +
      '<label>Logo (optional)<input type="file" id="tm_l" accept="image/*"></label><img id="tm_i" class="lgp" alt=""' + (pend ? ' src="' + esc(pend) + '"' : ' hidden') + '>',
      function (g) {
        var name = g('tm_n').value.trim();
        if (!name) { alert('Enter the team name.'); return false; }
        var short = (g('tm_s').value.trim() || name.slice(0, 3)).toUpperCase().slice(0, 4);
        var seen = {};
        var players = g('tm_p').value.split(/[,\n]/).map(function (s) { return s.trim(); }).filter(function (p) {
          var k = key(p); if (!p || seen[k]) return false; seen[k] = 1; return true;
        });
        var oldName = tv ? tv.name : null;
        if ((!oldName || key(name) !== key(oldName)) && teamsView().some(function (x) { return key(x.name) === key(name); })) {
          alert('A team with this name already exists.'); return false;
        }
        var all = allT(), t = all.filter(function (x) { return x.id === tid; })[0];
        t.teamList = t.teamList || [];
        var rec = oldName ? t.teamList.filter(function (x) { return key(x.name) === key(oldName); })[0] : null;
        if (!rec) { rec = { id: 'tm_' + Date.now() }; t.teamList.push(rec); }
        rec.name = name; rec.short = short; rec.players = players; rec.logo = pend || '';
        wr('crickbd_tournaments', all);
        var cur = rd('crickbd_current_tournament', null);
        if (cur && cur.id === tid) wr('crickbd_current_tournament', t);
        if (oldName) {
          MS().forEach(function (mm) {
            patchMatch(mm.id, function (x) {
              ['team1', 'team2'].forEach(function (k) {
                if (key(x[k].name) === key(oldName)) { x[k].name = name; x[k].short = short; x[k].players = players.slice(); x[k].logo = pend || ''; }
              });
              if (x.winner === oldName) x.winner = name;
              if (x.result) x.result = x.result.split(oldName).join(name);
            });
          });
        }
        var gt = rd('crickbd_teams', []);
        var q = gt.filter(function (x) { return key(x.name) === key(oldName || name); })[0];
        if (!q) { q = { id: 'tm_' + Date.now() }; gt.push(q); }
        q.name = name; q.short = short; q.players = players.slice(); q.logo = pend || '';
        wr('crickbd_teams', gt);
        render();
      });
    get('tm_l').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      shrink(f, function (d) { pend = d; var i = get('tm_i'); i.src = d; i.hidden = false; });
    });
  }

  /* ---------- tab content ---------- */
  function matchCard(m) {
    var k = kind(m), L = m.live;
    var s1 = scoreOf(m, 1), s2 = scoreOf(m, 2);
    var row = function (tm, s, bat) {
      return '<div class="mrow">' + lg(tm) + '<b>' + esc(tm.name) + '</b><span class="msc' + (bat ? ' act' : '') + '">' + (s ? s.r + '-' + s.w + ' <small>(' + ovs(s.b) + ')</small>' : '—') + '</span></div>';
    };
    var pill = k === 'live' ? '<em class="pill live">LIVE</em>' : k === 'results' ? '<em class="pill res">RESULT</em>' : '<em class="pill up">UPCOMING</em>';
    return '<div class="mc"><div class="mh"><span>Match ' + esc(m.no) + (m.type ? ' · ' + esc(m.type) : '') + (m.date ? ' · ' + esc(m.date) : '') + '</span>' +
      '<button class="ed" data-edm="' + esc(m.id) + '">✎ Edit</button>' + pill + '</div>' +
      row(m.team1, s1, L && !L.done && L.bat === 1) + row(m.team2, s2, L && !L.done && L.bat === 2) +
      '<div class="mst">' + esc(statusText(m)) + '</div>' +
      '<div class="mb"><button class="ub g" data-open="' + esc(m.id) + '">' + (k === 'results' ? 'View' : 'Continue') + '</button><button class="ub r" data-delm="' + esc(m.id) + '">Delete</button></div></div>';
  }
  function chips(name, cur, opts) {
    return '<div class="chs uglass">' + opts.map(function (o) { return '<button data-' + name + '="' + o[0] + '" class="' + (cur === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  var th = function (arr) { return '<tr>' + arr.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>'; };
  var tdr = function (arr, hl) { return '<tr>' + arr.map(function (x, i) { return '<td class="' + (i === 0 ? 'nm' : '') + (hl === i ? ' hl' : '') + '">' + x + '</td>'; }).join('') + '</tr>'; };
  var tbl = function (head, rows) { return '<div class="tw"><table class="tb">' + th(head) + rows + '</table></div>'; };

  function tabOverview(t) {
    var a = agg(), ms = MS();
    var rows = [
      ['Date', (fmtD(t.start) || '—') + (t.end ? ' – ' + fmtD(t.end) : '')],
      ['Location', t.place || '—'], ['Organizer', t.organizer || '—'], ['Sponsor', t.sponsor || '—'],
      ['Format', t.format || '—'], ['Teams', teamsView().length + ' / ' + (t.teams || '-')], ['Matches', ms.length]
    ];
    return '<div class="st4"><div><b>' + a.tot.r + '</b><small>Runs</small></div><div><b>' + a.tot.wk + '</b><small>Wickets</small></div><div><b>' + a.tot.s + '</b><small>Sixes</small></div><div><b>' + a.tot.f + '</b><small>Fours</small></div></div>' +
      '<div class="hd">Info</div><div class="info">' + rows.map(function (r) { return '<div class="ir"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>';
  }
  function tabMatches() {
    var ms = MS(), f = st.mf;
    var list = ms.filter(function (m) { return f === 'all' || kind(m) === f; });
    return chips('mf', f, [['all', 'All'], ['live', 'Live'], ['upcoming', 'Upcoming'], ['results', 'Results']]) +
      (list.length ? list.slice().reverse().map(matchCard).join('') : '<div class="emp">No matches here yet.</div>') +
      '<button class="addb" data-addm="1">+ Add Match</button>';
  }
  function tabTeams() {
    var tv = teamsView();
    var h = '<button class="addb" data-addt="1" style="margin:0 0 14px">+ Add Team</button>';
    if (!tv.length) return h + '<div class="emp">No teams yet.</div>';
    return h + tv.map(function (t, i) {
      var open = st.open === key(t.name);
      return '<div class="tm"><button class="tmh" data-tg="' + esc(key(t.name)) + '">' + lg(t, 'big') +
        '<span class="tmt"><b>' + esc(t.name) + '</b><span>' + esc(t.short) + ' · ' + t.players.length + ' players · ' + t.mp + ' matches</span></span><span>' + (open ? '▾' : '▸') + '</span></button>' +
        (open ? '<div class="tmb"><div class="chp">' + (t.players.length ? t.players.map(function (p, j) { return '<span>' + (j + 1) + '. ' + esc(p) + '</span>'; }).join('') : '<span>No squad added</span>') + '</div>' +
        '<button class="ub d" data-edt="' + i + '">✎ Edit team</button></div>' : '') + '</div>';
    }).join('');
  }
  function tabPoints() {
    var p = points();
    if (!p.length) return '<div class="emp">No teams yet.</div>';
    return tbl(['Team', 'P', 'W', 'L', 'T', 'NRR', 'Pts'], p.map(function (x) {
      return tdr([esc(x.name), x.p, x.w, x.l, x.t, (x.nrr >= 0 ? '+' : '') + x.nrr.toFixed(3), '<b>' + x.pts + '</b>'], 6);
    }).join('')) + '<p class="unote" style="margin-top:10px">Win = 2 pts · Tie = 1 pt · only finished matches count.</p>';
  }
  function rank(list, k, unit) {
    var rows = list.filter(function (x) { return x[k] > 0; }).sort(function (a, b) { return b[k] - a[k]; }).slice(0, 15);
    return rows.length ? rows.map(function (x, i) { return '<div class="rk"><i>' + (i + 1) + '</i><b>' + esc(x.name) + '</b><em>' + x[k] + '</em></div>'; }).join('') : '<div class="emp">No ' + unit + ' yet.</div>';
  }
  function tabStats() {
    var a = agg(), f = st.sf;
    var body = f === 'six' ? rank(a.bat, 's', 'sixes') : f === 'four' ? rank(a.bat, 'f', 'fours') : f === 'run' ? rank(a.bat, 'r', 'runs') : f === 'wkt' ? rank(a.bowl, 'w', 'wickets') : rank(a.fld.map(function (x) { return { name: x.name, c: x.c }; }), 'c', 'catches');
    return chips('sf', f, [['six', 'Sixes'], ['four', 'Fours'], ['run', 'Runs'], ['wkt', 'Wickets'], ['cat', 'Catches']]) + body;
  }
  function tabBoard() {
    var a = agg(), f = st.lf, h;
    if (f === 'bat') {
      var r = a.bat.sort(function (x, y) { return y.r - x.r; });
      h = r.length ? tbl(['Batter', 'Inn', 'Runs', 'Balls', 'SR', '4s', '6s', 'HS'], r.map(function (x) {
        return tdr([esc(x.name), x.inn, x.r, x.b, x.b ? (x.r * 100 / x.b).toFixed(1) : '0.0', x.f, x.s, x.hs], 2);
      }).join('')) : '<div class="emp">No batting data yet.</div>';
    } else if (f === 'bowl') {
      var w = a.bowl.sort(function (x, y) { return y.w - x.w || x.r - y.r; });
      h = w.length ? tbl(['Bowler', 'Overs', 'Runs', 'Wkts', 'Econ'], w.map(function (x) {
        return tdr([esc(x.name), ovs(x.b), x.r, x.w, x.b ? (x.r / (x.b / 6)).toFixed(2) : '-'], 3);
      }).join('')) : '<div class="emp">No bowling data yet.</div>';
    } else {
      var q = a.fld.map(function (x) { x.t = x.c + x.ro + x.st; return x; }).sort(function (x, y) { return y.t - x.t; });
      h = q.length ? tbl(['Fielder', 'Catches', 'Run outs', 'Stumpings', 'Total'], q.map(function (x) {
        return tdr([esc(x.name), x.c, x.ro, x.st, x.t], 4);
      }).join('')) : '<div class="emp">No catches or run outs recorded yet.<br>The scorer is asked who took the catch when a wicket falls.</div>';
    }
    return chips('lf', f, [['bat', 'Batters'], ['bowl', 'Bowlers'], ['fld', 'Fielders']]) + h;
  }

  /* ---------- page ---------- */
  function render() {
    var y = window.scrollY;
    var t = T();
    if (!t) { view.innerHTML = '<div class="emp">Tournament not found.<br><a class="ub g" href="tournament.html">Back to tournaments</a></div>'; return; }
    document.title = t.name + ' – CrickBD';
    var body = st.tab === 'overview' ? tabOverview(t) : st.tab === 'matches' ? tabMatches() : st.tab === 'teams' ? tabTeams() : st.tab === 'points' ? tabPoints() : st.tab === 'stats' ? tabStats() : tabBoard();
    view.innerHTML =
      '<div class="ban"><div class="bt"><button class="golive" data-live="1">● Go Live</button><button class="rbtn" data-share="1" aria-label="Share">⤴</button><button class="rbtn" data-edtour="1" aria-label="Edit tournament">✎</button></div>' +
      '<div class="bb">' + lg({ logo: t.logo, short: t.name.slice(0, 2) }, 'big') + '<div><h2>' + esc(t.name) + '</h2><p>📍 ' + esc(t.place || 'No location') + '</p></div></div></div>' +
      '<div class="tabs">' + TABS.map(function (x) { return '<button class="tab ' + (st.tab === x[0] ? 'on' : '') + '" data-tab="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div id="tbody">' + body + '</div>';
    window.scrollTo(0, y);
  }

  function addMatch() {
    var t = T();
    if (t) try { localStorage.setItem('crickbd_current_tournament', JSON.stringify(t)); } catch (e) {}
    location.href = 'match.html';
  }

  view.addEventListener('click', function (e) {
    var el = e.target.closest('button');
    if (!el) return;
    var d = el.dataset;
    if (d.tab) { st.tab = d.tab; history.replaceState(null, '', location.pathname + location.search + '#' + d.tab); render(); }
    else if (d.mf) { st.mf = d.mf; render(); }
    else if (d.sf) { st.sf = d.sf; render(); }
    else if (d.lf) { st.lf = d.lf; render(); }
    else if (d.open) C.openMatch(d.open);
    else if (d.edm) editMatch(d.edm);
    else if (d.delm) delMatch(d.delm);
    else if (d.addm) addMatch();
    else if (d.addt) teamModal(null);
    else if (d.edt !== undefined) teamModal(teamsView()[Number(d.edt)]);
    else if (d.tg) { st.open = st.open === d.tg ? '' : d.tg; render(); }
    else if (d.edtour) editTour();
    else if (d.live) {
      var lv = MS().filter(function (m) { return m.live && !m.live.done; })[0];
      if (lv) C.openMatch(lv.id); else addMatch();
    } else if (d.share) {
      var t = T();
      if (navigator.share) navigator.share({ title: t.name, url: location.href }).catch(function () {});
      else prompt('Copy this link:', location.href);
    }
  });

  render();
})();
