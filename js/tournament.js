(function () {
  var $ = function (id) { return document.getElementById(id); };
  var rd = function (k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  };
  var logoData = '';

  $('tLogo').addEventListener('change', function () {
    var file = this.files && this.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, 240 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * s));
        c.height = Math.max(1, Math.round(img.height * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        logoData = c.toDataURL('image/webp', 0.9);
        $('logoPreview').src = logoData;
        $('logoPreview').hidden = false;
      };
      img.onerror = function () { alert('Could not read this image.'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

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
      logo: logoData,
      teamList: []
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
    location.href = 'tournament-view.html?id=' + encodeURIComponent(t.id);
  });
})();
