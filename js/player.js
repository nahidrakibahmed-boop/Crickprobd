const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const ovs = (b) => Math.floor(b / 6) + '.' + (b % 6);

function collect() {
  const P = {};
  const get = (n) => P[n] || (P[n] = { name: n, team: '', mt: new Set(), inn: 0, r: 0, b: 0, f: 0, s: 0, hs: 0, bb: 0, br: 0, w: 0 });
  const bat = (p, id) => { const o = get(p.name); o.mt.add(id); o.inn++; o.r += p.r; o.b += p.b; o.f += p.f || 0; o.s += p.s || 0; if (p.r > o.hs) o.hs = p.r; };
  const bowl = (p, id) => { const o = get(p.name); o.mt.add(id); o.bb += p.b; o.br += p.r; o.w += p.w; };

  rd('crickbd_matches', []).forEach((x) => {
    (x.archive || []).forEach((a) => { a.bats.forEach((p) => bat(p, x.id)); a.bowls.forEach((p) => bowl(p, x.id)); });
    const L = x.live;
    if (L && !L.done) {
      (L.out || []).filter((o) => o.inn === L.inn).concat([L.striker, L.non].filter(Boolean)).forEach((p) => bat(p, x.id));
      Object.values(L.bowlers || {}).forEach((p) => bowl(p, x.id));
    }
  });
  rd('crickbd_teams', []).forEach((t) => t.players.forEach((n) => { get(n).team = t.name; }));
  return P;
}

let P = collect();

function card(p) {
  const sr = p.b ? ((p.r * 100) / p.b).toFixed(1) : '0.0';
  const eco = p.bb ? (p.br / (p.bb / 6)).toFixed(2) : '-';
  const cell = (v, l) => '<div><b>' + v + '</b><small>' + l + '</small></div>';
  return '<div class="card"><h3>' + esc(p.name) + '</h3><div class="muted">' + esc(p.team || 'No team') + '</div>' +
    '<div class="statgrid">' + cell(p.mt.size, 'Matches') + cell(p.r, 'Runs') + cell(p.hs, 'Highest') +
    cell(p.b, 'Balls') + cell(sr, 'Strike Rate') + cell(p.inn, 'Innings') +
    cell(p.f, 'Fours') + cell(p.s, 'Sixes') + cell(p.w, 'Wickets') +
    cell(ovs(p.bb), 'Overs') + cell(p.br, 'Runs Given') + cell(eco, 'Economy') + '</div></div>';
}

function render() {
  const q = $('q').value.trim().toLowerCase();
  const list = Object.values(P).filter((p) => !q || p.name.toLowerCase().indexOf(q) > -1).sort((a, b) => b.r - a.r || b.w - a.w);
  $('list').innerHTML = list.length
    ? list.map((p) => '<button class="pitem" data-n="' + esc(p.name) + '"><span>' + esc(p.name) + '</span><b>' + p.r + ' runs · ' + p.w + ' wkts</b></button>').join('')
    : '<div class="empty">No players yet. Add teams and score a match.</div>';
}

$('q').addEventListener('input', render);
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('.pitem');
  if (!b) return;
  const p = P[b.dataset.n];
  if (p) { $('detail').innerHTML = card(p); window.scrollTo(0, 0); }
});
render();
