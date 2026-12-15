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
  var logoData = '';

  /* logo preview */
  $('tLogo').addEventListener('change', function () {
    var file = this.files && this.files[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      alert('Logo is too large. Please choose an image under 300 KB.');
      this.value = '';
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      logoData = reader.result;
      $('logoPreview').src = logoData;
      $('logoPreview').hidden = false;
    };
    reader.readAsDataURL(file);
  });

  /* create tournament */
  $('tourForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = {
      id: 't_' + Date.now(),
      name: $('tName').value.trim(),
      place: $('tPlace').value.trim(),
      organizer: $('tOrganizer').value.trim(),
      sponsor: $('tSponsor').value.trim(),
      start: $('tStart').value,
      end: $('tEnd').value,
      format: $('tFormat').value,
      teams: Number($('tTeams').value) || 8,
      logo: logoData
    };
    if (!t.name) { alert('Please enter the tournament name.'); return; }

    try {
      localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
      var all = rd('crickbd_tournaments', []);
      all.push(t);
      localStorage.setItem('crickbd_tournaments', JSON.stringify(all));
    } catch (err) {
      alert('Could not save. Try without a logo or a smaller logo.');
      return;
    }
    location.href = 'match.html';
  });

  /* ---------- history: tournaments and their matches ---------- */
  function statusOf(m) {
    var L = m.live;
    if (!L) return 'Not started';
    if (L.done) return m.result || 'Finished';
    var t = L.bat === 1 ? m.team1 : m.team2;
    return 'Live · ' + t.short + ' ' + L.runs + '-' + L.wkts + ' (' + ovs(L.balls) + ')';
  }

  function drawSaved() {
    var tours = rd('crickbd_tournaments', []).slice().reverse();
    var matches = rd('crickbd_matches', []);
    if (!tours.length) { $('saved').innerHTML = '<div class="empty">No tournaments yet.</div>'; return; }

    $('saved').innerHTML = tours.map(function (t) {
      var ms = matches.filter(function (m) { return m.tournamentId === t.id; })
                      .sort(function (a, b) { return (a.no || 0) - (b.no || 0); });
      var rows = ms.length ? ms.map(function (m) {
        var done = m.live && m.live.done;
        return '<div style="background:var(--bg);border-radius:12px;padding:10px 12px;margin-top:8px">' +
          '<div style="font-weight:600">Match ' + esc(m.no) + (m.type ? ' · ' + esc(m.type) : '') + ': ' + esc(m.team1.name) + ' vs ' + esc(m.team2.name) + '</div>' +
          '<div class="muted">' + esc(statusOf(m)) + (m.date ? ' · ' + esc(m.date) : '') + '</div>' +
          '<div class="acts" style="margin-top:8px"><button type="button" class="sbtn" data-open="' + esc(m.id) + '">' + (done ? 'View' : 'Continue') + '</button></div></div>';
      }).join('') : '<div class="muted" style="margin-top:8px">No matches created yet.</div>';

      return '<div class="card"><h3>' + esc(t.name) + '</h3>' +
        '<div class="muted">' + esc(t.place || '') + (t.format ? ' · ' + esc(t.format) : '') + (t.sponsor ? ' · ' + esc(t.sponsor) : '') + '</div>' +
        '<div style="margin-top:8px;font-weight:600">Matches (' + ms.length + ')</div>' + rows +
        '<div class="acts"><button type="button" class="sbtn g" data-use="' + esc(t.id) + '">+ New Match</button>' +
        '<button type="button" class="sbtn r" data-del="' + esc(t.id) + '">Delete</button></div></div>';
    }).join('');
  }

  $('saved').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var tours = rd('crickbd_tournaments', []);
    var matches = rd('crickbd_matches', []);

    if (b.dataset.use) {
      var t = tours.filter(function (x) { return x.id === b.dataset.use; })[0];
      if (!t) return;
      localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
      location.href = 'match.html';

    } else if (b.dataset.open) {
      var cur = rd('crickbd_current_match', null);
      var m = cur && cur.id === b.dataset.open ? cur : matches.filter(function (x) { return x.id === b.dataset.open; })[0];
      if (!m) return;
      var tt = tours.filter(function (x) { return x.id === m.tournamentId; })[0];
      try {
        localStorage.setItem('crickbd_current_match', JSON.stringify(m));
        if (tt) localStorage.setItem('crickbd_current_tournament', JSON.stringify(tt));
      } catch (err) { alert('Could not open the match.'); return; }
      location.href = 'controller.html';

    } else if (b.dataset.del) {
      var n = matches.filter(function (x) { return x.tournamentId === b.dataset.del; }).length;
      if (!confirm('Delete this tournament' + (n ? ' and its ' + n + ' match(es)' : '') + '? This cannot be undone.')) return;
      localStorage.setItem('crickbd_tournaments', JSON.stringify(tours.filter(function (x) { return x.id !== b.dataset.del; })));
      localStorage.setItem('crickbd_matches', JSON.stringify(matches.filter(function (x) { return x.tournamentId !== b.dataset.del; })));
      var ct = rd('crickbd_current_tournament', null);
      if (ct && ct.id === b.dataset.del) localStorage.removeItem('crickbd_current_tournament');
      drawSaved();
    }
  });

  drawSaved();
})();
