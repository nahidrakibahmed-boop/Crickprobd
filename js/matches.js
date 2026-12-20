(function () {
  var CB = window.CB;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rd = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var ovs = function (b) { return Math.floor(b / 6) + '.' + (b % 6); };

  function status(m) {
    var L = m.live;
    if (!L) return 'Not started';
    if (L.done) return m.result || 'Finished';
    var t = L.bat === 1 ? m.team1 : m.team2;
    return 'In progress · ' + t.short + ' ' + L.runs + '-' + L.wkts + ' (' + ovs(L.balls) + ')';
  }

  function render() {
    var all = rd('crickbd_matches', []).slice().reverse();
    var tours = rd('crickbd_tournaments', []);
    if (!all.length) { $('list').innerHTML = '<div class="empty">No matches yet. Tap “New Match”.</div>'; return; }
    $('list').innerHTML = all.map(function (m) {
      var tn = tours.filter(function (t) { return t.id === m.tournamentId; })[0];
      return '<div class="card"><h3>' + esc(m.team1.name) + ' vs ' + esc(m.team2.name) + '</h3>' +
        '<div class="muted">Match ' + esc(m.no) + (m.type ? ' · ' + esc(m.type) : '') + (tn ? ' · ' + esc(tn.name) : '') + ' · ' + esc(m.date || '') + '</div>' +
        '<div style="margin-top:6px;font-weight:600">' + esc(status(m)) + '</div>' +
        '<div class="acts"><button class="sbtn" data-open="' + esc(m.id) + '">' + (m.live && m.live.done ? 'View' : 'Continue Scoring') + '</button>' +
        '<button class="sbtn d" data-edit="' + esc(m.id) + '">✎ Edit</button>' +
        '<button class="sbtn r" data-del="' + esc(m.id) + '">Delete</button></div></div>';
    }).join('');
  }

  $('list').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.open) { CB.openMatch(b.dataset.open); }
    else if (b.dataset.edit) { CB.editMatch(b.dataset.edit, render); }
    else if (b.dataset.del) {
      if (!confirm('Delete this match? This cannot be undone.')) return;
      var rest = rd('crickbd_matches', []).filter(function (x) { return x.id !== b.dataset.del; });
      localStorage.setItem('crickbd_matches', JSON.stringify(rest));
      var cur = rd('crickbd_current_match', null);
      if (cur && cur.id === b.dataset.del) localStorage.removeItem('crickbd_current_match');
      render();
    }
  });

  /* ---------- backup ---------- */
  $('bExport').addEventListener('click', function () {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k.indexOf('crickbd_') === 0 && k !== 'crickbd_room') data[k] = localStorage.getItem(k);
    }
    var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'crickbd-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });

  $('bImport').addEventListener('click', function () { $('fImport').click(); });
  $('fImport').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var data = JSON.parse(r.result);
        var keys = Object.keys(data).filter(function (k) { return k.indexOf('crickbd_') === 0 && k !== 'crickbd_room'; });
        if (!keys.length) throw new Error('empty');
        if (!confirm('Restore ' + keys.length + ' items? Current data will be replaced.')) return;
        keys.forEach(function (k) { localStorage.setItem(k, data[k]); });
        alert('Backup restored.');
        location.reload();
      } catch (err) { alert('This is not a valid CrickBD backup file.'); }
    };
    r.readAsText(f);
    $('fImport').value = '';
  });

  render();
})();
