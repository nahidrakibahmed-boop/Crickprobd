/* Part 5B – extra overlay graphics. Loaded before overlay.js */
const liveBats = (L) => (L.out || []).filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean));

function tourStats(m) {
  const all = read('crickbd_matches') || [];
  const list = all.filter((x) => x.id !== m.id && x.tournamentId === m.tournamentId).concat([m]);
  const bat = {}, bowl = {};
  const ab = (p) => {
    const o = bat[p.name] || (bat[p.name] = { name: p.name, r: 0, b: 0, f: 0, s: 0, n: 0 });
    o.r += p.r; o.b += p.b; o.f += p.f || 0; o.s += p.s || 0; o.n++;
  };
  const aw = (p) => {
    const o = bowl[p.name] || (bowl[p.name] = { name: p.name, b: 0, r: 0, w: 0 });
    o.b += p.b; o.r += p.r; o.w += p.w;
  };
  list.forEach((x) => {
    (x.archive || []).forEach((a) => { a.bats.forEach(ab); a.bowls.forEach(aw); });
    if (x.live && !x.live.done) {
      liveBats(x.live).forEach(ab);
      Object.values(x.live.bowlers || {}).forEach(aw);
    }
  });
  return { bat: Object.values(bat), bowl: Object.values(bowl) };
}

function pointTable(m) {
  const all = read('crickbd_matches') || [];
  const list = all.filter((x) => x.id !== m.id && x.tournamentId === m.tournamentId).concat([m]);
  const T = {};
  const get = (n) => T[n] || (T[n] = { name: n, p: 0, w: 0, l: 0, t: 0, pts: 0 });
  list.forEach((x) => {
    if (!(x.live && x.live.done) || !x.winner) return;
    const a = get(x.team1.name), b = get(x.team2.name);
    a.p++; b.p++;
    if (x.winner === 'tie') { a.t++; b.t++; a.pts++; b.pts++; }
    else {
      const w = x.winner === a.name ? a : b, l = w === a ? b : a;
      w.w++; w.pts += 2; l.l++;
    }
  });
  return Object.values(T).sort((a, b) => b.pts - a.pts || b.w - a.w);
}

function winProb(m) {
  const L = m.live;
  if (L.inn !== 2 || !L.target) return null;
  const left = m.overs * 6 - L.balls, need = L.target - L.runs;
  if (need <= 0) return 100;
  if (left <= 0 || L.wkts >= m.players - 1) return 0;
  const rpb = L.balls >= 12 ? L.runs / L.balls : (L.target - 1) / (m.overs * 6);
  const wf = 1 - 0.6 * Math.pow(L.wkts / (m.players - 1), 1.3);
  const projected = left * rpb * wf;
  const sd = Math.max(6, Math.sqrt(left) * 1.6);
  const p = 100 / (1 + Math.exp(-1.7 * (projected - need) / sd));
  return Math.min(99, Math.max(1, Math.round(p)));
}

const gridRow = (cols, cells, h) =>
  '<div class="tr' + (h ? ' h' : '') + '" style="grid-template-columns:' + cols + '">' +
  cells.map((c) => '<span>' + c + '</span>').join('') + '</div>';

function countTable(list, key, label) {
  let h = gridRow('1fr 220px', ['Batter', label], true);
  list.slice(0, 5).forEach((p) => { h += gridRow('1fr 220px', [esc(p.name), '<b>' + (p[key] || 0) + '</b>']); });
  return h;
}

function card(name, l1, l2) {
  return '<div class="huge" style="font-size:96px">' + esc(name) + '</div><div class="mid">' + l1 + '</div>' + (l2 ? '<div class="mid">' + l2 + '</div>' : '');
}

function wagonSvg(L) {
  let s = '<svg viewBox="0 0 700 700"><circle cx="350" cy="350" r="320" fill="rgba(255,255,255,.06)" stroke="#fff" stroke-width="4"/>' +
          '<circle cx="350" cy="350" r="160" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-dasharray="10 10"/>' +
          '<rect x="336" y="290" width="28" height="120" fill="rgba(255,255,255,.35)"/>';
  (L.wag || []).filter((w) => w.inn === L.inn).forEach((w) => {
    const a = ((w.z - 1) * 45) * Math.PI / 180;
    const len = w.r >= 4 ? 310 : 120 + w.r * 40;
    const col = w.r === 6 ? 'var(--acc)' : w.r === 4 ? 'var(--acc2)' : '#fff';
    s += '<line x1="350" y1="350" x2="' + (350 + len * Math.sin(a)).toFixed(1) + '" y2="' + (350 - len * Math.cos(a)).toFixed(1) +
         '" stroke-width="8" stroke-linecap="round" style="stroke:' + col + '"/>';
  });
  return s + '</svg>';
}

window.buildExtra = function (k, m, ov, t) {
  const L = m.live, bt = team(m, L.bat);
  const P = (title, body) => ['panel', title, body];
  const S = (x) => ['strip', x];
  const bats = battersNow(L);

  switch (k) {
    case 'weather': return S('Weather: ' + (ov.weather || 'Clear'));

    case 'wagon':
      return P('Wagon Wheel · ' + bt.short,
        '<div class="wagw">' + wagonSvg(L) +
        '<ul><li><i class="dot" style="background:var(--acc)"></i> Six</li><li><i class="dot" style="background:var(--acc2)"></i> Four</li><li><i class="dot" style="background:#fff"></i> 1, 2, 3</li></ul></div>');

    case 'partnership':
      return P('Partnership',
        '<div class="huge">' + L.pr + ' <small>(' + L.pb + ')</small></div><div class="mid">' +
        esc(L.striker ? L.striker.name : '') + ' &amp; ' + esc(L.non ? L.non.name : '') + '</div>');

    case 'partnership2': {
      const p = L.lastP;
      return P('Previous Partnership', p
        ? '<div class="huge">' + p.runs + ' <small>(' + p.balls + ')</small></div><div class="mid">' + esc(p.a) + ' &amp; ' + esc(p.b) + '</div>'
        : '<div class="mid">No wicket has fallen yet</div>');
    }

    case 'playerPos': {
      let h = gridRow('120px 1fr 160px', ['No.', 'Batter', 'Score'], true);
      bats.forEach((p, i) => { h += gridRow('120px 1fr 160px', [i + 1, esc(p.name), '<b>' + p.r + '</b> (' + p.b + ')']); });
      return P('Batting Order', h);
    }

    case 'thisStage':
      return P('This Stage',
        '<div class="huge">' + esc(m.type || 'Match ' + m.no) + '</div><div class="mid">' + esc(m.team1.name) + ' vs ' + esc(m.team2.name) + '</div>');

    case 'bar': case 'line': {
      const n = Math.max(0, ...Object.keys(L.ovr || {}).map(Number)) + 1;
      const vals = [];
      for (let i = 0; i < n; i++) vals.push((L.ovr || {})[i] || 0);
      if (!L.balls && !L.runs) return P('Runs per Over', '<div class="mid">No overs yet</div>');
      if (k === 'bar') {
        const mx = Math.max(1, ...vals);
        return P('Runs per Over',
          '<div class="bars">' + vals.map((v, i) => '<div>' + v + '<i style="height:' + Math.round(v / mx * 260) + 'px"></i><small>' + (i + 1) + '</small></div>').join('') + '</div>');
      }
      let c = 0;
      const cum = vals.map((v) => (c += v));
      const mx = Math.max(1, c), W = 1100, H = 320;
      const pts = cum.map((v, i) => (cum.length > 1 ? 30 + i * (W - 60) / (cum.length - 1) : W / 2).toFixed(0) + ',' + (H - 20 - v / mx * (H - 60)).toFixed(0)).join(' ');
      return P('Run Progression',
        '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:360px"><polyline points="' + pts + '" fill="none" stroke-width="8" stroke-linejoin="round" style="stroke:var(--acc)"/></svg>' +
        '<div class="mid">' + L.runs + ' runs after ' + ovs(L.balls) + ' overs</div>');
    }

    case 'p1': { const p = L.striker; return P('Batter', p ? card(p.name, '<b style="color:var(--acc)">' + p.r + '</b> (' + p.b + ') · SR ' + sr(p.r, p.b), '4s ' + (p.f || 0) + ' · 6s ' + (p.s || 0)) : '<div class="mid">-</div>'); }
    case 'p2': { const p = L.non; return P('Batter', p ? card(p.name, '<b style="color:var(--acc)">' + p.r + '</b> (' + p.b + ') · SR ' + sr(p.r, p.b), '4s ' + (p.f || 0) + ' · 6s ' + (p.s || 0)) : '<div class="mid">-</div>'); }
    case 'p3': { const p = L.bowler ? L.bowlers[L.bowler] : null; return P('Bowler', p ? card(p.name, '<b style="color:var(--acc)">' + p.w + '-' + p.r + '</b> (' + ovs(p.b) + ' ov)', 'Economy ' + rate(p.r, p.b)) : '<div class="mid">-</div>'); }

    case 'innSix': return P('Innings Sixes', countTable(bats.slice().sort((a, b) => (b.s || 0) - (a.s || 0)), 's', 'Sixes'));
    case 'innFour': return P('Innings Fours', countTable(bats.slice().sort((a, b) => (b.f || 0) - (a.f || 0)), 'f', 'Fours'));
    case 'tourSix': return P('Tournament Sixes', countTable(tourStats(m).bat.sort((a, b) => b.s - a.s), 's', 'Sixes'));
    case 'tourFour': return P('Tournament Fours', countTable(tourStats(m).bat.sort((a, b) => b.f - a.f), 'f', 'Fours'));

    case 'playerTour': {
      const ts = tourStats(m), b = ts.bat.find((x) => x.name === ov.player), w = ts.bowl.find((x) => x.name === ov.player);
      let h = '<div class="huge" style="font-size:80px">' + esc(ov.player) + '</div>';
      if (b) h += '<div class="mid">Batting: <b style="color:var(--acc)">' + b.r + '</b> runs · ' + b.n + ' inns · SR ' + sr(b.r, b.b) + ' · 4s ' + b.f + ' · 6s ' + b.s + '</div>';
      if (w) h += '<div class="mid">Bowling: <b style="color:var(--acc)">' + w.w + '</b> wkts · ' + w.r + ' runs · ' + ovs(w.b) + ' ov</div>';
      return P('Tournament Stats', h);
    }

    case 'pointTable': {
      let h = gridRow('1fr 110px 110px 110px 130px', ['Team', 'P', 'W', 'L', 'Pts'], true);
      const rows = pointTable(m);
      if (!rows.length) return P('Point Table', '<div class="mid">No completed matches yet</div>');
      rows.forEach((r) => { h += gridRow('1fr 110px 110px 110px 130px', [esc(r.name), r.p, r.w, r.l, '<b>' + r.pts + '</b>']); });
      return P('Point Table', h);
    }

    case 'winfire': {
      const p = winProb(m);
      if (p === null) {
        const proj = L.balls > 0 ? Math.round(L.runs / L.balls * m.overs * 6) : 0;
        return P('Projected Score', '<div class="huge">' + proj + '</div><div class="mid">at current run rate ' + rate(L.runs, L.balls) + '</div>');
      }
      const o = team(m, L.bowl);
      return P('Win Probability',
        '<div class="prob"><span>' + esc(bt.short) + ' <b>' + p + '%</b></span><span><b>' + (100 - p) + '%</b> ' + esc(o.short) + '</span></div>' +
        '<div class="pbar"><i style="width:' + p + '%"></i></div><div class="mid" style="font-size:26px">Estimate based on run rate and wickets</div>');
    }

    default: return null;
  }
};
