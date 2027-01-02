/* Bangla buttons, new share card, overlay powerplay badge */
(function () {
  'use strict';
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const ov = (b) => Math.floor(b / 6) + '.' + (b % 6);

  if (/overlay(\.html)?$/.test(location.pathname)) {
    const tag = document.createElement('div');
    tag.textContent = 'POWERPLAY';
    tag.style.cssText = 'position:fixed;left:2.5vw;top:2.5vw;z-index:50;padding:.6vw 1.4vw;border-radius:99px;background:#f4c64f;color:#111;font:700 1.6vw sans-serif;display:none';
    document.body.appendChild(tag);
    setInterval(() => {
      const m = get('crickbd_current_match'), L = m && m.live, o = get('crickbd_overlay') || {};
      const pp = m && (m.pp == null ? Math.round(m.overs * 0.3) : m.pp);
      tag.style.display = L && !L.done && !o.hide && L.balls < pp * 6 ? 'block' : 'none';
    }, 1000);
    return;
  }

  const box = document.createElement('section');
  box.className = 'card';
  box.style.cssText = 'margin:16px;padding:16px';
  const add = (text, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'g blue'; b.textContent = text;
    b.style.cssText = 'width:100%;padding:13px;margin-bottom:8px';
    b.onclick = fn; box.appendChild(b); return b;
  };
  const main = document.querySelector('main.bd');

  if (main) {
    const bn = { 'Wide': 'ওয়াইড', 'No Ball': 'নো বল', 'Bye': 'বাই', 'Leg Byes': 'লেগ বাই', 'Wicket': 'উইকেট', 'Swap Batter': 'স্ট্রাইক বদল',
      'Retire Batter': 'ব্যাটার রিটায়ার', 'Change Bowler': 'বোলার বদল', 'Undo': 'আনডু', 'Edit': 'সংশোধন', 'End Innings': 'ইনিংস শেষ',
      'END INNINGS': 'ইনিংস শেষ', 'Hide Score Card': 'স্কোর কার্ড লুকান', 'Ball Speed': 'বলের গতি', 'Customize': 'সাজান',
      'CUSTOM TEXT': 'নিজের লেখা', 'Man of the Match': 'ম্যাচ সেরা', 'Top Run': 'সর্বোচ্চ রান', 'Top Wicket': 'সর্বোচ্চ উইকেট' };
    const on = localStorage.getItem('cb_lang') === 'bn';
    if (on) {
      const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const k = n.nodeValue.trim();
        if (bn[k]) n.nodeValue = n.nodeValue.replace(k, bn[k]);
      }
    }
    add(on ? 'English' : 'বাংলা', () => { localStorage.setItem('cb_lang', on ? 'en' : 'bn'); location.reload(); });

    const old = Array.from(main.querySelectorAll('button')).find((b) => b.textContent === 'Share Scorecard');
    if (old) old.onclick = share;
    main.appendChild(box);
  }

  function share() {
    const cv = document.createElement('canvas');
    cv.width = 1080; cv.height = 1350;
    const g = cv.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 1080, 1350);
    bg.addColorStop(0, '#14246b'); bg.addColorStop(1, '#060d26');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    let y = 90;
    const line = (t, size, color, x, dy) => { g.fillStyle = color; g.font = '700 ' + size + 'px sans-serif'; g.fillText(t, x || 60, y, 1080 - (x || 60) - 40); y += dy == null ? size * 1.5 : dy; };
    line(m.team1.name + ' vs ' + m.team2.name, 52, '#ffffff');
    line(m.result || 'Match in progress', 34, '#19e68c', 60, 80);
    const inns = (m.archive || []).slice();
    if (!L.done) inns.push({ inn: L.inn, bat: L.bat, bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers) });
    inns.forEach((i) => {
      const s = !L.done && i.bat === L.bat ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : m.score[i.bat];
      line((i.bat === 1 ? m.team1 : m.team2).name + '   ' + (s ? s.runs + '-' + s.wickets + ' (' + ov(s.balls) + ')' : ''), 44, '#f4c64f');
      i.bats.slice().sort((a, b) => b.r - a.r).slice(0, 4).forEach((p) => line(p.name + '   ' + p.r + ' (' + p.b + ')   4s ' + (p.f || 0) + '  6s ' + (p.s || 0), 32, '#ffffff'));
      i.bowls.slice().sort((a, b) => b.w - a.w || a.r - b.r).slice(0, 3).forEach((p) => line(p.name + '   ' + p.w + '-' + p.r + ' (' + ov(p.b) + ')', 30, '#9fb4ff'));
      y += 30;
    });
    const data = cv.toDataURL('image/png').split(',')[1];
    if (window.App && App.sharePng) return App.sharePng(data);
    cv.toBlob((blob) => {
      const f = new File([blob], 'scorecard.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {});
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); }
    });
  }
})();
