/* Matches page: search, filter, caps, fixtures, scorecard, duplicate, Excel (CSV) */
(function () {
  'use strict';
  const rd = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const ov = (b) => Math.floor(b / 6) + '.' + (b % 6);
  const list = document.getElementById('list');
  const el = (tag, css, text) => { const e = document.createElement(tag); e.style.cssText = css || ''; if (text) e.textContent = text; return e; };
  const field = 'width:100%;box-sizing:border-box;padding:12px;margin-bottom:8px;border-radius:12px;font-size:15px';

  function innings(m) {
    const L = m.live, a = (m.archive || []).slice();
    if (L && !L.done) a.push({ bat: L.bat, bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers || {}) });
    return a;
  }
  const tn = (m, n) => (n === 1 ? m.team1 : m.team2).name;

  function rows(m) {
    const out = [[m.team1.name + ' vs ' + m.team2.name], [m.result || 'Not finished']];
    innings(m).forEach((i) => {
      const L = m.live, s = L && !L.done && i.bat === L.bat ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : m.score[i.bat];
      out.push([], [tn(m, i.bat), s ? s.runs + '-' + s.wickets : '', s ? ov(s.balls) + ' ov' : ''], ['Batter', 'R', 'B', '4s', '6s', 'Out']);
      i.bats.forEach((p) => {
        const o = (i.outs || []).find((x) => x.name === p.name);
        out.push([p.name, p.r, p.b, p.f || 0, p.s || 0, o ? o.how : 'not out']);
      });
      out.push(['Bowler', 'Overs', 'Runs', 'Wkts']);
      i.bowls.forEach((p) => out.push([p.name, ov(p.b), p.r, p.w]));
    });
    return out;
  }

  function popup(title, lines) {
    const w = el('div', 'position:fixed;inset:0;z-index:999;overflow:auto;background:#060d26;color:#fff;padding:16px');
    const x = el('button', 'padding:10px 18px;border-radius:12px', '✕ Close');
    x.onclick = () => w.remove();
    w.append(x, el('h3', '', title), el('pre', 'white-space:pre-wrap;font:14px/1.7 monospace', lines.join('\n')));
    document.body.appendChild(w);
  }

  function csv(m) {
    const cell = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows(m).map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'scorecard-' + m.id + '.csv';
    a.click();
  }

  function duplicate(m) {
    if (!confirm('Make a new match with the same teams?')) return;
    const n = JSON.parse(JSON.stringify(m));
    ['live', 'archive', 'ovHist', 'result', 'winner'].forEach((k) => delete n[k]);
    n.id = 'm_' + Date.now(); n.no = m.no + ' (copy)'; n.score = { 1: null, 2: null };
    localStorage.setItem('crickbd_matches', JSON.stringify(rd('crickbd_matches').concat(n)));
    location.reload();
  }

  function caps() {
    const run = {}, wk = {};
    rd('crickbd_matches').forEach((m) => innings(m).forEach((i) => {
      i.bats.forEach((p) => { run[p.name] = (run[p.name] || 0) + p.r; });
      i.bowls.forEach((p) => { wk[p.name] = (wk[p.name] || 0) + p.w; });
    }));
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10).map((e, i) => (i + 1) + '. ' + e[0] + '  ' + e[1]);
    popup('All matches', ['🟠 Orange Cap (runs)', ...top(run), '', '🟣 Purple Cap (wickets)', ...top(wk)]);
  }

  function fixtures() {
    const typed = prompt('Team names, separated by commas', rd('crickbd_teams').map((t) => t.name).join(', '));
    if (!typed) return;
    const t = typed.split(',').map((s) => s.trim()).filter(Boolean);
    if (t.length < 2) return alert('Need at least 2 teams.');
    if (t.length % 2) t.push(null);
    const out = [];
    for (let r = 1; r < t.length; r++) {
      out.push('Round ' + r);
      for (let i = 0; i < t.length / 2; i++) { const a = t[i], b = t[t.length - 1 - i]; if (a && b) out.push('  ' + a + ' vs ' + b); }
      t.splice(1, 0, t.pop());
    }
    popup('Fixtures', out);
  }

  const bar = el('div');
  const q = el('input', field); q.placeholder = 'Search team or match';
  const f = el('select', field);
  ['All', 'Running', 'Finished', 'Not started'].forEach((s) => f.add(new Option(s)));
  const b1 = el('button', field, 'Orange / Purple Cap'), b2 = el('button', field, 'Fixture Generator');
  b1.onclick = caps; b2.onclick = fixtures;
  bar.append(q, f, b1, b2);
  list.before(bar);

  function refresh() {
    const all = rd('crickbd_matches');
    Array.from(list.children).forEach((c) => {
      const open = c.querySelector('[data-open]');
      const m = open && all.find((x) => String(x.id) === open.dataset.open);
      if (!m) return;
      const state = !m.live ? 'Not started' : m.live.done ? 'Finished' : 'Running';
      c.style.display = c.querySelector('h3').textContent.concat(' ', c.querySelector('.muted').textContent).toLowerCase().includes(q.value.toLowerCase()) && (f.value === 'All' || f.value === state) ? '' : 'none';
      if (c.querySelector('.mx')) return;
      const row = el('div'); row.className = 'acts mx';
      [['Scorecard', () => popup('Scorecard', rows(m).map((r) => r.join('  ')))], ['Excel', () => csv(m)], ['Duplicate', () => duplicate(m)]].forEach(([name, fn]) => {
        const b = el('button', '', name); b.className = 'sbtn d'; b.onclick = fn; row.appendChild(b);
      });
      c.appendChild(row);
    });
  }
  q.oninput = f.onchange = refresh;
  new MutationObserver(refresh).observe(list, { childList: true });
  refresh();
})();
