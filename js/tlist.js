(function () {
  var C = window.CB;
  var ts = C.rd('crickbd_tournaments', []).slice().reverse();
  var ms = C.rd('crickbd_matches', []);
  C.$('cnt').textContent = ts.length + (ts.length === 1 ? ' tournament' : ' tournaments') + ' · tap one to see everything';
  C.$('list').innerHTML = ts.length
    ? ts.map(function (t) { return C.tcard(t, ms); }).join('')
    : '<div class="emp">No tournaments yet.<br><a class="ub g" href="tournament-new.html">+ Create Tournament</a></div>';
})();
