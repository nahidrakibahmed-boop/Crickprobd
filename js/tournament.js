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

  /* saved tournaments list */
  function drawSaved() {
    var all = rd('crickbd_tournaments', []).slice().reverse();
    if (!all.length) { $('saved').innerHTML = '<div class="empty">No tournaments yet.</div>'; return; }
    $('saved').innerHTML = all.map(function (t) {
      return '<div class="card"><h3>' + esc(t.name) + '</h3>' +
        '<div class="muted">' + esc(t.place || '') + (t.format ? ' · ' + esc(t.format) : '') + (t.sponsor ? ' · ' + esc(t.sponsor) : '') + '</div>' +
        '<div class="acts"><button type="button" class="sbtn g" data-use="' + esc(t.id) + '">Use</button>' +
        '<button type="button" class="sbtn r" data-del="' + esc(t.id) + '">Delete</button></div></div>';
    }).join('');
  }

  $('saved').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var all = rd('crickbd_tournaments', []);
    if (b.dataset.use) {
      var t = all.filter(function (x) { return x.id === b.dataset.use; })[0];
      if (!t) return;
      localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
      location.href = 'match.html';
    } else if (b.dataset.del) {
      if (!confirm('Delete this tournament?')) return;
      localStorage.setItem('crickbd_tournaments', JSON.stringify(all.filter(function (x) { return x.id !== b.dataset.del; })));
      drawSaved();
    }
  });

  drawSaved();
})();
