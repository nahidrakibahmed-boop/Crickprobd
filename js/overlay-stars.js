/* TV style player cards for every theme. Colours follow the theme / Overlay Studio. */
(function () {
  'use strict';
  const css = document.createElement('style');
  css.textContent = `
#screen:has(.sc){background:none!important;border:0!important;box-shadow:none!important;padding:0!important;overflow:visible!important}
#screen:has(.sc)::before,#screen:has(.sc)::after,#screen:has(.sc) .p-head{display:none!important}
#screen:has(.sc) .p-body{background:none!important;border:0!important;padding:0!important;max-height:none!important;overflow:visible!important}
.sc{position:relative;height:640px;font-family:'Barlow Condensed',sans-serif;color:#fff;text-transform:uppercase}
.sc .fan{position:absolute;bottom:110px;width:440px;height:470px}
.sc .fan i{position:absolute;inset:0;clip-path:polygon(0 8%,100% 0,78% 100%,22% 100%)}
.sc .fan i:nth-child(1){background:var(--c1);rotate:-14deg}
.sc .fan i:nth-child(2){background:var(--acc2);rotate:9deg;scale:.94}
.sc .fan i:nth-child(3){background:linear-gradient(160deg,var(--acc),var(--c2));scale:.86}
.sc .ph{position:absolute;bottom:118px;width:400px;height:480px;object-fit:cover;object-position:top;z-index:2;filter:drop-shadow(0 10px 18px #0008);animation:scUp .6s both}
.sc.duo .ph{width:330px;height:420px}.sc.duo .fan{width:370px}
.sc.duo .fan.r{scale:-1 1}
.sc .vs{position:absolute;left:50%;margin-left:-62px;bottom:4px;width:124px;height:124px;z-index:4;display:flex;align-items:center;justify-content:center;border-radius:50%;border:6px solid #fff;background:linear-gradient(160deg,var(--acc),var(--acc2));color:#04130c;font-size:60px;font-weight:700;font-style:italic;box-shadow:0 0 24px var(--acc2)}
.sc.open .bar{padding:0 18px}.sc.open .bar>div{width:380px;text-align:center!important}
.sc.open .row{font-size:40px}
.sc .bar{overflow:hidden}
.sc .l{left:40px}.sc .r{right:40px}
.sc .tt{position:absolute;left:490px;top:40px;font-size:72px;font-weight:700;letter-spacing:3px;text-shadow:0 4px 0 #0007}
.sc .box{position:absolute;left:430px;right:20px;bottom:118px;padding:14px 40px 14px 80px;border:4px solid #fff;border-radius:26px 26px 0 0;background:linear-gradient(120deg,var(--c2),var(--c1));animation:scIn .5s both}
.sc.duo .box{left:400px;right:400px;padding:14px 34px}
.sc.duo .tt{left:0;right:0;text-align:center}
.sc .row{display:flex;justify-content:space-between;gap:20px;font-size:52px;font-weight:700;line-height:80px;border-bottom:2px solid;border-image:linear-gradient(90deg,transparent,var(--acc),transparent) 1}
.sc .row:last-child{border:0}
.sc .bar{position:absolute;left:0;right:0;bottom:10px;height:112px;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:30px;padding:0 70px;background:linear-gradient(90deg,var(--acc2),var(--c1));border-top:6px solid #fff;clip-path:polygon(0 0,100% 0,96% 100%,4% 100%);text-shadow:0 2px 4px #000a}
.sc .bar b{font-size:60px;line-height:1;display:block;white-space:nowrap}
.sc .bar small{display:inline-block;font-size:32px;letter-spacing:2px}
/* ---- the standard design, the same on every theme ---- */
.sc{--acc:#f4c64f;--acc2:#4fd8ff}
.sc .fan i:nth-child(1),.sc .fan i:nth-child(2){display:none}
.sc .fan i:nth-child(3){rotate:none;scale:1;background:radial-gradient(ellipse 16px 11px,#ffffff8c 60%,transparent 64%) 0 0/54px 42px,radial-gradient(ellipse 16px 11px,#ffffff8c 60%,transparent 64%) 27px 21px/54px 42px,linear-gradient(165deg,#e4ff1f,#4dff6a 45%,#14e6c8)}
.sc .fan::before{content:'';position:absolute;inset:0 10px 20px;border:7px solid #12d9d6;box-shadow:0 0 26px #19f0ea,inset 0 0 22px #19f0ea}
.sc .tt{top:16px;font-size:68px}
.sc .box{top:140px;overflow:hidden;border:3px solid #fff;background:radial-gradient(circle,transparent 17px,#6fb4ff40 18px,transparent 20px) 0 0/34px 34px,linear-gradient(120deg,#1656b8,#081c52 55%,#031026)}
.sc .row{font-size:46px;line-height:68px}
.sc .bar{left:10px;right:10px;border:5px solid #fff;border-radius:80px;clip-path:none;box-shadow:0 0 30px #35d8ff;text-shadow:none;background:radial-gradient(circle,#ffffff26 2px,transparent 3px) 0 0/26px 22px,linear-gradient(90deg,#55e0ff,#2a9be8 45%,#0b3d9e)}
.sc .bar b{color:#04122e;font-size:74px}
.sc .bar small{color:#fff}
.sc:not(.duo) .bar small{display:none}
.sc.duo .bar b{font-size:64px}
.sc.duo .tt{top:10px}
.sc.open .box{top:130px}.sc.open .row{font-size:40px;line-height:68px}
@keyframes scUp{from{opacity:0;transform:translateY(60px)}}
@keyframes scIn{from{opacity:0;transform:translateX(80px)}}`;
  document.head.appendChild(css);

  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const ov2 = (b) => Math.floor(b / 6) + '.' + (b % 6);
  const per = (a, b, x) => (b ? (a * x / b).toFixed(2) : '-');

  /* shadow figures for players without a photo */
  const shadow = (role) => 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" fill="#0b0f1c" stroke="#0b0f1c" stroke-linecap="round">' +
    (role === 'bowl'
      ? '<circle cx="96" cy="58" r="27"/><path d="M58 240 66 112Q96 82 132 108L140 240Z"/><path fill="none" stroke-width="20" d="M126 112 160 62 156 26M72 114 34 148 50 180"/><circle cx="156" cy="18" r="11"/>'
      : '<circle cx="92" cy="62" r="29"/><path d="M50 240 60 118Q92 88 126 116L138 240Z"/><path fill="none" stroke-width="20" d="M68 122 112 168 142 142M120 122 144 142"/><path fill="none" stroke-width="16" d="M142 142 176 34"/>') +
    '</svg>');
  const photo = (name, role, side) => {
    const p = get('crickbd_photos', {})[name];
    return '<div class="fan ' + side + '"><i data-e="pd_fan1"></i><i data-e="pd_fan2"></i><i data-e="pd_fan3"></i></div><img data-e="pd_ph" class="ph ' + side + '" alt="" src="' + esc(p || (window.CB_ART || {})[role] || shadow(role)) + '">';
  };
  const card = (title, rows, left, right, name, sub, name2, sub2) =>
    ['panel', '', '<div class="sc' + (right ? ' duo' : '') + '">' + left + (right || '').replace('data-e="pd_ph"', 'data-e="pd_ph2"') + '<div class="tt" data-e="pd_title">' + esc(title) + '</div><div class="box" data-e="pd_box">' +
      rows.map((r) => '<div class="row" data-e="pd_row"><span data-e="pd_lab">' + esc(r[0]) + '</span><span data-e="pd_val">' + esc(r[1]) + '</span></div>').join('') +
      '</div><div class="bar" data-e="pd_bar"><div><b data-e="pd_name">' + esc(name) + '</b><small data-e="pd_sub">' + esc(sub) + '</small></div>' +
      (name2 ? '<div style="text-align:right"><b data-e="pd_name2">' + esc(name2) + '</b><small data-e="pd_sub2">' + esc(sub2) + '</small></div>' : '') + '</div></div>'];

  /* career from every match saved on the scoring phone */
  function career(name, cur, role) {
    const list = get('crickbd_matches', []).filter((x) => String(x.id) !== String(cur.id)).concat(cur);
    let mats = 0, r = 0, b = 0, hs = 0, s = 0, w = 0, br = 0, bb = 0, four = 0, five = 0, best = null;
    list.forEach((m) => {
      const L = m.live, inns = (m.archive || []).slice();
      if (L && !L.done) inns.push({ bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers || {}) });
      let played = false;
      inns.forEach((i) => {
        i.bats.filter((p) => p.name === name).forEach((p) => { played = true; r += p.r; b += p.b; s += p.s || 0; hs = Math.max(hs, p.r); });
        i.bowls.filter((p) => p.name === name).forEach((p) => {
          played = true; w += p.w; br += p.r; bb += p.b;
          if (p.w >= 5) five++; else if (p.w === 4) four++;
          if (!best || p.w > best.w || (p.w === best.w && p.r < best.r)) best = p;
        });
      });
      if (played) mats++;
    });
    return role === 'bowl'
      ? [['Mats', mats], ['Wkts', w], ['BBM', best ? best.w + '/' + best.r : '-'], ['Econ', per(br, bb, 6)], ['4W/5W', four + '/' + five]]
      : [['Mats', mats], ['Runs', r], ['HS', hs], ['SR', per(r, b, 100)], ['Sixes', s]];
  }

  /* settings chosen on the scoring page */
  const mine = document.createElement('style');
  document.head.appendChild(mine);
  setInterval(() => {
    const s = get('crickbd_stars', {});
    let r = 'translate:' + (Number(s.x) || 0) + 'px ' + (Number(s.y) || 0) + 'px;scale:' + (Number(s.size) || 100) / 100 + ';';
    ['c1', 'acc', 'acc2'].forEach((k) => { if (/^#[0-9a-f]{6}$/i.test(s[k])) r += '--' + k + ':' + s[k] + ';'; });
    const text = '.sc{' + r + '}';
    if (mine.textContent !== text) mine.textContent = text;
  }, 500);

  /* remember first innings overs, for the comparison graphs */
  const firstKey = (m) => 'cb_ov1_' + m.id;
  function keepFirst() {
    const m = get('crickbd_current_match', null), L = m && m.live;
    if (L && L.inn === 1 && L.ovr && Object.keys(L.ovr).length) localStorage.setItem(firstKey(m), JSON.stringify(L.ovr));
  }
  setInterval(keepFirst, 700);

  const perOver = (o, balls) => {
    const n = Math.max(Math.ceil((balls || 0) / 6), ...Object.keys(o || {}).map((k) => Number(k) + 1), 0);
    return Array.from({ length: n }, (_, i) => (o || {})[i] || 0);
  };
  function compare(k, m) {
    const L = m.live;
    if (L.inn !== 2) return null;
    const first = (m.ovHist && m.ovHist[1]) || get(firstKey(m), null);
    if (!first) return null;
    const a = perOver(first), b = perOver(L.ovr, L.balls), n = Math.max(a.length, b.length, 1);
    const sum = (v) => { let c = 0; return v.map((x) => (c += x)); };
    const ca = sum(a), cb = sum(b), W = 1100, H = 320;
    const max = Math.max(1, ...(k === 'bar' ? a.concat(b) : ca.concat(cb)));
    const y = (v) => (H - 30 - v / max * (H - 70)).toFixed(0);
    let draw = '';
    if (k === 'bar') {
      const w = (W - 60) / n;
      [a, b].forEach((v, t) => v.forEach((r, i) => {
        const x = 30 + i * w + t * w * 0.42;
        draw += '<rect x="' + x + '" y="' + y(r) + '" width="' + w * 0.4 + '" height="' + (H - 30 - y(r)) + '" style="fill:var(' + (t ? '--acc' : '--acc2') + ')"/>' +
          '<text x="' + (x + w * 0.2) + '" y="' + (y(r) - 6) + '" text-anchor="middle" font-size="22" fill="#fff">' + r + '</text>';
      }));
      for (let i = 0; i < n; i++) draw += '<text x="' + (30 + i * w + w * 0.41) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="22" fill="#fff">' + (i + 1) + '</text>';
    } else {
      [ca, cb].forEach((v, t) => {
        const pts = [0].concat(v).map((r, i) => (30 + i * (W - 60) / n).toFixed(0) + ',' + y(r)).join(' ');
        draw += '<polyline points="' + pts + '" fill="none" stroke-width="8" stroke-linejoin="round" style="stroke:var(' + (t ? '--acc' : '--acc2') + ')"/>';
      });
    }
    const one = team(m, L.bowl), two = team(m, L.bat), s1 = (m.score || {})[L.bowl] || {};
    const tag = (c, text) => '<span style="margin:0 24px"><i style="display:inline-block;width:28px;height:28px;margin-right:10px;background:var(' + c + ')"></i>' + esc(text) + '</span>';
    return ['panel', (k === 'bar' ? 'Runs per Over' : 'Run Progression') + ' · Comparison',
      '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:360px">' + draw + '</svg><div class="mid">' +
      tag('--acc2', one.name + ' ' + (s1.runs === undefined ? ca[ca.length - 1] || 0 : s1.runs)) + tag('--acc', two.name + ' ' + L.runs + ' (' + ov2(L.balls) + ')') + '</div>'];
  }

  const old = window.build;
  window.build = function (k, m, ov, t) {
    const L = m.live, bt = team(m, L.bat), bo = team(m, L.bowl);
    if (k === 'bar' || k === 'line') {
      const both = compare(k, m);
      if (both) return both;
    }
    if (k === 'newBatter' || k === 'newBowler') {
      const role = k === 'newBowler' ? 'bowl' : 'bat', tm = role === 'bowl' ? bo : bt;
      return card('Career', career(ov.name, m, role), photo(ov.name, role, 'l'), null, ov.name, (role === 'bowl' ? 'New bowler · ' : 'New batter · ') + tm.name);
    }
    if (k === 'p1' || k === 'p2') {
      const p = k === 'p1' ? L.striker : L.non;
      if (p) return card('This match', [['Runs', p.r], ['Balls', p.b], ['Fours', p.f || 0], ['Sixes', p.s || 0], ['SR', per(p.r, p.b, 100)]], photo(p.name, 'bat', 'l'), null, p.name, bt.name);
    }
    if (k === 'p3' && L.bowler && L.bowlers[L.bowler]) {
      const p = L.bowlers[L.bowler];
      return card('This match', [['Overs', ov2(p.b)], ['Runs', p.r], ['Wkts', p.w], ['Econ', per(p.r, p.b, 6)]], photo(p.name, 'bowl', 'l'), null, p.name, bo.name);
    }
    if (k === 'partnership' || k === 'partnership2') {
      const last = k === 'partnership2';
      const q = last ? L.lastP : L.striker && L.non && { a: L.striker.name, b: L.non.name, runs: L.pr, balls: L.pb };
      if (q) return card(last ? 'Last stand' : 'Partnership', [['Runs', q.runs || 0], ['Balls', q.balls || 0], ['Run rate', per(q.runs, q.balls, 6)]], photo(q.a, 'bat', 'l'), photo(q.b, 'bat', 'r'), q.a, bt.name, q.b, bt.name);
    }
    if (k === 'opening') {
      const a = m.team1, b = m.team2, face = (x) => x.captain || (x.players || [])[0] || x.name;
      const out = card('Match ' + m.no, [['Overs', m.overs], ['Toss', team(m, m.toss.winner).name], ['Elected', m.toss.choice === 'bat' ? 'Bat' : 'Bowl'], ['Venue', m.venue || '-']],
        photo(face(a), 'bat', 'l'), photo(face(b), 'bowl', 'r'), a.name, a.captain || '', b.name, b.captain || '');
      out[2] = out[2].replace('class="sc duo"', 'class="sc duo open"').slice(0, -6) + '<div class="vs" data-e="pd_vs">VS</div></div>';
      /* long team names shrink so they never touch the VS badge */
      [a.name, b.name].forEach((n) => { out[2] = out[2].replace('>' + esc(n) + '</b>', '><span style="font-size:' + Math.min(0.8, 9.5 / n.length).toFixed(2) + 'em">' + esc(n) + '</span></b>'); });
      return out;
    }
    return old.apply(this, arguments);
  };
})();
