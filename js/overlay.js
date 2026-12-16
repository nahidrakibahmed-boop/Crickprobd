const $ = (id) => document.getElementById(id);
const stage = $('stage');
const params = new URLSearchParams(location.search);
if (params.get('bg') === '1') document.body.classList.add('preview');

/* ---------- fit to any window size (vector scaling, stays sharp at 1080p / 4K) ---------- */
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = 'scale(' + s + ')';
  stage.style.left = (innerWidth - 1920 * s) / 2 + 'px';
  stage.style.top = (innerHeight - 1080 * s) / 2 + 'px';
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

const CHECK_IC = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>';
const BALL_IC = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path d="M6 6c4 3 4 9 0 12M18 6c-4 3-4 9 0 12" stroke-width="1.8"/></svg>';

/* ---------- custom colours ---------- */
const okHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const inkFor = (h) => (lum(h) > 0.6 ? '#10031f' : '#ffffff');
function applyColors(ov) {
  ['c1', 'c2', 'acc', 'acc2'].forEach((k) => {
    if (okHex(ov[k])) stage.style.setProperty('--' + k, ov[k]); else stage.style.removeProperty('--' + k);
  });
  if (okHex(ov.acc)) stage.style.setProperty('--ink', inkFor(ov.acc)); else stage.style.removeProperty('--ink');
  if (okHex(ov.acc2)) stage.style.setProperty('--ink2', inkFor(ov.acc2)); else stage.style.removeProperty('--ink2');
}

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
  }
  prev = { mid: m.id, inn: L.inn, runs: L.runs, wkts: L.wkts, balls: L.balls, sn: L.striker ? L.striker.name : '', bats };
}

/* ---------- team sheet pieces (PSL style) ---------- */
function nameHtml(n) {
  const w = String(n).trim().split(/\s+/);
  return w.length > 1 ? esc(w.slice(0, -1).join(' ')) + ' <b>' + esc(w[w.length - 1]) + '</b>' : '<b>' + esc(w[0]) + '</b>';
}
function emblem(tm) {
  return '<div class="em">' + (tm.logo
    ? '<img alt="" src="' + esc(tm.logo) + '">'
    : '<div class="o"></div><div class="i"></div><div class="code">' + esc(tm.short) + '</div>') + '</div>' +
    '<div class="tn">' + String(tm.name).trim().split(/\s+/).map((w, i) => '<span style="--i:' + i + '">' + esc(w) + '</span>').join('') + '</div>';
}
function rowsHtml(c) {
  const tpl = '1fr ' + (c.cols || []).map((w) => w + 'px').join(' ');
  let h = '';
  if (c.head) h += '<div class="sh-row head" style="grid-template-columns:' + tpl + '">' + c.head.map((x, i) => '<span class="' + (i ? 'c' : '') + '">' + esc(x) + '</span>').join('') + '</div>';
  c.rows.forEach((r, i) => {
    h += '<div class="sh-row' + (r.gold ? ' gold' : '') + (r.dim ? ' dim' : '') + '" style="--i:' + i + ';grid-template-columns:' + tpl + '"><span class="nmx">' + r.n + '</span>' +
      r.c.map((x) => '<span class="c">' + x + '</span>').join('') + '</div>';
  });
  return h;
}
function sheet(c) {
  return '<div class="sh-left"><div class="sh-title">' + c.title + '</div><div class="sh-sub">' + c.sub + '</div>' + rowsHtml(c) +
    (c.foot ? '<div class="sh-foot">' + c.foot + '</div>' : '') + '</div><div class="sh-right">' + emblem(c.team) + '</div>';
}
function squadHtml(m, tsub) {
  const col = (tm) => '<div><div class="sq-h">' + (tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : '') + '<span>' + nameHtml(tm.name) + '</span></div>' +
    ((tm.players || []).length
      ? tm.players.map((p, i) => '<div class="sh-row" style="--i:' + i + ';grid-template-columns:1fr 90px"><span class="nmx">' + nameHtml(p) + '</span><span class="c">#' + (i + 1) + '</span></div>').join('')
      : '<div class="sh-row" style="grid-template-columns:1fr"><span class="nmx">No players added</span></div>') + '</div>';
  return '<div class="sq"><div class="sq-t">Squads · ' + tsub + '</div><div class="sq-g">' + col(m.team1) + col(m.team2) + '</div></div>';
}

/* ---------- which graphic to show ---------- */
function build(k, m, ov, t) {
  const L = m.live, bt = team(m, L.bat), bo = team(m, L.bowl);
  const left = m.overs * 6 - L.balls;
  const need = L.target ? L.target - L.runs : 0;
  const S = (x) => ['strip', x];
  const P = (title, body) => ['panel', title, body];
  const SH = (c) => ['sheet', sheet(c)];
  const tsub = esc((t && t.name ? t.name : 'CrickBD') + ' · Match ' + m.no);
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
        team: tm, title: nameHtml(tm.name), sub: tsub + ' · Playing XI', cols: [120], foot: toss,
        rows: pl.length ? pl.map((p, i) => ({ n: nameHtml(p), c: ['#' + (i + 1)] })) : [{ n: 'No players added', c: [''] }]
      });
    }
    case 'squad': return ['sheet', squadHtml(m, tsub)];

    case 'batt': {
      const list = battersNow(L);
      const rows = battingRows(list);
      const seen = new Set(list.map((p) => p.name));
      (bt.players || []).filter((n) => !seen.has(n)).forEach((n) => rows.push({ n: nameHtml(n), c: ['—', '—', '—'], dim: true }));
      return SH({ team: bt, title: nameHtml(bt.name), sub: tsub + ' · Batting', head: BAT_HEAD, cols: BAT_COLS, rows: rows.slice(0, 11) });
    }
    case 'bowl': {
      const rows = bowlingRows(Object.values(L.bowlers || {}));
      return SH({ team: bo, title: nameHtml(bo.name), sub: tsub + ' · Bowling', head: BOWL_HEAD, cols: BOWL_COLS, rows: rows.length ? rows : noBowler });
    }
    case 'match': {
      const row = (n) => {
        const sc = n === L.bat ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : (m.score[n] && L.inn === 2 ? m.score[n] : null);
        return { n: nameHtml(team(m, n).name), c: [sc ? '<b>' + sc.runs + '-' + sc.wickets + '</b>' : '-', sc ? ovs(sc.balls) : ''], gold: n === L.bat };
      };
      const sub = L.done ? m.result : (L.inn === 2 ? 'Target ' + L.target : '1st innings in progress');
      return SH({ team: bt, title: '<b>Match</b> Summary', sub: tsub, head: ['Team', 'Score', 'Overs'], cols: [230, 190], rows: [row(1), row(2)], foot: esc(sub) });
    }
    case 'topRun': {
      const rows = battingRows(battersNow(L).slice().sort((a, b) => b.r - a.r).slice(0, 3));
      return SH({ team: bt, title: '<b>Top</b> Run Scorers', sub: tsub, head: BAT_HEAD, cols: BAT_COLS, rows });
    }
    case 'topWicket': {
      const rows = bowlingRows(Object.values(L.bowlers || {}).sort((a, b) => b.w - a.w).slice(0, 3));
      return SH({ team: bo, title: '<b>Top</b> Wicket Takers', sub: tsub, head: BOWL_HEAD, cols: BOWL_COLS, rows: rows.length ? rows : noBowler });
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
const logoIn = (tm) => (tm.logo ? '<img alt="" src="' + esc(tm.logo) + '">' : esc(tm.short));
let lastRaw = '', lastStrip = '', lastPanel = '', lastSheet = '', lastSheetKey = '';

function tick() {
  const raw = localStorage.getItem('crickbd_current_match') + '|' + localStorage.getItem('crickbd_overlay') + '|' + localStorage.getItem('crickbd_current_tournament');
  if (raw === lastRaw) return;
  lastRaw = raw;

  const m = read('crickbd_current_match');
  const ov = read('crickbd_overlay') || {};
  const t = read('crickbd_current_tournament');
  if (!m || !m.live) return;
  const L = m.live;

  const forced = params.get('theme');
  const want = forced ? Number(forced) : (ov.theme || 1);
  const th = [1, 2, 3, 4].indexOf(want) > -1 ? want : 1;
  [1, 2, 3, 4].forEach((n) => stage.classList.toggle('t' + n, th === n));
  stage.classList.toggle('hide', !!ov.hide);
  applyColors(ov);

  detectEvents(m);

  const bat = team(m, L.bat), bowl = team(m, L.bowl);
  const s = L.striker, n = L.non;
  const b = L.bowler ? L.bowlers[L.bowler] : null;
  $('bug').style.display = (th === 1 || th === 2) ? '' : 'none';
  $('bug3').style.display = th === 3 ? '' : 'none';
  $('bug4').style.display = th === 4 ? '' : 'none';

  if (th === 3) {
    /* theme 3 (BBL style bar) */
    $('bug3').classList.remove('off');
    $('xLogoL').innerHTML = logoIn(bat);
    $('xLogoR').innerHTML = logoIn(bowl);
    $('xRuns').textContent = L.runs;
    $('xWkts').textContent = L.wkts;
    $('xOvers').textContent = ovs(L.balls);
    const cell = (p) => (p ? '<span class="xn">' + esc(p.name) + '</span><b>' + p.r + '</b><em>' + p.b + '</em>' : '<span class="xn">-</span>');
    $('xB1').innerHTML = cell(s);
    $('xB2').innerHTML = cell(n);

    const rem = m.overs * 6 - L.balls;
    const crr = L.balls ? L.runs / (L.balls / 6) : 0;
    const proj = (rt) => L.runs + Math.round(rt * rem / 6);
    let pj;
    if (L.done) pj = esc(m.result);
    else if (L.inn === 2) {
      const need = Math.max(L.target - L.runs, 0);
      pj = 'Need <b>' + need + '</b> from <b>' + rem + '</b> balls · RRR <b>' + (rem > 0 ? rate(need, rem) : '0.00') + '</b>';
    } else {
      pj = 'Projected: current <b>' + proj(crr) + '</b> 6 RPO <b>' + proj(6) + '</b> 8 RPO <b>' + proj(8) + '</b> 10 RPO <b>' + proj(10) + '</b>';
    }
    if (ov.speed && ov.speedVal) pj += ' · ' + esc(ov.speedVal) + ' km/h';
    $('xProj').innerHTML = pj;

    $('xBn').innerHTML = b
      ? '<span class="bnm">' + esc(b.name) + '</span><span class="bst"><b>' + b.w + ' - ' + b.r + '</b><em>' + ovs(b.b) + '</em></span>'
      : '<span class="bnm">-</span>';
    const balls = (L.over || []).map((x) => {
      const c = x === '4' ? 'f' : x === '6' ? 's' : /W/.test(x) ? 'w' : 'n';
      return '<i class="' + c + '">' + esc(x) + '</i>';
    });
    while (balls.length < 6) balls.push('<i></i>');
    $('xBalls').innerHTML = balls.join('');
  } else if (th === 4) {
    /* theme 4 (Retro Pulse) */
    $('bug4').classList.remove('off');
    const pp = m.overs >= 40 ? 10 : Math.max(1, Math.round(m.overs * 0.3));
    $('rTeam').textContent = bat.short;
    $('rTeam2').textContent = bowl.short;
    $('rScore').textContent = L.runs + '-' + L.wkts;
    $('rPP').hidden = !(L.balls < pp * 6 && !L.done);
    $('rToss').textContent = L.done ? (m.result || '') : 'TOSS : ' + team(m, m.toss.winner).short + (ov.speed && ov.speedVal ? ' · ' + ov.speedVal + ' KM/H' : '');
    $('rOvr').textContent = ovs(L.balls) + '(' + m.overs + ')';
    const line = (p, mark) => p
      ? '<span class="ic">' + (mark ? CHECK_IC : '') + '</span><span class="nm">' + esc(p.name) + '</span><b>' + p.r + '(' + p.b + ')</b>'
      : '<span class="ic"></span><span class="nm">-</span>';
    $('rB1').innerHTML = line(s, true);
    $('rB2').innerHTML = line(n, false);
    if (L.inn === 2 && L.target) { $('rTL').textContent = 'TARGET'; $('rTV').textContent = L.target; }
    else { $('rTL').textContent = 'CRR'; $('rTV').textContent = rate(L.runs, L.balls); }
    $('rBw').innerHTML = b
      ? '<span class="ic">' + BALL_IC + '</span><span class="nm">' + esc(b.name) + '</span><b>' + b.w + '-' + b.r + ' (' + ovs(b.b) + ')</b>'
      : '<span class="ic"></span><span class="nm">-</span>';
    const dots = (L.over || []).slice(-8).map((x) => {
      let c = '', txt = x;
      if (/^Wd/i.test(x)) { c = 'x'; txt = 'wd'; }
      else if (/^Nb/i.test(x)) { c = 'x'; txt = 'nb'; }
      else if (/W/.test(x)) { c = 'w'; txt = 'W'; }
      else if (x === '4') c = 'f';
      else if (x === '6') c = 's';
      else if (/^(B|Lb)/.test(x)) { c = 'x'; txt = x.toLowerCase(); }
      return '<i class="' + c + '">' + esc(txt) + '</i>';
    });
    while (dots.length < 6) dots.push('<i class="e"></i>');
    $('rBalls').innerHTML = dots.join('');
  } else {
    /* theme 1 and 2 score bug */
    $('bug').classList.remove('off');
    $('bTour').textContent = t && t.name ? t.name : 'CRICKBD';
    $('bInn').textContent = L.inn === 2 ? '2ND INNINGS · TARGET ' + L.target : '1ST INNINGS';
    $('bTeam').textContent = bat.short;
    $('bTeam2').textContent = bowl.short;
    $('bRuns').textContent = L.runs;
    $('bWkts').textContent = L.wkts;
    $('bOvers').textContent = ovs(L.balls);
    $('bCrr').textContent = rate(L.runs, L.balls);
    $('bS1n').textContent = s ? s.name + ' *' : '-';
    $('bS1r').textContent = s ? s.r : '';
    $('bS1b').textContent = s ? '(' + s.b + ')' : '';
    $('bS2n').textContent = n ? n.name : '-';
    $('bS2r').textContent = n ? n.r : '';
    $('bS2b').textContent = n ? '(' + n.b + ')' : '';
    $('bBn').textContent = b ? b.name : '-';
    $('bBf').textContent = b ? b.w + '-' + b.r + ' (' + ovs(b.b) + ')' : '';
    $('bBalls').innerHTML = (L.over || []).map((x) => {
      const c = x === '4' ? 'f' : x === '6' ? 's' : /W/.test(x) ? 'w' : '';
      return '<i class="' + c + '">' + esc(x) + '</i>';
    }).join('');
    let sub;
    if (L.done) sub = m.result;
    else if (L.inn === 2) {
      const left = m.overs * 6 - L.balls, need = Math.max(L.target - L.runs, 0);
      sub = bat.short + ' need ' + need + ' from ' + left + ' balls · RRR ' + (left > 0 ? rate(need, left) : '0.00');
    } else sub = team(m, m.toss.winner).short + ' won the toss · elected to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl');
    if (ov.speed && ov.speedVal) sub += ' · ' + ov.speedVal + ' km/h';
    $('bSub').textContent = sub;
  }

  /* strip / sheet / panel (redraw only when the content changes, so animations do not restart) */
  const strip = $('strip'), screen = $('screen'), shEl = $('sheet');
  const r = ov.screen && ov.screen !== 'none' ? build(ov.screen, m, ov, t) : null;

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
      shEl.classList.toggle('still', lastSheetKey === ov.screen && shEl.classList.contains('show'));
      shEl.querySelector('.sh-in').innerHTML = r[1];
      lastSheet = r[1];
      lastSheetKey = ov.screen;
    }
    shEl.classList.add('show');
  } else { shEl.classList.remove('show'); lastSheet = ''; lastSheetKey = ''; }
}

addEventListener('storage', tick);
setInterval(tick, 400);
tick();
