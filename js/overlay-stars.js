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
    return '<div class="fan ' + side + '"><i data-e="pc_fan1"></i><i data-e="pc_fan2"></i><i data-e="pc_fan3"></i></div><img data-e="pc_ph" class="ph ' + side + '" alt="" src="' + esc(p || get('crickbd_shapes', {})[role] || shadow(role)) + '">';
  };
  const card = (title, rows, left, right, name, sub, name2, sub2) =>
    ['panel', '', '<div class="sc' + (right ? ' duo' : '') + '">' + left + (right || '') + '<div class="tt" data-e="pc_title">' + esc(title) + '</div><div class="box" data-e="pc_box">' +
      rows.map((r) => '<div class="row" data-e="pc_row"><span data-e="pc_lab">' + esc(r[0]) + '</span><span data-e="pc_val">' + esc(r[1]) + '</span></div>').join('') +
      '</div><div class="bar" data-e="pc_bar"><div><b data-e="pc_name">' + esc(name) + '</b><small data-e="pc_sub">' + esc(sub) + '</small></div>' +
      (name2 ? '<div style="text-align:right"><b data-e="pc_name">' + esc(name2) + '</b><small data-e="pc_sub">' + esc(sub2) + '</small></div>' : '') + '</div></div>'];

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

  const old = window.build;
  window.build = function (k, m, ov, t) {
    const L = m.live, bt = team(m, L.bat), bo = team(m, L.bowl);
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
      if (q) return card(last ? 'Last stand' : 'Partnership', [['Runs', q.runs], ['Balls', q.balls], ['Run rate', per(q.runs, q.balls, 6)]], photo(q.a, 'bat', 'l'), photo(q.b, 'bat', 'r'), q.a, bt.name, q.b, bt.name);
    }
    if (k === 'opening') {
      const a = m.team1, b = m.team2, face = (x) => x.captain || (x.players || [])[0] || x.name;
      return card('Match ' + m.no, [['Overs', m.overs], ['Toss', team(m, m.toss.winner).name], ['Elected', m.toss.choice === 'bat' ? 'Bat' : 'Bowl'], ['Venue', m.venue || '-']],
        photo(face(a), 'bat', 'l'), photo(face(b), 'bowl', 'r'), a.name, a.captain || '', b.name, b.captain || '');
    }
    return old.apply(this, arguments);
  };
})();
