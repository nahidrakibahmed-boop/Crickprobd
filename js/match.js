/* show any script error on screen, so problems are easy to spot */
window.addEventListener('error', function (e) {
  alert('Script error: ' + e.message);
});

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var rd = function (k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  };

  var tournament = rd('crickbd_current_tournament', null);
  var teams = rd('crickbd_teams', []);

  if (tournament) {
    $('tourBanner').textContent = tournament.name + (tournament.place ? ' · ' + tournament.place : '');
    $('mVenue').value = tournament.place || '';
    $('mOvers').value = tournament.format === 'T10' ? 10 : tournament.format === 'ODI' ? 50 : 20;
  }
  $('mDate').value = new Date().toISOString().slice(0, 10);

  /* saved teams -> suggestions (skipped safely if the list is not on the page) */
  var dl = $('teamList');
  if (dl) dl.innerHTML = teams.map(function (t) { return '<option value="' + esc(t.name) + '">'; }).join('');
  var byName = function (n) {
    var q = String(n).trim().toLowerCase();
    return teams.filter(function (t) { return t.name.toLowerCase() === q; })[0];
  };

  /* ---------- toss dropdown: always rebuilt from the current team names ---------- */
  function updateToss() {
    var n1 = $('t1Name').value.trim();
    var n2 = $('t2Name').value.trim();
    var sel = $('tossWinner');
    var old = sel.value;
    if (!n1 || !n2) {
      sel.innerHTML = '<option value="">Enter team names first</option>';
      return;
    }
    sel.innerHTML = '<option value="1">' + esc(n1) + '</option><option value="2">' + esc(n2) + '</option>';
    if (old === '1' || old === '2') sel.value = old;
  }

  function wire(nameId, shortId) {
    var el = $(nameId);
    ['input', 'change', 'keyup', 'blur', 'paste'].forEach(function (ev) {
      el.addEventListener(ev, function () { setTimeout(updateToss, 0); });
    });
    el.addEventListener('change', function () {
      var f = byName(el.value);
      if (f) $(shortId).value = f.short;
    });
    el.addEventListener('blur', function () {
      var s = $(shortId);
      if (!s.value) s.value = el.value.trim().slice(0, 3).toUpperCase();
    });
  }
  wire('t1Name', 't1Short');
  wire('t2Name', 't2Short');

  ['focus', 'mousedown', 'touchstart', 'click'].forEach(function (ev) {
    $('tossWinner').addEventListener(ev, updateToss);
  });
  updateToss();

  /* ---------- start scoring ---------- */
  $('matchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    updateToss();

    var f1 = byName($('t1Name').value);
    var f2 = byName($('t2Name').value);
    var team1 = { name: $('t1Name').value.trim(), short: $('t1Short').value.trim().toUpperCase(), players: f1 ? f1.players.slice() : [] };
    var team2 = { name: $('t2Name').value.trim(), short: $('t2Short').value.trim().toUpperCase(), players: f2 ? f2.players.slice() : [] };

    if (team1.name.toLowerCase() === team2.name.toLowerCase()) {
      alert('Team 1 and Team 2 must have different names.');
      return;
    }

    var tossWinner = $('tossWinner').value;
    var choice = $('tossChoice').value;
    if (!tossWinner) { alert('Please select who won the toss.'); return; }

    var tossTeam = tossWinner === '1' ? 1 : 2;
    var battingFirst = choice === 'bat' ? tossTeam : (tossTeam === 1 ? 2 : 1);

    var match = {
      id: 'm_' + Date.now(),
      tournamentId: tournament ? tournament.id : null,
      no: Number($('mNo').value),
      type: $('mType').value.trim(),
      team1: team1, team2: team2,
      overs: Number($('mOvers').value),
      players: Number($('mPlayers').value),
      venue: $('mVenue').value.trim(),
      date: $('mDate').value,
      toss: { winner: tossTeam, choice: choice },
      innings: 1,
      battingFirst: battingFirst,
      score: {
        1: { runs: 0, wickets: 0, balls: 0 },
        2: { runs: 0, wickets: 0, balls: 0 }
      }
    };

    try {
      localStorage.setItem('crickbd_current_match', JSON.stringify(match));
      var all = rd('crickbd_matches', []);
      all.push(match);
      localStorage.setItem('crickbd_matches', JSON.stringify(all));
    } catch (err) {
      alert('Could not save the match.');
      return;
    }
    window.location.href = 'controller.html';
  });
})();
