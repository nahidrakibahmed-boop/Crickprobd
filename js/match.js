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
  var ovs = function (b) { return Math.floor(b / 6) + '.' + (b % 6); };

  /* ---------- styles + boxes are added by this script if the page does not have them ---------- */
  if (!$('crickbdMatchStyle')) {
    var st = document.createElement('style');
    st.id = 'crickbdMatchStyle';
    st.textContent =
      '.pblock{background:var(--card);border:1.5px solid #9aa8d8;border-radius:14px;padding:12px}' +
      '.phead{display:flex;justify-content:space-between;align-items:center;font-weight:600}' +
      '.cnt{font-weight:700;color:var(--red)}.cnt.ok{color:var(--green)}' +
      '.padd{display:flex;gap:8px;margin-top:10px}.padd input{flex:1;min-width:0}' +
      '.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
      '.chipx{background:#e0e7ff;color:#0a1a4a;padding:6px 12px;border-radius:99px;font-size:14px;display:flex;gap:8px;align-items:center}' +
      '.chipx button{border:0;background:none;font-size:18px;color:#c1123c;padding:0}' +
      '.sbtn{border:0;border-radius:10px;padding:10px 14px;font:inherit;font-weight:600;color:#fff;background:#1d5fe0}' +
      '.sbtn.g{background:var(--green)}.sbtn.r{background:var(--red)}' +
      '.acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.muted{opacity:.7;font-size:14px}' +
      '.hist{margin-top:26px}.hrow{background:var(--card);border-radius:14px;padding:12px 14px;margin-top:10px;box-shadow:0 2px 10px #0001}' +
      '.empty{text-align:center;opacity:.6;padding:24px 0}' +
      '.lgrow{display:flex;align-items:center;gap:12px}.lgimg{width:64px;height:64px;object-fit:contain;border-radius:12px;background:#fff;border:1.5px solid #9aa8d8}';
    document.head.appendChild(st);
  }
  [1, 2].forEach(function (n) {
    var anchor = $('t' + n + 'Short');
    if (!anchor) return;
    var after = anchor.closest('label') || anchor;
    if (!$('cnt' + n)) {
      var box = document.createElement('div');
      box.className = 'pblock';
      box.innerHTML =
        '<div class="phead"><span>Team ' + n + ' Players</span><span class="cnt" id="cnt' + n + '">0/11</span></div>' +
        '<div class="padd"><input type="text" id="p' + n + 'In" placeholder="Player name (or many, separated by comma)" autocomplete="off">' +
        '<button type="button" class="sbtn g" id="p' + n + 'Add">Add</button></div>' +
        '<div class="chips" id="chips' + n + '"></div>';
      after.parentNode.insertBefore(box, after.nextSibling);
    }
    if (!$('logo' + n)) {
      var lg = document.createElement('label');
      lg.innerHTML = 'Team ' + n + ' Logo (optional)' +
        '<div class="lgrow"><input type="file" id="logo' + n + '" accept="image/*" style="flex:1;min-width:0">' +
        '<img id="logoImg' + n + '" class="lgimg" alt="" hidden></div>';
      after.parentNode.insertBefore(lg, after.nextSibling);
    }
  });
  if (!$('history')) {
    var form = $('matchForm');
    var sec = document.createElement('section');
    sec.className = 'hist';
    sec.innerHTML = '<h2 class="ptitle">Match History</h2><div id="history"></div>';
    form.parentNode.insertBefore(sec, form.nextSibling);
  }

  var tournament = rd('crickbd_current_tournament', null);
  var teams = rd('crickbd_teams', []);
  var squad = { 1: [], 2: [] };
  var logos = { 1: '', 2: '' };

  /* ---------- team logos (optional, shrunk so they stay light) ---------- */
  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, 240 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * s));
        c.height = Math.max(1, Math.round(img.height * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/webp', 0.9));
      };
      img.onerror = function () { alert('Could not read this image.'); };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function showLogo(n) {
    var im = $('logoImg' + n);
    if (logos[n]) { im.src = logos[n]; im.hidden = false; } else { im.hidden = true; }
  }
  [1, 2].forEach(function (n) {
    $('logo' + n).addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) { logos[n] = ''; showLogo(n); return; }
      shrink(f, function (d) { logos[n] = d; showLogo(n); });
    });
  });

  /* ---------- history (right below Start Scoring) ---------- */
  function statusOf(m) {
    var L = m.live;
    if (!L) return 'Not started';
    if (L.done) return m.result || 'Finished';
    var t = L.bat === 1 ? m.team1 : m.team2;
    return 'Live · ' + t.short + ' ' + L.runs + '-' + L.wkts + ' (' + ovs(L.balls) + ')';
  }

  function tourMatches() {
    var all = rd('crickbd_matches', []);
    if (tournament) all = all.filter(function (m) { return m.tournamentId === tournament.id; });
    return all.sort(function (a, b) { return (b.no || 0) - (a.no || 0); });
  }

  function drawHistory() {
    var list = tourMatches();
    $('history').innerHTML = list.length ? list.map(function (m) {
      var done = m.live && m.live.done;
      return '<div class="hrow"><div style="font-weight:600">Match ' + esc(m.no) + (m.type ? ' · ' + esc(m.type) : '') + ': ' +
        esc(m.team1.name) + ' vs ' + esc(m.team2.name) + '</div>' +
        '<div class="muted">' + esc(statusOf(m)) + (m.date ? ' · ' + esc(m.date) : '') + '</div>' +
        '<div class="acts"><button type="button" class="sbtn" data-open="' + esc(m.id) + '">' + (done ? 'View' : 'Continue') + '</button>' +
        '<button type="button" class="sbtn r" data-del="' + esc(m.id) + '">Delete</button></div></div>';
    }).join('') : '<div class="empty">No matches yet. Your matches will appear here.</div>';
  }

  $('history').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var all = rd('crickbd_matches', []);
    if (b.dataset.open) {
      var cur = rd('crickbd_current_match', null);
      var m = cur && cur.id === b.dataset.open ? cur : all.filter(function (x) { return x.id === b.dataset.open; })[0];
      if (!m) return;
      try {
        localStorage.setItem('crickbd_current_match', JSON.stringify(m));
        var t = rd('crickbd_tournaments', []).filter(function (x) { return x.id === m.tournamentId; })[0];
        if (t) localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
      } catch (err) { alert('Could not open the match.'); return; }
      location.href = 'controller.html';
    } else if (b.dataset.del) {
      if (!confirm('Delete this match? This cannot be undone.')) return;
      localStorage.setItem('crickbd_matches', JSON.stringify(all.filter(function (x) { return x.id !== b.dataset.del; })));
      var c2 = rd('crickbd_current_match', null);
      if (c2 && c2.id === b.dataset.del) localStorage.removeItem('crickbd_current_match');
      drawHistory();
      $('mNo').value = tourMatches().length + 1;
    }
  });

  /* ---------- defaults from the tournament ---------- */
  if (tournament) {
    $('tourBanner').textContent = tournament.name + (tournament.place ? ' · ' + tournament.place : '');
    $('mVenue').value = tournament.place || '';
    $('mOvers').value = tournament.format === 'T10' ? 10 : tournament.format === 'ODI' ? 50 : 20;
  }
  $('mNo').value = tourMatches().length + 1;
  $('mDate').value = new Date().toISOString().slice(0, 10);

  /* saved teams -> suggestions */
  var dl = $('teamList');
  if (dl) dl.innerHTML = teams.map(function (t) { return '<option value="' + esc(t.name) + '">'; }).join('');
  var byName = function (n) {
    var q = String(n).trim().toLowerCase();
    return teams.filter(function (t) { return t.name.toLowerCase() === q; })[0];
  };

  var need = function () { return Math.max(2, Number($('mPlayers').value) || 11); };

  /* ---------- player lists ---------- */
  function drawSquad(n) {
    var list = squad[n];
    $('chips' + n).innerHTML = list.map(function (p, j) {
      return '<span class="chipx">' + esc(p) + '<button type="button" data-rm="' + n + ',' + j + '" aria-label="Remove">×</button></span>';
    }).join('');
    var c = $('cnt' + n);
    c.textContent = list.length + '/' + need();
    c.className = 'cnt' + (list.length === need() ? ' ok' : '');
  }

  function addPlayers(n) {
    var inp = $('p' + n + 'In');
    var names = inp.value.split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
    var full = false;
    names.forEach(function (name) {
      if (squad[n].length >= need()) { full = true; return; }
      var dup = squad[n].some(function (p) { return p.toLowerCase() === name.toLowerCase(); });
      if (!dup) squad[n].push(name);
    });
    if (full) alert('Team ' + n + ' already has ' + need() + ' players.');
    inp.value = '';
    drawSquad(n);
    inp.focus();
  }

  [1, 2].forEach(function (n) {
    $('p' + n + 'Add').addEventListener('click', function () { addPlayers(n); });
    $('p' + n + 'In').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addPlayers(n); }
    });
    $('chips' + n).addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      squad[n].splice(Number(b.dataset.rm.split(',')[1]), 1);
      drawSquad(n);
    });
  });
  $('mPlayers').addEventListener('input', function () { drawSquad(1); drawSquad(2); });

  /* ---------- toss dropdown ---------- */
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

  function wire(n) {
    var el = $('t' + n + 'Name');
    ['input', 'change', 'keyup', 'blur', 'paste'].forEach(function (ev) {
      el.addEventListener(ev, function () { setTimeout(updateToss, 0); });
    });
    el.addEventListener('change', function () {
      var f = byName(el.value);
      if (f) {
        $('t' + n + 'Short').value = f.short;
        if (!squad[n].length) { squad[n] = f.players.slice(0, need()); drawSquad(n); }
        if (!logos[n] && f.logo) { logos[n] = f.logo; showLogo(n); }
      }
    });
    el.addEventListener('blur', function () {
      var s = $('t' + n + 'Short');
      if (!s.value) s.value = el.value.trim().slice(0, 3).toUpperCase();
    });
  }
  wire(1);
  wire(2);

  ['focus', 'mousedown', 'touchstart', 'click'].forEach(function (ev) {
    $('tossWinner').addEventListener(ev, updateToss);
  });
  updateToss();
  drawSquad(1);
  drawSquad(2);
  drawHistory();

  /* ---------- start scoring ---------- */
  $('matchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    updateToss();

    var team1 = { name: $('t1Name').value.trim(), short: $('t1Short').value.trim().toUpperCase(), players: squad[1].slice(), logo: logos[1] };
    var team2 = { name: $('t2Name').value.trim(), short: $('t2Short').value.trim().toUpperCase(), players: squad[2].slice(), logo: logos[2] };

    if (team1.name.toLowerCase() === team2.name.toLowerCase()) {
      alert('Team 1 and Team 2 must have different names.');
      return;
    }
    var k = need();
    if (team1.players.length !== k) { alert('Team 1 needs exactly ' + k + ' players (now ' + team1.players.length + ').'); return; }
    if (team2.players.length !== k) { alert('Team 2 needs exactly ' + k + ' players (now ' + team2.players.length + ').'); return; }

    var low = team1.players.map(function (p) { return p.toLowerCase(); });
    var same = team2.players.filter(function (p) { return low.indexOf(p.toLowerCase()) > -1; });
    if (same.length) { alert('Dui team e same naam: ' + same.join(', ') + '. Alada kore likhun.'); return; }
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
      players: k,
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
      /* remember the teams, their players and logos for next time */
      var saved = rd('crickbd_teams', []);
      [team1, team2].forEach(function (t) {
        var f = saved.filter(function (x) { return x.name.toLowerCase() === t.name.toLowerCase(); })[0];
        if (f) { f.short = t.short; f.players = t.players.slice(); if (t.logo) f.logo = t.logo; }
        else saved.push({ id: 'tm_' + Date.now() + Math.floor(Math.random() * 1000), name: t.name, short: t.short, players: t.players.slice(), logo: t.logo || '' });
      });
      localStorage.setItem('crickbd_teams', JSON.stringify(saved));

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
