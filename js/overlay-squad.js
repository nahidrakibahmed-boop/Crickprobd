/* Squad / Team 1 / Team 2 graphics with player names. Loaded after overlay.js */
(function () {
  const orig = window.build;
  if (typeof orig !== 'function') return;

  function names(tm) {
    const p = tm.players || [];
    if (!p.length) return '<div class="mid" style="margin:0">No players added</div>';
    return '<ol style="margin:0;padding:0;list-style:none;font-size:34px;line-height:1.5;font-weight:600;text-transform:uppercase">' +
      p.map((n, i) => '<li><span style="color:var(--acc);display:inline-block;width:52px">' + (i + 1) + '</span>' + esc(n) + '</li>').join('') + '</ol>';
  }
  const head = (tm) => '<div style="font:700 56px/1.1 \'Barlow Condensed\',sans-serif;letter-spacing:3px;text-transform:uppercase;color:var(--acc2);border-bottom:3px solid var(--acc2);margin-bottom:12px">' + esc(tm.name) + '</div>';

  window.build = function (k, m, ov, t) {
    if (k === 'team1' || k === 'team2') {
      const tm = k === 'team2' ? m.team2 : m.team1;
      return ['panel', 'Playing XI · ' + esc(tm.short), names(tm)];
    }
    if (k === 'squad') {
      return ['panel', 'Squads',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:50px"><div>' + head(m.team1) + names(m.team1) + '</div><div>' + head(m.team2) + names(m.team2) + '</div></div>'];
    }
    return orig(k, m, ov, t);
  };

  lastRaw = '';   // force a redraw with the new builder
})();
