const $ = (id) => document.getElementById(id);
const stage = $('stage');
const params = new URLSearchParams(location.search);
if (params.get('bg') === '1') document.body.classList.add('preview');

/* ---------- fit to any window (exact 1:1 at 1920x1080) ---------- */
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

/* ---------- 4 / 6 / wicket pop-up ---------- */
let prev = null;
function pop(text, cls) {
  const p = $('pop');
  p.className = '';
  void p.offsetWidth;
  p.textContent = text;
  p.className = cls + ' go';
}
function detectEvents(m) {
  const L = m.live;
  if (prev && prev.mid === m.id && prev.inn === L.inn) {
    const dr = L.runs - prev.runs, dw = L.wkts - prev.wkts, db = L.balls - prev.balls;
    if (dw > 0) pop('WICKET', 'w');
    else if (dr === 4 && db === 1) pop('FOUR', 'f');
    else if (dr === 6 && db === 1) pop('SIX', 's');
  }
  prev = { mid: m.id, inn: L.inn, runs: L.runs, wkts: L.wkts, balls: L.balls };
}

/* ---------- screens ---------- */
function battersNow(L) {
  const out = (L.out || []).filter((x) => x.inn === L.inn);
  return out.concat([L.striker, L.non].filter(Boolean));
}
function batTable(list) {
  let h = '<div class="tr h"><span>Batter</span><span>Runs</span><span>Balls</span><span>4s / 6s</span></div>';
  list.forEach((p) => {
    h += '<div class="tr"><span>' + esc(p.name) + '</span><span><b>' + p.r + '</b></span><span>' + p.b + '</span><span>' + (p.f || 0) + ' / ' + (p.s || 0) + '</span></div>';
  });
  return h;
}
function bowlTable(list) {
  let h = '<div class="tr h"><span>Bowler</span><span>Overs</span><span>Runs</span><span>Wickets</span></div>';
  list.forEach((p) => {
    h += '<div class="tr"><span>' + esc(p.name) + '</span><span>' + ovs(p.b) + '</span><span>' + p.r + '</span><span><b>' + p.w + '</b></span></div>';
  });
  return h;
}

function build(k, m, ov, t) {
  const L = m.live, bt = team(m, L.bat);
  const left = m.overs * 6 - L.balls;
  const need = L.target ? L.target - L.runs : 0;
  const S = (x) => ['strip', x];
  const P = (title, body) => ['panel', title, body];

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
    case 'toss': {
      const w = team(m, m.toss.winner);
      return P('Toss', '<div class="huge">' + esc(w.name) + '</div><div class="mid">won the toss and elected to ' + (m.toss.choice === 'bat' ? 'bat' : 'bowl') + ' first</div>');
    }
    case 'tourName':
      return P('Tournament', '<div class="huge">' + esc(t ? t.name : 'CrickBD') + '</div><div class="mid">' + esc(t ? t.place : '') + (t && t.sponsor ? ' · ' + esc(t.sponsor) : '') + '</div>');
    case 'opening':
      return P('Match ' + m.no + (m.type ? ' · ' + esc(m.type) : ''),
        '<div class="vs"><span>' + esc(m.team1.name) + '</span><i>VS</i><span>' + esc(m.team2.name) + '</span></div><div class="mid">' + esc(m.venue || '') + ' · ' + m.overs + ' overs</div>');
    case 'team1': case 'team2': case 'squad': {
      const tm = k === 'team2' ? m.team2 : m.team1;
      return k === 'squad'
        ? P('Squads', '<div class="vs"><span>' + esc(m.team1.name) + '</span><i>VS</i><span>' + esc(m.team2.name) + '</span></div>')
        : P('Team', '<div class="huge">' + esc(tm.name) + '</div><div class="mid">' + esc(tm.short) + '</div>');
    }
    case 'match': {
      const row = (n) => {
        const sc = n === L.bat ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : (m.score[n] && L.inn === 2 ? m.score[n] : null);
        return '<div class="tr" style="grid-template-columns:1fr 200px 200px"><span>' + esc(team(m, n).name) + '</span><span><b>' + (sc ? sc.runs + '-' + sc.wickets : '-') + '</b></span><span>' + (sc ? ovs(sc.balls) : '') + '</span></div>';
      };
      let sub = L.done ? m.result : (L.inn === 2 ? 'Target ' + L.target : '1st innings');
      return P('Match Summary', row(1) + row(2) + '<div class="res">' + esc(sub) + '</div>');
    }
    case 'batt': return P('Batting', batTable(battersNow(L)));
    case 'bowl': return P('Bowling', bowlTable(Object.values(L.bowlers || {})));
    case 'topRun': return P('Top Run Scorers', batTable(battersNow(L).sort((a, b) => b.r - a.r).slice(0, 3)));
    case 'topWicket': return P('Top Wicket Takers', bowlTable(Object.values(L.bowlers || {}).sort((a, b) => b.w - a.w).slice(0, 3)));
    case 'newBatter': return P('New Batter', '<div class="huge">' + esc(ov.name) + '</div>');
    case 'newBowler': return P('New Bowler', '<div class="huge">' + esc(ov.name) + '</div>');
    case 'motm': return P('Man of the Match', '<div class="huge">' + esc(ov.player) + '</div>');
    case 'playerMatch': {
      const bat = battersNow(L).find((x) => x.name === ov.player);
      const bo = (L.bowlers || {})[ov.player];
      let h = '<div class="huge" style="font-size:80px">' + esc(ov.player) + '</div>';
      if (bat) h += '<div class="mid">Batting: <b style="color:var(--acc)">' + bat.r + '</b> (' + bat.b + ') · SR ' + sr(bat.r, bat.b) + ' · 4s ' + (bat.f || 0) + ' · 6s ' + (bat.s || 0) + '</div>';
      if (bo) h += '<div class="mid">Bowling: <b style="color:var(--acc)">' + bo.w + '-' + bo.r + '</b> (' + ovs(bo.b) + ' ov)</div>';
      return P('This Match', h);
    }
    default: return window.buildExtra ? window.buildExtra(k, m, ov, t) : null;
  }
}

/* ---------- main draw ---------- */
let lastRaw = '';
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
  const theme = forced ? Number(forced) : (ov.theme || 1);
  stage.classList.toggle('t1', theme !== 2);
  stage.classList.toggle('t2', theme === 2);
  stage.classList.toggle('hide', !!ov.hide);

  detectEvents(m);

  /* score bug */
  const bat = team(m, L.bat);
  $('bug').classList.remove('off');
  $('bTour').textContent = t && t.name ? t.name : 'CRICKBD';
  $('bTeam').textContent = bat.short;
  $('bRuns').textContent = L.runs;
  $('bWkts').textContent = L.wkts;
  $('bOvers').textContent = ovs(L.balls);

  const s = L.striker, n = L.non;
  $('bS1n').textContent = s ? s.name + ' *' : '-';
  $('bS1r').textContent = s ? s.r : '';
  $('bS1b').textContent = s ? '(' + s.b + ')' : '';
  $('bS2n').textContent = n ? n.name : '-';
  $('bS2r').textContent = n ? n.r : '';
  $('bS2b').textContent = n ? '(' + n.b + ')' : '';

  const b = L.bowler ? L.bowlers[L.bowler] : null;
  $('bBn').textContent = b ? b.name : '-';
  $('bBf').textContent = b ? b.w + '-' + b.r + ' (' + ovs(b.b) + ')' : '';
  $('bBalls').innerHTML = (L.over || []).map((x) => {
    const c = x === '4' ? 'f' : x === '6' ? 's' : /W/.test(x) ? 'w' : '';
    return '<i class="' + c + '">' + esc(x) + '</i>';
  }).join('');

  let sub;
  if (L.done) sub = m.result;
  else if (L.inn === 2) sub = bat.short + ' need ' + Math.max(L.target - L.runs, 0) + ' from ' + (m.overs * 6 - L.balls) + ' balls';
  else sub = 'CRR ' + rate(L.runs, L.balls) + ' · ' + esc(team(m, m.toss.winner).short) + ' won the toss';
  if (ov.speed && ov.speedVal) sub += ' · ' + ov.speedVal + ' km/h';
  $('bSub').innerHTML = sub;

  /* strip or panel */
  const strip = $('strip'), screen = $('screen');
  const r = ov.screen && ov.screen !== 'none' ? build(ov.screen, m, ov, t) : null;
  if (r && r[0] === 'strip') {
    strip.textContent = r[1];
    strip.classList.add('show');
  } else strip.classList.remove('show');
  if (r && r[0] === 'panel') {
    screen.innerHTML = '<div class="p-head">' + r[1] + '</div><div class="p-body">' + r[2] + '</div>';
    screen.classList.add('show');
  } else screen.classList.remove('show');
}

addEventListener('storage', tick);
setInterval(tick, 400);
tick();
