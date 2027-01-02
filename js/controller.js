const $ = (id) => document.getElementById(id);
let m = null;
let L = null;
let busy = false;

try { m = JSON.parse(localStorage.getItem('crickbd_current_match')); } catch (e) {}

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ovs = (b) => Math.floor(b / 6) + '.' + (b % 6);
const rate = (r, b) => (b > 0 ? (r / (b / 6)).toFixed(2) : '0.00');
const lc = (s) => String(s).trim().toLowerCase();
const team = (n) => (n === 1 ? m.team1 : m.team2);
const newBat = (name) => {
  const i = L && L.out ? L.out.findIndex((x) => x.inn === L.inn && x.how === 'retired hurt' && x.name === name) : -1;
  if (i < 0) return { name, r: 0, b: 0, f: 0, s: 0 };
  const p = L.out.splice(i, 1)[0];
  return { name, r: p.r, b: p.b, f: p.f || 0, s: p.s || 0 };
};
const bw = () => L.bowlers[L.bowler];
const wagonOn = () => {
  try { return !!JSON.parse(localStorage.getItem('crickbd_overlay')).wagon; } catch (e) { return false; }
};
const blurKb = () => { const a = document.activeElement; if (a && a.blur && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) a.blur(); };

/* ---------- vibration and small sounds (set in Customize) ---------- */
const fbSet = () => {
  try {
    const o = JSON.parse(localStorage.getItem('crickbd_fb'));
    return { vib: !o || o.vib !== 0, snd: !!(o && o.snd) };
  } catch (e) { return { vib: true, snd: false }; }
};
let audioCtx = null;
function beep(freq, ms, delay) {
  setTimeout(() => {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = freq; g.gain.value = 0.09;
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + ms / 1000);
    } catch (e) {}
  }, delay || 0);
}
function cbFeedback(kind) {
  if (kind === 'tap') return;
  const f = fbSet();
  if (f.vib && navigator.vibrate) {
    try { navigator.vibrate(kind === 'wicket' ? [260] : kind === 'six' ? [70, 50, 70] : [50]); } catch (e) {}
  }
  if (f.snd) {
    if (kind === 'six') { beep(784, 110, 0); beep(1047, 180, 130); }
    else if (kind === 'four') beep(740, 140, 0);
    else if (kind === 'wicket') beep(220, 320, 0);
  }
}

/* keyboard closes by itself: after Enter, and after tapping any button */
document.addEventListener('keydown', (e) => {
  const t = e.target;
  if (e.key === 'Enter' && t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') t.blur();
});
document.addEventListener('click', (e) => {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && e.target !== a && !e.target.closest('input,textarea,select,label')) a.blur();
}, true);

function setBowler(name) {
  if (!L.bowlers[name]) L.bowlers[name] = { name, b: 0, r: 0, w: 0 };
  L.bowler = name;
}

function save() {
  m.live = L;
  try {
    localStorage.setItem('crickbd_current_match', JSON.stringify(m));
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

/* ---------- pop-up pickers ---------- */
/* pick: choose a player from a list (or type a name).  returns name, '' = skipped, null = cancelled */
function pick(o) {
  return new Promise((resolve) => {
    const old = $('pkModal'); if (old) old.remove();
    const w = document.createElement('div');
    w.id = 'pkModal'; w.className = 'pk';
    const list = o.list || [];
    const items = list.map((p, i) =>
      '<button type="button" class="pki' + (p.disabled ? ' dis' : '') + '" data-i="' + i + '"' + (p.disabled ? ' disabled' : '') + '>' +
      '<span class="pkn">' + esc(p.name) + '</span>' + (p.note ? '<em>' + esc(p.note) + '</em>' : '') +
      '<span class="pkt">' + esc(p.tag || '') + '</span></button>').join('');
    w.innerHTML = '<div class="pkb"><div class="pkh">' + esc(o.title) + '</div>' +
      (o.sub ? '<div class="pks">' + esc(o.sub) + '</div>' : '') +
      '<div class="pkl">' + (items || '<div class="pke">No players in this squad.<br>Type a name below.</div>') + '</div>' +
      '<div class="pkw"><input id="pkIn" type="text" placeholder="Not in the list? Type a name" autocomplete="off" enterkeyhint="done"><button type="button" class="pka" id="pkAdd">Add</button></div>' +
      '<div class="pkf">' + (o.skip ? '<button type="button" class="pkx" data-x="skip">' + esc(o.skip) + '</button>' : '') +
      (o.cancel ? '<button type="button" class="pkx" data-x="cancel">Cancel</button>' : '') + '</div></div>';
    document.body.appendChild(w);
    const fin = (v) => { blurKb(); w.remove(); resolve(v); };
    const typed = () => { const v = $('pkIn').value.trim(); if (v) fin(v); };
    w.addEventListener('click', (e) => {
      const it = e.target.closest('.pki');
      if (it && !it.disabled) { fin(list[Number(it.dataset.i)].name); return; }
      if (e.target.id === 'pkAdd') { typed(); return; }
      const x = e.target.dataset ? e.target.dataset.x : '';
      if (x === 'skip') fin('');
      else if (x === 'cancel' || (e.target === w && o.cancel)) fin(null);
    });
    $('pkIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); typed(); } });
  });
}

/* choose: pick one option out of a few buttons.  returns the key, null = cancelled */
function choose(title, opts, cancel) {
  return new Promise((resolve) => {
    const old = $('pkModal'); if (old) old.remove();
    const w = document.createElement('div');
    w.id = 'pkModal'; w.className = 'pk';
    w.innerHTML = '<div class="pkb"><div class="pkh">' + esc(title) + '</div><div class="pkc">' +
      opts.map((o) => '<button type="button" class="pko" data-k="' + esc(o[0]) + '">' + esc(o[1]) + '</button>').join('') + '</div>' +
      (cancel ? '<div class="pkf"><button type="button" class="pkx" data-x="cancel">Cancel</button></div>' : '') + '</div>';
    document.body.appendChild(w);
    const fin = (v) => { w.remove(); resolve(v); };
    w.addEventListener('click', (e) => {
      const b = e.target.closest('.pko');
      if (b) { fin(b.dataset.k); return; }
      if (cancel && (e.target === w || (e.target.dataset && e.target.dataset.x === 'cancel'))) fin(null);
    });
  });
}

/* wagon wheel: tap where the ball went. 1 = straight, then clockwise */
function wagonPick(runs) {
  return new Promise((resolve) => {
    const old = $('pkModal'); if (old) old.remove();
    const w = document.createElement('div');
    w.id = 'pkModal'; w.className = 'pk';
    let lines = '', labels = '';
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 - 22.5) * Math.PI / 180, b = (i * 45) * Math.PI / 180;
      lines += '<line x1="200" y1="200" x2="' + (200 + 190 * Math.sin(a)).toFixed(1) + '" y2="' + (200 - 190 * Math.cos(a)).toFixed(1) + '"/>';
      labels += '<text x="' + (200 + 148 * Math.sin(b)).toFixed(1) + '" y="' + (200 - 148 * Math.cos(b) + 7).toFixed(1) + '" text-anchor="middle">' + (i + 1) + '</text>';
    }
    w.innerHTML = '<div class="pkb"><div class="pkh">Where did the ' + (runs === 4 ? 'FOUR' : runs === 6 ? 'SIX' : runs + (runs === 1 ? ' run' : ' runs')) + ' go?</div>' +
      '<div class="pks">Tap the field. The batter is in the middle, straight is up.</div>' +
      '<svg class="wgs" id="wgSvg" viewBox="0 0 400 400"><circle cx="200" cy="200" r="190" fill="#14633a" stroke="rgba(255,255,255,.5)" stroke-width="3"/>' +
      '<circle cx="200" cy="200" r="95" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2" stroke-dasharray="8 8"/>' +
      '<g stroke="rgba(255,255,255,.25)" stroke-width="2">' + lines + '</g><rect x="190" y="160" width="20" height="80" fill="#c9b27a"/>' + labels + '</svg>' +
      '<div class="pkf"><button type="button" class="pkx" data-x="skip">Skip</button></div></div>';
    document.body.appendChild(w);
    const fin = (v) => { w.remove(); resolve(v); };
    $('wgSvg').addEventListener('click', (e) => {
      const r = $('wgSvg').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 400 - 200, y = (e.clientY - r.top) / r.height * 400 - 200;
      if (Math.sqrt(x * x + y * y) < 12) return;
      let ang = Math.atan2(x, -y) * 180 / Math.PI;
      if (ang < 0) ang += 360;
      fin({ z: (Math.round(ang / 45) % 8) + 1, a: Math.round(ang) });
    });
    w.addEventListener('click', (e) => { if (e.target.dataset && e.target.dataset.x === 'skip') fin(null); });
  });
}

/* ---------- squad based selection ---------- */
function squadItems(n, noteFn) {
  const tag = team(n).short;
  return (team(n).players || []).map((name) => ({ name, tag, note: noteFn ? noteFn(name) : '' }));
}

async function pickBatter(title) {
  const outs = new Set(L.out.filter((x) => x.inn === L.inn && x.how !== 'retired hurt').map((x) => lc(x.name)));
  const on = new Set([L.striker, L.non].filter(Boolean).map((p) => lc(p.name)));
  const list = squadItems(L.bat);
  list.forEach((p) => {
    const k = lc(p.name);
    if (outs.has(k)) { p.disabled = true; p.note = 'out'; }
    else if (on.has(k)) { p.disabled = true; p.note = 'at the crease'; }
  });
  return await pick({ title, sub: team(L.bat).name + ' · select batter', list, cancel: false });
}

async function pickBowler(title, cancel, noRepeat) {
  const last = noRepeat && L.lastBowler ? lc(L.lastBowler) : '';
  const list = squadItems(L.bowl, (n) => { const b = L.bowlers[n]; return b ? ovs(b.b) + ' ov' : ''; });
  const max = Math.ceil(m.overs / 5);
  list.forEach((p) => { const q = L.bowlers[p.name]; if (q && q.b >= max * 6) { p.disabled = true; p.note = 'over limit ' + max; } });
  list.forEach((p) => { if (last && lc(p.name) === last) { p.disabled = true; p.note = 'bowled last over'; } });
  return await pick({ title, sub: team(L.bowl).name + ' · select bowler', list, cancel: !!cancel });
}

async function ensurePlayers() {
  if (!L.striker) L.striker = newBat(await pickBatter('Select striker'));
  if (!L.non) L.non = newBat(await pickBatter('Select non-striker'));
  if (!L.bowler) setBowler(await pickBowler('Select bowler', false, true));
}

/* ---------- setup ---------- */
async function start() {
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
  L.out = L.out || []; L.history = L.history || []; L.lastBowler = L.lastBowler || null;
  L.fh = !!L.fh; L.lastOver = L.lastOver || null;
  render();
  bindEvents();
  busy = true;
  try { await ensurePlayers(); save(); render(); } finally { busy = false; }
}

/* ---------- undo support ---------- */
function snap() {
  const { history, ...rest } = L;
  rest._m = { archive: m.archive || [], score: m.score, overs: m.overs, result: m.result, winner: m.winner, nr: m.nr, ovHist: m.ovHist };
  L.history.push(JSON.stringify(rest));
  if (L.history.length > 200) L.history.shift();
}

function undo() {
  if (!L.history.length) { alert('Nothing to undo.'); return; }
  const h = L.history;
  const prev = JSON.parse(h.pop());
  if (prev._m) { delete m.result; delete m.winner; delete m.nr; Object.assign(m, prev._m); delete prev._m; }
  L = Object.assign({}, prev, { history: h });
  save();
  render();
}

/* ---------- how a batter got out (roOnly: free hit / no ball, only a run out is possible) ---------- */
async function dismissal(bowlerName, roOnly, wide) {
  const how = roOnly ? 'runout' : await choose('How was the batter out?', wide ? [['runout', 'Run out'], ['stumped', 'Stumped'], ['hitwicket', 'Hit wicket'], ['other', 'Other']] : [
    ['bowled', 'Bowled'], ['caught', 'Caught'], ['lbw', 'LBW'],
    ['runout', 'Run out'], ['stumped', 'Stumped'], ['hitwicket', 'Hit wicket'], ['other', 'Other']
  ]);
  let who = 's', fielder = '';
  if (how === 'runout' && L.non) {
    who = await choose('Who is run out?', [['s', L.striker.name + ' (striker)'], ['n', L.non.name + ' (non-striker)']]);
  }
  if (how === 'caught' || how === 'runout' || how === 'stumped') {
    const title = how === 'caught' ? 'Caught by' : how === 'runout' ? 'Run out by' : 'Stumped by';
    const f = await pick({
      title, sub: team(L.bowl).name + ' · select fielder', list: squadItems(L.bowl),
      skip: how === 'caught' ? 'Caught & bowled' : 'Skip', cancel: false
    });
    fielder = f || (how === 'caught' ? bowlerName : '');
  }
  return { how, fielder, who };
}

/* ---------- scoring ---------- */
async function ball(runs, extra, wicket) {
  if (busy) return;
  if (L.done) { alert('This match is finished.'); return; }
  busy = true;
  try { await ball2(runs, extra, wicket); } finally { busy = false; }
}

async function ball2(runs, extra, wicket) {
  await ensurePlayers();
  snap();

  const wasFH = !!L.fh;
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

  const bnd = !extra || extra === 'nb';
  cbFeedback(wicket ? 'wicket' : (bnd && runs === 6) ? 'six' : (bnd && runs === 4) ? 'four' : 'tap');

  if (wicket) {
    L.wkts++;
    const dm = await dismissal(b.name, extra === 'nb' || wasFH, extra === 'wd');
    const outP = dm.who === 'n' && L.non ? L.non : s;
    L.out.push({ inn: L.inn, name: outP.name, r: outP.r, b: outP.b, f: outP.f, s: outP.s, how: dm.how, fielder: dm.fielder, by: b.name, tr: L.runs, tb: L.balls });
    L.lastP = { a: outP.name, b: outP === s ? (L.non ? L.non.name : '') : s.name, runs: L.pr, balls: L.pb };
    L.pr = 0; L.pb = 0;
    label += label === '0' ? 'W' : '+W';
    if (['bowled', 'caught', 'lbw', 'stumped', 'hitwicket'].indexOf(dm.how) > -1) b.w++;
    if (L.wkts < m.players - 1) {
      const nm = await pickBatter('New batter');
      if (outP === s) L.striker = newBat(nm); else L.non = newBat(nm);
      if (dm.how === 'runout' && runs % 2 === 1) [L.striker, L.non] = [L.non, L.striker];
    }
  } else if (runs % 2 === 1) {
    [L.striker, L.non] = [L.non, L.striker];
  }

  /* free hit: a no ball makes the next ball a free hit; a wide keeps it; any fair ball ends it */
  if (extra === 'nb') L.fh = true;
  else if (extra !== 'wd') L.fh = false;

  /* wagon wheel: straight after a four, six or any run, tap the field (only when Wagon is ON) */
  if (!wicket && runs > 0 && (!extra || extra === 'nb') && wagonOn()) {
    const wg = await wagonPick(runs);
    if (wg) L.wag.push({ z: wg.z, a: wg.a, r: runs, inn: L.inn });
  }

  L.over.push(label);

  const overDone = legal && L.balls % 6 === 0;
  if (overDone) {
    const oe = L.balls / 6 - 1;
    L.lastOver = { no: oe + 1, balls: L.over.slice(), runs: L.ovr[oe] || 0, bowler: L.bowler };
    [L.striker, L.non] = [L.non, L.striker];
    L.over = [];
    L.lastBowler = L.bowler;
    L.bowler = null;
  }

  if (await checkEnd()) return;

  save();
  render();
  if (overDone) {
    await ensurePlayers();
    save();
    render();
  }
}

async function checkEnd() {
  if (L.inn === 2 && L.runs >= L.target) { await endInnings(); return true; }
  if (L.wkts >= m.players - 1 || L.balls >= m.overs * 6) { await endInnings(); return true; }
  return false;
}

async function endInnings() {
  m.score[L.bat] = { runs: L.runs, wickets: L.wkts, balls: L.balls };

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
      ovr: {}, pr: 0, pb: 0, lastP: null, lastBowler: null, fh: false, lastOver: null,
      striker: null, non: null, bowler: null, bowlers: {}, over: []
    });
    save();
    render();
    alert('Innings 1 finished. Target: ' + target);
    await ensurePlayers();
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
    L.fh = false;
    m.winner = L.runs >= L.target ? team(L.bat).name : (L.runs === L.target - 1 ? 'tie' : team(L.bowl).name);
    m.result = text;
    save();
    render();
    alert(text);
  }
}

/* ---------- screen ---------- */
let slotKey = '', slots = [null, null];
function slotted() {
  const key = m.id + ':' + L.inn;
  if (key !== slotKey) { slotKey = key; slots = [null, null]; }
  const pres = [L.striker, L.non].filter(Boolean);
  if (pres.length === 2 && pres[0].name === pres[1].name) return [L.striker, L.non];
  const names = pres.map((p) => p.name);
  for (let i = 0; i < 2; i++) { if (slots[i] && names.indexOf(slots[i]) < 0) slots[i] = null; }
  pres.forEach((p) => {
    if (slots.indexOf(p.name) < 0) {
      const k = slots.indexOf(null);
      if (k > -1) slots[k] = p.name;
    }
  });
  return slots.map((n) => pres.filter((p) => p.name === n)[0] || null);
}

function dot(x) {
  x = String(x);
  let c = '', t = x;
  if (/^Wd/i.test(x)) { c = 'x'; t = 'wd'; }
  else if (/^Nb/i.test(x)) { c = 'x'; t = 'nb'; }
  else if (/W/.test(x)) { c = 'w'; t = 'W'; }
  else if (x === '4') c = 'f';
  else if (x === '6') c = 's';
  else if (/^(B|Lb)/.test(x)) { c = 'x'; t = x.toLowerCase(); }
  return '<i class="od ' + c + '">' + esc(t) + '</i>';
}

function render() {
  $('title').textContent = m.team1.short + ' VS ' + m.team2.short;

  let rows = '';
  [1, 2].forEach((t) => {
    let r = 0, w = 0;
    if (t === L.bat) { r = L.runs; w = L.wkts; }
    else if (m.score[t] && L.inn === 2) { r = m.score[t].runs; w = m.score[t].wickets; }
    const on = t === L.bat;
    rows += '<div class="tr' + (on ? ' on' : '') + '"><span class="ar">' + (on ? '➤' : '') + '</span><i class="bar"></i><b>' + esc(team(t).name) + '</b><em>' + r + '-' + w + '</em></div>';
  });
  $('rows').innerHTML = rows;

  $('sbTeam').textContent = team(L.bat).short;
  $('sbScore').textContent = L.runs + '-' + L.wkts;
  $('sbOvers').textContent = ovs(L.balls) + ' / ' + m.overs;
  $('sbMatch').textContent = 'MATCH NO: ' + m.no + (m.type ? ' · ' + m.type : '');
  $('sbCrr').textContent = rate(L.runs, L.balls);
  let sub = '';
  if (L.done) sub = m.result || '';
  else if (L.inn === 2) sub = 'Target ' + L.target + ' · Need ' + Math.max(L.target - L.runs, 0) + ' from ' + (m.overs * 6 - L.balls) + ' balls';
  if (L.fh && !L.done) sub = 'FREE HIT' + (sub ? ' · ' + sub : '');
  $('sbSub').textContent = sub;
  $('sbSubW').hidden = !sub;

  const s = L.striker, sl = slotted(), b = L.bowler ? bw() : null;
  const pill = (p) => p
    ? '<div class="bp' + (p === s ? ' on' : '') + '"><i class="dt"></i><b>' + esc(p.name) + (p === s ? ' *' : '') + '</b><span>' + p.r + ' <small>(' + p.b + ')</small></span></div>'
    : '<div class="bp"><i class="dt"></i><b>-</b></div>';
  $('players').innerHTML =
    '<div class="bt2">' + pill(sl[0]) + pill(sl[1]) + '</div>' +
    '<div class="bo"><span class="bwl">BWL</span><b>' + (b ? esc(b.name) : '-') + '</b>' +
    '<em>' + (b ? b.w + '-' + b.r + ' (' + ovs(b.b) + ')' : '') + '</em>' +
    '<div class="ods">' + (L.over || []).map(dot).join('') + '</div></div>';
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
    if (!btn || busy) return;
    const ticked = document.querySelector('.extras input[data-x]:checked');
    const extra = ticked ? ticked.dataset.x : null;
    const wicket = $('xWicket').checked;
    document.querySelectorAll('.extras input').forEach((c) => (c.checked = false));
    ball(Number(btn.dataset.run), extra, wicket);
  });

  $('bUndo').addEventListener('click', () => { if (!busy) undo(); });

  $('bSwap').addEventListener('click', () => {
    if (busy) return;
    snap();
    [L.striker, L.non] = [L.non, L.striker];
    save(); render();
  });

  $('bBowler').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    try {
      const nm = await pickBowler('Change bowler', true, false);
      if (nm) { snap(); setBowler(nm); save(); render(); }
    } finally { busy = false; }
  });

  $('bRetire').addEventListener('click', async () => {
    if (busy || !L.striker) return;
    busy = true;
    try {
      let who = 's';
      if (L.non) {
        who = await choose('Who is retiring?', [['s', L.striker.name + ' (striker)'], ['n', L.non.name + ' (non-striker)']], true);
        if (who === null) return;
      }
      snap();
      const p = who === 'n' ? L.non : L.striker;
      L.out.push({ inn: L.inn, name: p.name, r: p.r, b: p.b, f: p.f, s: p.s, how: confirm('Retired HURT? (OK = hurt, fire ashte parbe. Cancel = retired out)') ? 'retired hurt' : 'retired out', fielder: '', by: '' });
      const nm = await pickBatter('New batter');
      if (who === 'n') L.non = newBat(nm); else L.striker = newBat(nm);
      save(); render();
    } finally { busy = false; }
  });

  $('bEnd').addEventListener('click', async () => {
    if (busy || L.done) return;
    if (!confirm('End this innings now?')) return;
    busy = true;
    try { snap(); await endInnings(); } finally { busy = false; }
  });

  $('bEdit').addEventListener('click', () => {
    if (busy) return;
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
