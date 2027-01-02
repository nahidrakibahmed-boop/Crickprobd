/* Powerplay, No ball + bye, abandoned match, Bangla score voice, weather, player profile, knockout */
(function () {
  'use strict';
  window.cbWeather = async function (old) {
    const city = prompt('Auto weather: city er naam (English). Khali rakhle nije likhben.', localStorage.getItem('crickbd_city') || '');
    if (!city) return old;
    try {
      const g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city))).json();
      const p = g.results[0];
      const w = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + p.latitude + '&longitude=' + p.longitude + '&current=temperature_2m,relative_humidity_2m')).json();
      localStorage.setItem('crickbd_city', city);
      return p.name + ' ' + Math.round(w.current.temperature_2m) + '°C · Humidity ' + w.current.relative_humidity_2m + '%';
    } catch (e) { alert('Weather pawa jayni.'); return old; }
  };

  const box = document.createElement('section');
  box.className = 'card';
  box.style.cssText = 'margin:16px;padding:16px';
  const add = (text, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'g blue'; b.textContent = text;
    b.style.cssText = 'width:100%;padding:13px;margin-bottom:8px';
    b.onclick = fn; box.appendChild(b);
  };

  function profile() {
    const name = (prompt('Player er naam') || '').trim().toLowerCase();
    if (!name) return;
    let inn = 0, r = 0, b = 0, hs = 0, w = 0, bb = 0, rc = 0;
    const same = (x) => x.name.toLowerCase() === name;
    JSON.parse(localStorage.getItem('crickbd_matches') || '[]').forEach((x) => {
      const L = x.live, list = (x.archive || []).slice();
      if (L && !L.done) list.push({ bats: L.out.filter((o) => o.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers || {}) });
      list.forEach((i) => {
        i.bats.filter(same).forEach((p) => { inn++; r += p.r; b += p.b; hs = Math.max(hs, p.r); });
        i.bowls.filter(same).forEach((p) => { w += p.w; bb += p.b; rc += p.r; });
      });
    });
    alert('Batting: ' + inn + ' innings, ' + r + ' runs, HS ' + hs + ', SR ' + (b ? (r * 100 / b).toFixed(1) : '-') +
      '\nBowling: ' + w + ' wkt, Eco ' + (bb ? (rc * 6 / bb).toFixed(2) : '-'));
  }

  const main = document.querySelector('main.bd');
  if (!main) {
    add('Player profile', profile);
    if (window.cbKnockout) add('Knockout fixture suggestion', window.cbKnockout);
    document.body.appendChild(box);
    return;
  }
  if (!m) return;

  const pp = document.createElement('p');
  box.appendChild(pp);
  const ppOvers = () => m.pp == null ? Math.round(m.overs * 0.3) : m.pp;
  const showPP = () => { if (L) pp.textContent = !L.done && L.balls < ppOvers() * 6 ? 'POWERPLAY (over 1-' + ppOvers() + ')' : ''; };
  const oldRender = render;
  render = function () { oldRender(); showPP(); };
  showPP();

  add('Powerplay overs set', () => {
    const n = parseInt(prompt('Koto over powerplay? (0 = off)', ppOvers()), 10);
    if (n >= 0) { m.pp = n; save(); showPP(); }
  });
  add('No ball + Bye / Leg bye', async () => {
    if (busy || L.done || !L.striker || !L.bowler) return;
    const n = parseInt(prompt('Bye / leg bye koto run?', 1), 10);
    if (!(n > 0)) return;
    busy = true;
    try {
      snap();
      const t = n + 1, oi = Math.floor(L.balls / 6);
      L.runs += t; L.extras += t; L.pr += t; L.ovr[oi] = (L.ovr[oi] || 0) + t;
      bw().r += 1; L.striker.b += 1; L.fh = true;
      L.over.push('Nb+B' + n);
      if (n % 2) [L.striker, L.non] = [L.non, L.striker];
      if (!(await checkEnd())) { save(); render(); }
    } finally { busy = false; }
  });
  add('Match abandoned (no result)', () => {
    if (busy || L.done || !confirm('Match abandoned korben?')) return;
    snap();
    (m.archive = m.archive || []).push({ inn: L.inn, bat: L.bat,
      bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)),
      bowls: Object.values(L.bowlers), outs: L.out.filter((x) => x.inn === L.inn) });
    m.score[L.bat] = { runs: L.runs, wickets: L.wkts, balls: L.balls };
    L.done = true; m.nr = true; m.result = 'Match abandoned (no result)';
    save(); render();
  });
  add('স্কোর শোনান', () => {
    const t = (L.bat === 1 ? m.team1 : m.team2).name + ', ' + L.runs + ' রান, ' + L.wkts + ' উইকেট, ' + Math.floor(L.balls / 6) + ' ওভার ' + (L.balls % 6) + ' বল';
    if (window.App && App.speak) return App.speak(t);
    const u = new SpeechSynthesisUtterance(t); u.lang = 'bn-BD'; speechSynthesis.speak(u);
  });
  add('Player profile', profile);
  main.appendChild(box);
})();
