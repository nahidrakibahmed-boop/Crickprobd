/* Shared "Edit match" window. Include after js/ui.js */
(function () {
  var CB = window.CB;
  if (!CB) return;
  var rd = CB.rd, esc = CB.esc;
  var key = function (s) { return String(s).trim().toLowerCase(); };
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { alert('Could not save.'); return false; } }
  function patch(id, fn) {
    var all = rd('crickbd_matches', []);
    all.forEach(function (m) { if (m.id === id) fn(m); });
    wr('crickbd_matches', all);
    var c = rd('crickbd_current_match', null);
    if (c && c.id === id) { fn(c); wr('crickbd_current_match', c); }
  }
  function names(s) {
    var seen = {};
    return String(s).split(/[,\n]/).map(function (x) { return x.trim(); }).filter(function (p) {
      var k = key(p);
      if (!p || seen[k]) return false;
      seen[k] = 1;
      return true;
    });
  }

  CB.editMatch = function (id, done) {
    var cur = rd('crickbd_current_match', null);
    var m = cur && cur.id === id ? cur : rd('crickbd_matches', []).filter(function (x) { return x.id === id; })[0];
    if (!m) { alert('Match not found.'); return; }
    var old = document.getElementById('emModal');
    if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'emModal';
    w.className = 'umod';
    var f = function (i, label, v, extra) {
      return '<label>' + label + '<input type="text" id="' + i + '" value="' + esc(v == null ? '' : v) + '" ' + (extra || '') + '></label>';
    };
    var ta = function (i, label, arr) {
      return '<label>' + label + '<textarea id="' + i + '" rows="3">' + esc((arr || []).join(', ')) + '</textarea></label>';
    };
    var grid = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px';
    w.innerHTML =
      '<style>#emModal .uf input,#emModal .uf textarea{width:100%;min-width:0}#emModal .uf label{min-width:0}</style>' +
      '<div class="umb"><div class="umh">Edit Match</div><div class="uf">' +
      '<div style="' + grid + '">' + f('em_no', 'Match No', m.no) + f('em_ov', 'Overs', m.overs) + '</div>' +
      f('em_ty', 'Match type / stage', m.type) + f('em_ve', 'Venue', m.venue) +
      '<label>Date<input type="date" id="em_da" value="' + esc(m.date || '') + '"></label>' +
      '<div style="' + grid + '">' + f('em_n1', 'Team 1 name', m.team1.name) + f('em_s1', 'Team 1 short', m.team1.short, 'maxlength="4"') + '</div>' +
      ta('em_p1', 'Team 1 players (comma separated)', m.team1.players) +
      '<div style="' + grid + '">' + f('em_n2', 'Team 2 name', m.team2.name) + f('em_s2', 'Team 2 short', m.team2.short, 'maxlength="4"') + '</div>' +
      ta('em_p2', 'Team 2 players (comma separated)', m.team2.players) +
      '</div><div class="uma"><button type="button" class="ub d" data-x="no">Cancel</button><button type="button" class="ub g" data-x="ok">Save</button></div></div>';
    document.body.appendChild(w);
    var g = function (i) { return document.getElementById(i); };

    w.addEventListener('click', function (e) {
      var x = e.target.dataset ? e.target.dataset.x : '';
      if (e.target === w) x = 'no';
      if (x === 'no') { w.remove(); return; }
      if (x !== 'ok') return;
      var n1 = g('em_n1').value.trim(), n2 = g('em_n2').value.trim();
      if (!n1 || !n2 || key(n1) === key(n2)) { alert('Team names must be filled and different.'); return; }
      var s1 = (g('em_s1').value.trim() || n1.slice(0, 3)).toUpperCase().slice(0, 4);
      var s2 = (g('em_s2').value.trim() || n2.slice(0, 3)).toUpperCase().slice(0, 4);
      var no = Number(g('em_no').value) || m.no, ov = Number(g('em_ov').value);
      var ty = g('em_ty').value.trim(), ve = g('em_ve').value.trim(), da = g('em_da').value;
      var p1 = names(g('em_p1').value), p2 = names(g('em_p2').value);
      var o1 = m.team1.name, o2 = m.team2.name;
      patch(id, function (z) {
        z.no = no; z.type = ty; z.venue = ve; z.date = da;
        if (ov > 0) z.overs = ov;
        z.team1.name = n1; z.team1.short = s1; z.team1.players = p1;
        z.team2.name = n2; z.team2.short = s2; z.team2.players = p2;
        if (z.winner === o1) z.winner = n1; else if (z.winner === o2) z.winner = n2;
        if (z.result) z.result = z.result.split(o1).join(n1).split(o2).join(n2);
      });
      w.remove();
      if (done) done();
    });
  };
})();
