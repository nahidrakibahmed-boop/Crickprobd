const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const ovs = (b) => Math.floor(b / 6) + '.' + (b % 6);

function status(m) {
  const L = m.live;
  if (!L) return 'Not started';
  if (L.done) return m.result || 'Finished';
  const t = L.bat === 1 ? m.team1 : m.team2;
  return 'In progress · ' + t.short + ' ' + L.runs + '-' + L.wkts + ' (' + ovs(L.balls) + ')';
}

function render() {
  const all = rd('crickbd_matches', []).slice().reverse();
  const tours = rd('crickbd_tournaments', []);
  if (!all.length) { $('list').innerHTML = '<div class="empty">No matches yet. Tap “New Match”.</div>'; return; }
  $('list').innerHTML = all.map((m) => {
    const tn = tours.find((t) => t.id === m.tournamentId);
    return '<div class="card"><h3>' + esc(m.team1.name) + ' vs ' + esc(m.team2.name) + '</h3>' +
      '<div class="muted">Match ' + m.no + (m.type ? ' · ' + esc(m.type) : '') + (tn ? ' · ' + esc(tn.name) : '') + ' · ' + esc(m.date || '') + '</div>' +
      '<div style="margin-top:6px;font-weight:600">' + esc(status(m)) + '</div>' +
      '<div class="acts"><button class="sbtn" data-open="' + esc(m.id) + '">' + (m.live && m.live.done ? 'View' : 'Continue Scoring') + '</button>' +
      '<button class="sbtn r" data-del="' + esc(m.id) + '">Delete</button></div></div>';
  }).join('');
}

$('list').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const all = rd('crickbd_matches', []);
  if (b.dataset.open) {
    const cur = rd('crickbd_current_match', null);
    const m = cur && cur.id === b.dataset.open ? cur : all.find((x) => x.id === b.dataset.open);
    if (!m) return;
    try {
      localStorage.setItem('crickbd_current_match', JSON.stringify(m));
      const t = rd('crickbd_tournaments', []).find((x) => x.id === m.tournamentId);
      if (t) localStorage.setItem('crickbd_current_tournament', JSON.stringify(t));
    } catch (err) { alert('Could not open the match.'); return; }
    location.href = 'controller.html';
  } else if (b.dataset.del) {
    if (!confirm('Delete this match? This cannot be undone.')) return;
    const rest = all.filter((x) => x.id !== b.dataset.del);
    localStorage.setItem('crickbd_matches', JSON.stringify(rest));
    const cur = rd('crickbd_current_match', null);
    if (cur && cur.id === b.dataset.del) localStorage.removeItem('crickbd_current_match');
    render();
  }
});

/* ---------- backup ---------- */
$('bExport').addEventListener('click', () => {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.indexOf('crickbd_') === 0 && k !== 'crickbd_room') data[k] = localStorage.getItem(k);
  }
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'crickbd-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});

$('bImport').addEventListener('click', () => $('fImport').click());
$('fImport').addEventListener('change', () => {
  const f = $('fImport').files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      const keys = Object.keys(data).filter((k) => k.indexOf('crickbd_') === 0 && k !== 'crickbd_room');
      if (!keys.length) throw new Error('empty');
      if (!confirm('Restore ' + keys.length + ' items? Current data will be replaced.')) return;
      keys.forEach((k) => localStorage.setItem(k, data[k]));
      alert('Backup restored.');
      location.reload();
    } catch (err) { alert('This is not a valid CrickBD backup file.'); }
  };
  r.readAsText(f);
  $('fImport').value = '';
});

render();
