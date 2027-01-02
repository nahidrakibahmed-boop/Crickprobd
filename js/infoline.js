/* Info line: pick up to 3 items (all themes) */
(function () {
  'use strict';
  const ITEMS = {
    tour: 'Tour name', match: 'Match no / venue', toss: 'Toss', crr: 'CRR', need: 'Need run', rrr: 'Required rate',
    target: 'Target', proj: 'Projected score', pship: 'Partnership', extras: 'Extras', lastw: 'Last wicket', bound: '4s / 6s', custom: 'Custom text'
  };
  const rate = (r, b) => (b > 0 ? (r * 6 / b).toFixed(2) : '0.00');

  window.cbInfo = function (m, L, ov) {
    if (!m.info || !m.info.length || L.done) return '';
    const team = (n) => (n === 2 ? m.team2 : m.team1);
    const left = m.overs * 6 - L.balls, need = Math.max((L.target || 0) - L.runs, 0), chase = L.inn === 2;
    const now = L.out.filter((x) => x.inn === L.inn);
    const all = now.concat([L.striker, L.non].filter(Boolean));
    const value = (k) => {
      if (k === 'tour') { const t = JSON.parse(localStorage.getItem('crickbd_tournaments') || '[]').find((x) => x.id === m.tournamentId); return t ? t.name : 'CrickBD'; }
      if (k === 'match') return (m.type || 'Match ' + m.no) + (m.venue ? ', ' + m.venue : '');
      if (k === 'toss') return team(m.toss.winner).short + ' won toss, chose to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl');
      if (k === 'crr') return 'CRR ' + rate(L.runs, L.balls);
      if (k === 'need') return chase ? 'Need ' + need + ' from ' + left : '';
      if (k === 'rrr') return chase && left > 0 ? 'RRR ' + rate(need, left) : '';
      if (k === 'target') return chase ? 'Target ' + L.target : '';
      if (k === 'proj') return !chase && L.balls ? 'Projected ' + Math.round(L.runs * m.overs * 6 / L.balls) : '';
      if (k === 'pship') return 'Partnership ' + L.pr + ' (' + L.pb + ')';
      if (k === 'extras') return 'Extras ' + L.extras;
      if (k === 'lastw') { const o = now[now.length - 1]; return o ? 'Last wkt ' + o.name + ' ' + o.r + ' (' + o.b + ')' : ''; }
      if (k === 'bound') return '4s ' + all.reduce((a, p) => a + (p.f || 0), 0) + ' / 6s ' + all.reduce((a, p) => a + (p.s || 0), 0);
      return (ov && ov.custom) || '';
    };
    const parts = m.info.map(value).filter(Boolean);
    const cb = document.getElementById('cb');
    /* themes 5 and 6 have a small slot: show one item at a time */
    if (cb && /th[56]/.test(cb.className)) return parts[Math.floor(Date.now() / 3000) % (parts.length || 1)] || '';
    return parts.join('  ·  ');
  };

  if (document.getElementById('stage')) setInterval(() => {
    const cb = document.getElementById('cb'), m = JSON.parse(localStorage.getItem('crickbd_current_match') || 'null');
    if (!cb || !/th[56]/.test(cb.className) || !m || !m.live) return;
    const el = cb.querySelector(cb.classList.contains('th6') ? '[data-e="runS"]' : '[data-e="infoT"]');
    const text = window.cbInfo(m, m.live, JSON.parse(localStorage.getItem('crickbd_overlay') || '{}'));
    if (el && text && el.textContent !== text) el.textContent = text;
  }, 500);

  /* ---------- settings on the scoring page ---------- */
  const main = document.querySelector('main.bd');
  if (!main || typeof m === 'undefined' || !m) return;
  if (!m.info) {
    const saved = JSON.parse(localStorage.getItem('cb_info') || '[]');
    if (saved.length) { m.info = saved; save(); }
  }
  const box = document.createElement('section');
  box.className = 'card';
  box.style.cssText = 'margin:16px;padding:16px';
  box.innerHTML = '<b>Info line e ki dekhabo (sorboccho 3 ta)</b>';
  let chosen = (m.info || []).slice();
  Object.keys(ITEMS).forEach((k) => {
    const row = document.createElement('label');
    row.style.cssText = 'display:flex;gap:10px;align-items:center;padding:9px 0';
    const c = document.createElement('input');
    c.type = 'checkbox'; c.checked = chosen.indexOf(k) > -1;
    c.onchange = () => {
      if (c.checked && chosen.length >= 3) { c.checked = false; alert('3 tar beshi na. Age ekta tuli din.'); return; }
      chosen = c.checked ? chosen.concat(k) : chosen.filter((x) => x !== k);
      m.info = chosen.slice(); localStorage.setItem('cb_info', JSON.stringify(m.info)); save();
    };
    row.append(c, ITEMS[k]);
    box.appendChild(row);
  });
  main.appendChild(box);
})();
