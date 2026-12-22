const $ = (id) => document.getElementById(id);
const stage = $('stage');
const params = new URLSearchParams(location.search);
const LOCAL = params.get('local') === '1';
/* the Studio's own preview has no ?theme= in its link; the home page previews do */
const STUDIO_PV = LOCAL && !params.get('theme');
if (params.get('bg') === '1') document.body.classList.add('preview');
const SAFE = Math.min(100, Math.max(50, Number(params.get('safe')) || 100)) / 100;
const THEME_IDS = [1, 2, 3, 4, 5, 6];

/* ---------- fit: always centred, width stretches on wide screens ---------- */
function fit() {
  const vw = innerWidth, vh = innerHeight;
  const s = Math.min(vw / 1920, vh * SAFE / 1080);
  const W = Math.max(1920, vw / s);
  stage.style.width = W + 'px';
  stage.style.transform = 'scale(' + s + ')';
  stage.style.left = '0px';
  stage.style.top = ((vh - 1080 * s) / 2) + 'px';
}
addEventListener('resize', fit);
fit();

/* ---------- helpers ---------- */
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ovs = (b) => Math.floor(b / 6) + '.' + (b % 6);
const team = (m, n) => (n === 1 ? m.team1 : m.team2);
const rate = (r, b) => (b > 0 ? (r / (b / 6)).toFixed(2) : '0.00');
const sr = (r, b) => (b > 0 ? ((r * 100) / b).toFixed(1) : '0.0');

/* ---------- full-screen effects ---------- */
let fxTimer = null;
function fx(kind, tag, big, sub) {
  const el = $('fx');
  const col = {
    f: ['var(--acc2)', '#ffffff', 'var(--ink2)'],
    s: ['var(--acc)', '#ffffff', 'var(--ink)'],
    w: ['var(--hot)', '#7a0a26', '#ffffff'],
    m: ['var(--acc2)', 'var(--acc)', 'var(--ink2)']
  }[kind];
  let h = '<div class="fx-wash" style="--fc:' + col[0] + '"></div>' +
    '<div class="fx-band" style="--fa:' + col[0] + ';--fb:' + col[1] + ';--ft:' + col[2] + '"><div class="fx-in">' +
    '<div class="fx-tag">' + esc(tag) + '</div><div class="fx-big">' + esc(big) + '</div><div class="fx-sub">' + esc(sub) + '</div></div></div>';
  if (kind === 's' || kind === 'm') h += '<div class="fx-ring"></div>';
  if (kind === 's') {
    const colors = ['var(--acc)', 'var(--acc2)', '#ffffff', 'var(--hot)'];
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * Math.PI * 2, d = 380 + Math.random() * 620;
      h += '<i class="fx-p" style="background:' + colors[i % 4] + ';--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d * 0.7 + 260) + 'px;--r:' + Math.round(Math.random() * 900 - 450) + 'deg;--d:' + (0.25 + Math.random() * 0.35).toFixed(2) + 's"></i>';
    }
  }
  el.innerHTML = h;
  clearTimeout(fxTimer);
  fxTimer = setTimeout(() => { el.innerHTML = ''; }, 3600);
}

function battersNow(L) {
  const out = (L.out || []).filter((x) => x.inn === L.inn);
  return out.concat([L.striker, L.non].filter(Boolean));
}

/* ---------- auto cards: the overlay shows a card by itself for a few seconds ---------- */
let auto = null;
function autoShow(key, delay) {
  const o = read('crickbd_overlay') || {};
  if (!o.auto) return;
  setTimeout(() => {
    auto = { key: key, until: Date.now() + Math.max(3, Math.min(30, Number(o.autoSec) || 8)) * 1000 };
    lastRaw = '';
  }, delay || 0);
}

/* ---------- detect four / six / wicket / milestone ---------- */
let prev = null;
function detectEvents(m) {
  const L = m.live;
  const bats = {};
  battersNow(L).forEach((p) => { bats[p.name] = p.r; });
  if (prev && prev.mid === m.id && prev.inn === L.inn) {
    const dr = L.runs - prev.runs, dw = L.wkts - prev.wkts, db = L.balls - prev.balls;
    let done = false;
    if (dw > 0) {
      const o = (L.out || []).filter((x) => x.inn === L.inn).pop();
      fx('w', 'Dismissal', 'WICKET', o ? o.name + ' ' + o.r + ' (' + o.b + ')' : '');
      done = true;
    }
    if (!done) {
      for (const name in bats) {
        const was = prev.bats[name];
        if (was === undefined) continue;
        if (was < 100 && bats[name] >= 100) { fx('m', 'Century', '100', name + ' · ' + bats[name] + ' runs'); done = true; break; }
        if (was < 50 && bats[name] >= 50) { fx('m', 'Half Century', '50', name + ' · ' + bats[name] + ' runs'); done = true; break; }
      }
    }
    if (!done && db === 1 && dr === 6) { fx('s', 'Maximum', 'SIX', prev.sn || ''); done = true; }
    if (!done && db === 1 && dr === 4) { fx('f', 'Boundary', 'FOUR', prev.sn || ''); }

    /* auto cards (wait until the full-screen effect is over) */
    const dly = (dr >= 4 || dw > 0) ? 3400 : 1500;
    if (L.done && !prev.done) autoShow('result', 3400);
    else if (dw > 0) autoShow('fow', 3400);
    else if (db === 1 && L.balls > 0 && L.balls % 6 === 0) autoShow('overSum', dly);
  } else if (prev && prev.mid === m.id && prev.inn !== L.inn) {
    autoShow('match', 2500);
  }
  prev = { mid: m.id, inn: L.inn, runs: L.runs, wkts: L.wkts, balls: L.balls, done: !!L.done, sn: L.striker ? L.striker.name : '', bats };
}

function nameHtml(n) {
  const w = String(n).trim().split(/\s+/);
  return w.length > 1 ? esc(w.slice(0, -1).join(' ')) + ' <b>' + esc(w[w.length - 1]) + '</b>' : '<b>' + esc(w[0]) + '</b>';
}

/* ---------- which graphic to show ---------- */
function build(k, m, ov, t) {
  const L = m.live, bt = team(m, L.bat), bo = team(m, L.bowl);
  const left = m.overs * 6 - L.balls;
  const need = L.target ? L.target - L.runs : 0;
  const S = (x) => ['strip', x];
  const P = (title, body) => ['panel', title, body];
  const tour = (t && t.name) ? t.name : 'CrickBD';
  const mtc = 'Match ' + m.no + (m.type ? ' · ' + m.type : '');
  const SH = (c) => ['sheet', window.sheet(Object.assign({ tour: tour, mtc: mtc }, c))];
  const toss = esc(team(m, m.toss.winner).name + ' won the toss & elected to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl'));

  const BAT_HEAD = ['Batter', 'Runs', 'Balls', '4s / 6s'], BAT_COLS = [150, 150, 210];
  const BOWL_HEAD = ['Bowler', 'Overs', 'Runs', 'Wkts'], BOWL_COLS = [150, 150, 150];

  const battingRows = (list) => list.map((p) => ({
    n: nameHtml(p.name) + (p === L.striker ? ' *' : ''),
    c: ['<b>' + p.r + '</b>', p.b, (p.f || 0) + ' / ' + (p.s || 0)],
    gold: p === L.striker
  }));
  const bowlingRows = (list) => list.map((p) => ({
    n: nameHtml(p.name) + (L.bowler === p.name ? ' *' : ''),
    c: [ovs(p.b), p.r, '<b>' + p.w + '</b>'],
    gold: L.bowler === p.name
  }));
  const noBowler = [{ n: 'No bowler yet', c: ['', '', ''] }];

  switch (k) {
    case 'custom': return ov.custom ? S(ov.custom) : null;
    case 'needRun': return L.inn === 2 ? S(bt.short + ' need ' + Math.max(need, 0) + ' from ' + left + ' balls') : S('1st innings in progress');
    case 'target': return S(L.target ? 'Target ' + L.target : '1st innings: ' + L.runs + '/' + L.wkts);
    case 'target2': return S(L.target ? 'Target ' + L.target + ' in ' + m.overs + ' overs' : 'Target not set yet');
    case 'crr': return S('Current run rate ' + rate(L.runs, L.balls));
    case 'rr': return S(L.target && left > 0 ? 'Required rate ' + rate(Math.max(need, 0), left) : 'Required rate -');
    case 'extra': return S('Extras ' + L.extras);
    case 'freeHit': return S('Free hit');
    case 'pending': return S('Decision pending');
    case 'out': return S('Out!');
    case 'notOut': return S('Not out');
    case 'hatTrick': return S('Hat-trick ball');
    case 'strike': return L.striker ? S('On strike: ' + L.striker.name) : null;
    case 'lastWicket': {
      const o = (L.out || []).filter((x) => x.inn === L.inn).pop();
      return S(o ? 'Last wicket: ' + o.name + ' ' + o.r + ' (' + o.b + ')' : 'No wicket yet');
    }

    case 'team1': case 'team2': {
      const tm = k === 'team2' ? m.team2 : m.team1;
      const pl = tm.players || [];
      return SH({
        team: tm, title: nameHtml(tm.name), kind: 'Playing XI', cols: [120], foot: toss,
        rows: pl.length ? pl.map((p, i) => ({ n: nameHtml(p), c: ['#' + (i + 1)] })) : [{ n: 'No players added', c: [''] }]
      });
    }
    case 'squad': return ['sheet', window.squadHtml(m, tour, mtc)];

    case 'batt': {
      const list = battersNow(L);
      const rows = battingRows(list);
      const seen = new Set(list.map((p) => p.name));
      (bt.players || []).filter((n) => !seen.has(n)).forEach((n) => rows.push({ n: nameHtml(n), c: ['—', '—', '—'], dim: true }));
      return SH({ team: bt, title: nameHtml(bt.name), kind: 'Batting', head: BAT_HEAD, cols: BAT_COLS, rows: rows.slice(0, 11) });
    }
    case 'bowl': {
      const rows = bowlingRows(Object.values(L.bowlers || {}));
      return SH({ team: bo, title: nameHtml(bo.name), kind: 'Bowling', head: BOWL_HEAD, cols: BOWL_COLS, rows: rows.length ? rows : noBowler });
    }
    case 'match': {
      const row = (n) => {
        const sc = n === L.bat ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : (m.score[n] && L.inn === 2 ? m.score[n] : null);
        return { n: nameHtml(team(m, n).name), c: [sc ? '<b>' + sc.runs + '-' + sc.wickets + '</b>' : '-', sc ? ovs(sc.balls) : ''], gold: n === L.bat };
      };
      const sub = L.done ? m.result : (L.inn === 2 ? 'Target ' + L.target : '1st innings in progress');
      return SH({ team: bt, title: '<b>Match</b> Summary', kind: 'Summary', head: ['Team', 'Score', 'Overs'], cols: [230, 190], rows: [row(1), row(2)], foot: esc(sub) });
    }
    case 'topRun': {
      const rows = battingRows(battersNow(L).slice().sort((a, b) => b.r - a.r).slice(0, 3));
      return SH({ team: bt, title: '<b>Top</b> Run Scorers', kind: 'Batting', head: BAT_HEAD, cols: BAT_COLS, rows });
    }
    case 'topWicket': {
      const rows = bowlingRows(Object.values(L.bowlers || {}).sort((a, b) => b.w - a.w).slice(0, 3));
      return SH({ team: bo, title: '<b>Top</b> Wicket Takers', kind: 'Bowling', head: BOWL_HEAD, cols: BOWL_COLS, rows: rows.length ? rows : noBowler });
    }

    case 'toss': {
      const w = team(m, m.toss.winner);
      return P('Toss', '<div class="huge">' + esc(w.name) + '</div><div class="mid">won the toss and elected to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl') + ' first</div>');
    }
    case 'tourName':
      return P('Tournament', '<div class="huge">' + esc(t ? t.name : 'CrickBD') + '</div><div class="mid">' + esc(t ? t.place : '') + (t && t.sponsor ? ' · ' + esc(t.sponsor) : '') + '</div>');
    case 'opening':
      return P('Match ' + m.no + (m.type ? ' · ' + esc(m.type) : ''),
        '<div class="vs"><span>' + esc(m.team1.name) + '</span><i>VS</i><span>' + esc(m.team2.name) + '</span></div><div class="mid">' + esc(m.venue || '') + ' · ' + m.overs + ' overs</div>');
    case 'newBatter': return P('New Batter', '<div class="huge">' + esc(ov.name) + '</div>');
    case 'newBowler': return P('New Bowler', '<div class="huge">' + esc(ov.name) + '</div>');
    case 'motm': return P('Man of the Match', '<div class="huge">' + esc(ov.player) + '</div>');
    case 'playerMatch': {
      const bat = battersNow(L).find((x) => x.name === ov.player);
      const bw = (L.bowlers || {})[ov.player];
      let h = '<div class="huge" style="font-size:84px">' + esc(ov.player) + '</div>';
      if (bat) h += '<div class="mid">Batting: <b style="color:var(--acc)">' + bat.r + '</b> (' + bat.b + ') · SR ' + sr(bat.r, bat.b) + ' · 4s ' + (bat.f || 0) + ' · 6s ' + (bat.s || 0) + '</div>';
      if (bw) h += '<div class="mid">Bowling: <b style="color:var(--acc)">' + bw.w + '-' + bw.r + '</b> (' + ovs(bw.b) + ' ov)</div>';
      return P('This Match', h);
    }
    default: return window.buildExtra ? window.buildExtra(k, m, ov, t) : null;
  }
}

/* ---------- main draw ---------- */
let lastRaw = '', lastStrip = '', lastPanel = '', lastSheet = '', lastSheetKey = '', lastSec = 10;

function tick(force) {
  if (!window.CBS) return;
  const loc = LOCAL ? ['crickbd_studio_th', 'crickbd_studio_show', 'crickbd_studio_sel'].map((k) => localStorage.getItem(k)).join('~') : '';
  const ph = Math.floor(Date.now() / (lastSec * 1000)) % 2;
  const aTag = (!LOCAL && auto && Date.now() < auto.until) ? auto.key : '';
  const raw = ['crickbd_current_match', 'crickbd_overlay', 'crickbd_current_tournament', 'crickbd_studio'].map((k) => localStorage.getItem(k)).join('|') + loc + '#' + ph + '~' + aTag;
  if (raw === lastRaw && !force) return;
  lastRaw = raw;
  if (auto && Date.now() >= auto.until) auto = null;

  let m = read('crickbd_current_match');
  if ((!m || !m.live) && LOCAL) m = CBS.demo();
  const ov = read('crickbd_overlay') || {};
  const t = read('crickbd_current_tournament');
  if (!m || !m.live) return;
  const L = m.live;

  /* theme: link ?theme= wins; only the Studio's own preview follows the Studio tab; live follows the controller */
  const forced = params.get('theme');
  let want = forced ? Number(forced) : (ov.theme || 1);
  if (STUDIO_PV) want = Number(localStorage.getItem('crickbd_studio_th')) || want;
  const th = THEME_IDS.indexOf(want) > -1 ? want : 1;

  const st = CBS.load();
  const td = CBS.td(st, th);
  lastSec = Math.max(3, Math.min(60, Number(td.opt.autoSec) || 10));
  window.CBCUR = td;

  THEME_IDS.forEach((n) => stage.classList.toggle('t' + n, th === n));
  stage.classList.toggle('hide', !!ov.hide);
  CBS.apply(stage, td, th, STUDIO_PV ? (localStorage.getItem('crickbd_studio_sel') || '') : '');

  if (!LOCAL) detectEvents(m);
  if (window.CBBars) CBBars.draw({ m: m, ov: ov, t: t, th: th, td: td, ph: Math.floor(Date.now() / (lastSec * 1000)) % 2 });

  /* strip / sheet / panel (redraw only when the content changes, so animations do not restart) */
  const strip = $('strip'), screen = $('screen'), shEl = $('sheet');
  let scr;
  if (STUDIO_PV) scr = localStorage.getItem('crickbd_studio_show') || ov.screen;
  else if (LOCAL) scr = 'none';            /* home page preview: score card only */
  else scr = aTag || ov.screen;            /* an auto card wins for a few seconds */
  let r = scr && scr !== 'none' ? build(scr, m, ov, t) : null;
  if (!r && !LOCAL && L.fh && !L.done && !ov.hideInfo) r = ['strip', 'FREE HIT'];

  if (r && r[0] === 'strip') {
    if (r[1] !== lastStrip) { strip.textContent = r[1]; lastStrip = r[1]; }
    strip.classList.add('show');
  } else { strip.classList.remove('show'); lastStrip = ''; }

  if (r && r[0] === 'panel') {
    const html = '<div class="p-head">' + r[1] + '</div><div class="p-body">' + r[2] + '</div>';
    if (html !== lastPanel) { screen.innerHTML = html; lastPanel = html; }
    screen.classList.add('show');
  } else { screen.classList.remove('show'); lastPanel = ''; }

  if (r && r[0] === 'sheet') {
    if (r[1] !== lastSheet) {
      shEl.classList.toggle('still', lastSheetKey === scr && shEl.classList.contains('show'));
      shEl.querySelector('.sh-in').innerHTML = r[1];
      lastSheet = r[1];
      lastSheetKey = scr;
    }
    shEl.classList.add('show');
  } else { shEl.classList.remove('show'); lastSheet = ''; lastSheetKey = ''; }

  if (CBS.fixZ) CBS.fixZ(td);
}

addEventListener('storage', () => tick());
setInterval(tick, 400);
addEventListener('load', () => tick(true));
