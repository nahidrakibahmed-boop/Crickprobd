const $ = (id) => document.getElementById(id);
let m = null;
let L = null;

try { m = JSON.parse(localStorage.getItem('crickbd_current_match')); } catch (e) {}

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ovs = (b) => Math.floor(b / 6) + '.' + (b % 6);
const team = (n) => (n === 1 ? m.team1 : m.team2);
const ask = (label, def) => (prompt(label, def) || def).trim();
const newBat = (name) => ({ name, r: 0, b: 0, f: 0, s: 0 });
const bw = () => L.bowlers[L.bowler];
const wagonOn = () => {
  try { return !!JSON.parse(localStorage.getItem('crickbd_overlay')).wagon; } catch (e) { return false; }
};

function setBowler(name) {
  if (!L.bowlers[name]) L.bowlers[name] = { name, b: 0, r: 0, w: 0 };
  L.bowler = name;
}

function save() {
  m.live = L;
  try {
    localStorage.setItem('crickbd_current_match', JSON.stringify(m));
    // keep a copy (without undo history) in the matches list for tournament stats
    const copy = JSON.parse(JSON.stringify(m));
    if (copy.live) copy.live.history = [];
    const all = JSON.parse(localStorage.getItem('crickbd_matches') || '[]');
    const i = all.findIndex((x) => x.id === m.id);
    if (i >= 0) all[i] = copy; else all.push(copy);
    localStorage.setItem('crickbd_matches', JSON.stringify(all));
  } catch (e) {
    alert('Could not save the match data.');
  }
}

/* ---------- setup ---------- */
function start() {
  if (!m.live) {
    const bat = m.battingFirst;
    m.live = {
      inn: 1, bat, bowl: bat === 1 ? 2 : 1,
      runs: 0, wkts: 0, balls: 0, extras: 0, target: null,
      striker: null, non: null, bowler: null, bowlers: {},
      over: [], out: [], history: [], done: false
    };
  }
  L = m.live;
  L.ovr = L.ovr || {}; L.pr = L.pr || 0; L.pb = L.pb || 0; L.wag = L.wag || [];
  L.out = L.out || []; L.history = L.history || [];
  render();
  bindEvents();
  setTimeout(() => {
    ensurePlayers();
    save();
    render();
  }, 100);
}

function ensurePlayers() {
  if (!L.striker) L.striker = newBat(ask('Striker name', 'Batter 1'));
  if (!L.non) L.non = newBat(ask('Non-striker name', 'Batter 2'));
  if (!L.bowler) setBowler(ask('Bowler name', 'Bowler 1'));
}

/* ---------- undo support ---------- */
function snap() {
  const { history, ...rest } = L;
  L.history.push(JSON.stringify(rest));
  if (L.history.length > 200) L.history.shift();
}

function undo() {
  if (!L.history.length) { alert('Nothing to undo.'); return; }
  const h = L.history;
  const prev = JSON.parse(h.pop());
  L = Object.assign({}, prev, { history: h });
  save();
  render();
}

/* ---------- how a batter got out ---------- */
function dismissal(bowlerName) {
  const c = (prompt('How out?\n1 Bowled\n2 Caught\n3 LBW\n4 Run out\n5 Stumped\n6 Other (retired out etc.)', '1') || '1').trim();
  const types = { '1': 'bowled', '2': 'caught', '3': 'lbw', '4': 'runout', '5': 'stumped', '6': 'other' };
  const how = types[c] || 'other';
  let fielder = '';
  if (how === 'caught' || how === 'runout' || how === 'stumped') {
    const q = how === 'caught' ? 'Catch taken by' : how === 'runout' ? 'Run out by' : 'Stumped by (keeper)';
    fielder = (prompt(q + ' (leave empty if unknown)', '') || '').trim();
    if (how === 'caught' && !fielder) fielder = bowlerName;
  }
  return { how, fielder };
}

/* ---------- scoring ---------- */
function ball(runs, extra, wicket) {
  if (L.done) { alert('This match is finished.'); return; }
  ensurePlayers();
  snap();

  const s = L.striker;
  const b = bw();
  let total = runs, legal = true, label = String(runs);

  if (extra === 'wd') {
    total = runs + 1; legal = false;
    b.r += total; L.extras += total;
    label = 'Wd' + (runs ? '+' + runs : '');
  } else if (extra === 'nb') {
    total = runs + 1; legal = false;
    b.r += total; L.extras += 1;
    s.r += runs; s.b += 1;
    if (runs === 4) s.f++;
    if (runs === 6) s.s++;
    label = 'Nb' + (runs ? '+' + runs : '');
  } else if (extra === 'bye' || extra === 'lb') {
    L.extras += runs; s.b += 1;
    label = (extra === 'bye' ? 'B' : 'Lb') + runs;
  } else {
    s.r += runs; s.b += 1; b.r += runs;
    if (runs === 4) s.f++;
    if (runs === 6) s.s++;
  }

  L.runs += total;
  const oi = Math.floor(L.balls / 6);
  L.ovr[oi] = (L.ovr[oi] || 0) + total;
  L.pr += total;
  if (legal) { L.balls++; L.pb++; b.b++; }

  if (wicket) {
    L.wkts++;
    const dm = dismissal(b.name);
    L.out.push({ inn: L.inn, name: s.name, r: s.r, b: s.b, f: s.f, s: s.s, how: dm.how, fielder: dm.fielder, by: b.name });
    L.lastP = { a: s.name, b: L.non ? L.non.name : '', runs: L.pr, balls: L.pb };
    L.pr = 0; L.pb = 0;
    label += label === '0' ? 'W' : '+W';
    if (dm.how === 'bowled' || dm.how === 'caught' || dm.how === 'lbw' || dm.how === 'stumped') b.w++;
    if (L.wkts < m.players - 1) {
      L.striker = newBat(ask('New batter name', 'Batter ' + (L.wkts + 2)));
    }
  } else if (runs % 2 === 1) {
    [L.striker, L.non] = [L.non, L.striker];
  }

  // wagon wheel: ask shot direction (only when Wagon switch is ON)
  if (!wicket && runs > 0 && (!extra || extra === 'nb') && wagonOn()) {
    const z = parseInt(prompt('Shot direction (1-8)\n1 Straight  2 Cover  3 Point  4 Third man\n5 Fine leg  6 Square leg  7 Mid-wicket  8 Mid-on', ''), 10);
    if (z >= 1 && z <= 8) L.wag.push({ z, r: runs, inn: L.inn });
  }

  L.over.push(label);

  const overDone = legal && L.balls % 6 === 0;
  if (overDone) {
    [L.striker, L.non] = [L.non, L.striker];
    L.over = [];
    L.bowler = null;
  }

  if (checkEnd()) return;

  save();
  render();
  if (overDone) {
    setTimeout(() => { ensurePlayers(); save(); render(); }, 150);
  }
}

function checkEnd() {
  if (L.inn === 2 && L.runs >= L.target) { endInnings(); return true; }
  if (L.wkts >= m.players - 1 || L.balls >= m.overs * 6) { endInnings(); return true; }
  return false;
}

function endInnings() {
  m.score[L.bat] = { runs: L.runs, wickets: L.wkts, balls: L.balls };

  // archive this innings (used for tournament stats and leaderboards)
  (m.archive = m.archive || []).push({
    inn: L.inn, bat: L.bat,
    bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean))
      .map((p) => ({ name: p.name, r: p.r, b: p.b, f: p.f || 0, s: p.s || 0 })),
    bowls: Object.values(L.bowlers || {}).map((x) => ({ name: x.name, b: x.b, r: x.r, w: x.w })),
    outs: L.out.filter((x) => x.inn === L.inn).map((o) => ({ name: o.name, how: o.how || '', by: o.by || '', fielder: o.fielder || '' }))
  });

  if (L.inn === 1) {
    const target = L.runs + 1;
    L = Object.assign({}, L, {
      inn: 2, bat: L.bowl, bowl: L.bat,
      runs: 0, wkts: 0, balls: 0, extras: 0, target,
      ovr: {}, pr: 0, pb: 0, lastP: null,
      striker: null, non: null, bowler: null, bowlers: {}, over: []
    });
    save();
    render();
    alert('Innings 1 finished. Target: ' + target);
    ensurePlayers();
    save();
    render();
  } else {
    let text;
    if (L.runs >= L.target) {
      const w = m.players - 1 - L.wkts;
      text = team(L.bat).name + ' won by ' + w + ' wicket' + (w === 1 ? '' : 's');
    } else if (L.runs === L.target - 1) {
      text = 'Match tied';
    } else {
      const r = L.target - 1 - L.runs;
      text = team(L.bowl).name + ' won by ' + r + ' run' + (r === 1 ? '' : 's');
    }
    L.done = true;
    m.winner = L.runs >= L.target ? team(L.bat).name : (L.runs === L.target - 1 ? 'tie' : team(L.bowl).name);
    m.result = text;
    save();
    render();
    alert(text);
  }
}

/* ---------- screen ---------- */
function render() {
  $('title').textContent = m.team1.short + ' VS ' + m.team2.short;

  let rows = '';
  [1, 2].forEach((t) => {
    let r = 0, w = 0;
    if (t === L.bat) { r = L.runs; w = L.wkts; }
    else if (m.score[t] && L.inn === 2) { r = m.score[t].runs; w = m.score[t].wickets; }
    rows += '<div class="trow"><span>' + (t === L.bat ? '➤ ' : '') + esc(team(t).name) +
            '</span><span>' + r + '-' + w + '</span></div>';
  });
  $('rows').innerHTML = rows;

  $('sbTeam').textContent = team(L.bat).short;
  $('sbScore').textContent = L.runs + '-' + L.wkts;
  $('sbOvers').textContent = ovs(L.balls) + ' / ' + m.overs;

  let sub = 'MATCH NO: ' + m.no + (m.type ? ' · ' + m.type : '');
  if (L.balls > 0) sub += ' · CRR ' + (L.runs / (L.balls / 6)).toFixed(2);
  if (L.inn === 2) {
    const needRuns = L.target - L.runs;
    const left = m.overs * 6 - L.balls;
    sub = 'Target ' + L.target + ' · Need ' + Math.max(needRuns, 0) + ' from ' + left + ' balls';
  }
  if (L.done) sub = m.result;
  $('sbSub').textContent = sub;

  const s = L.striker, n = L.non, b = L.bowler ? bw() : null;
  $('players').innerHTML =
    '<div class="pl"><b>' + (s ? esc(s.name) : '-') + ' *</b><span>' + (s ? s.r + ' (' + s.b + ')' : '') + '</span></div>' +
    '<div class="pl"><b>' + (n ? esc(n.name) : '-') + '</b><span>' + (n ? n.r + ' (' + n.b + ')' : '') + '</span></div>' +
    '<div class="pl bowl"><b>' + (b ? esc(b.name) : '-') + '</b><span>' + (b ? b.w + '-' + b.r + ' (' + ovs(b.b) + ')' : '') + '</span></div>';

  $('thisOver').innerHTML = L.over.map((x) => '<i>' + esc(x) + '</i>').join('');
}

/* ---------- buttons ---------- */
function bindEvents() {
  document.querySelectorAll('.extras input[data-x]').forEach((c) => {
    c.addEventListener('change', () => {
      if (c.checked) {
        document.querySelectorAll('.extras input[data-x]').forEach((o) => { if (o !== c) o.checked = false; });
      }
    });
  });

  $('runs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-run]');
    if (!btn) return;
    const ticked = document.querySelector('.extras input[data-x]:checked');
    const extra = ticked ? ticked.dataset.x : null;
    const wicket = $('xWicket').checked;
    ball(Number(btn.dataset.run), extra, wicket);
    document.querySelectorAll('.extras input').forEach((c) => (c.checked = false));
  });

  $('bUndo').addEventListener('click', undo);

  $('bSwap').addEventListener('click', () => {
    snap();
    [L.striker, L.non] = [L.non, L.striker];
    save(); render();
  });

  $('bBowler').addEventListener('click', () => {
    snap();
    setBowler(ask('New bowler name', 'Bowler'));
    save(); render();
  });

  $('bRetire').addEventListener('click', () => {
    snap();
    L.striker = newBat(ask('New batter name', 'Batter'));
    save(); render();
  });

  $('bEnd').addEventListener('click', () => {
    if (L.done) return;
    if (!confirm('End this innings now?')) return;
    snap();
    endInnings();
  });

  $('bEdit').addEventListener('click', () => {
    snap();
    const r = parseInt(prompt('Total runs', L.runs), 10);
    const w = parseInt(prompt('Wickets', L.wkts), 10);
    const o = prompt('Overs (example 5.3)', ovs(L.balls)) || ovs(L.balls);
    const [ov, bl] = o.split('.').map(Number);
    if (!isNaN(r)) L.runs = r;
    if (!isNaN(w)) L.wkts = w;
    if (!isNaN(ov)) L.balls = ov * 6 + (bl || 0);
    save(); render();
  });
}

/* ---------- start (must stay at the very end of the file) ---------- */
if (!m) {
  alert('No match found. Please create a match first.');
  location.href = 'match.html';
} else {
  start();
}
