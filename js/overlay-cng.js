/* CNG run: drives left to right above the score card on four, six, wicket, fifty and hundred.
   Only transform is animated, so it stays smooth on a live overlay. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const test = q.get('cng') === 'test';
  if (q.get('local') && !test) return;   // not in the Studio / home preview

  const css = document.createElement('style');
  css.textContent = `
#cng{position:fixed;left:0;bottom:18.5vh;width:22vw;z-index:60;pointer-events:none;will-change:transform;transform:translate3d(-26vw,0,0)}
#cng.go{animation:cngGo 5s linear forwards}
#cng svg{display:block;width:100%;height:auto;overflow:visible}
@keyframes cngGo{0%{transform:translate3d(-26vw,0,0)}35%{transform:translate3d(34vw,0,0)}65%{transform:translate3d(44vw,0,0)}100%{transform:translate3d(104vw,0,0)}}`;
  document.head.appendChild(css);

  const wheel = (x) => '<circle cx="' + x + '" cy="196" r="27" fill="#070a12" stroke="#fff" stroke-width="5"/><circle cx="' + x + '" cy="196" r="8" fill="#fff"/>';
  const box = document.createElement('div');
  box.id = 'cng';
  box.innerHTML = '<svg viewBox="0 0 320 228">' +
    '<rect id="cngPlate" x="36" y="2" width="222" height="58" rx="14" stroke="#fff" stroke-width="4"/>' +
    '<text id="cngText" x="147" y="44" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="42" fill="#fff"></text>' +
    '<path d="M84 60v18M212 60v18" stroke="#fff" stroke-width="5"/>' +
    /* body, roof and sloping front */
    '<path d="M22 188V108Q26 78 70 76H214Q244 78 258 108L276 140Q306 146 306 172V188H284Q278 160 252 161Q227 162 222 190H104Q98 160 70 160Q42 161 36 188Z" fill="#070a12" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>' +
    /* windows and door bars */
    '<path d="M40 96H92V138H40ZM104 96H172V150H104ZM184 96H214Q232 98 242 116L252 138H184Z" fill="#dff8ff" opacity=".9"/>' +
    '<path d="M122 96V150M138 96V150M154 96V150M104 123H172" stroke="#070a12" stroke-width="5"/>' +
    /* driver */
    '<circle cx="207" cy="111" r="9" fill="#070a12"/><path d="M194 138Q196 120 210 122L226 132" fill="none" stroke="#070a12" stroke-width="9" stroke-linecap="round"/>' +
    '<circle cx="300" cy="162" r="6" fill="#ffe66b"/>' + wheel(70) + wheel(253) + '</svg>';
  document.body.appendChild(box);

  const COLORS = { 'FOUR!': '#1273e6', 'SIX!': '#7b2ff7', 'WICKET!': '#d81b3c', 'FIFTY!': '#d98c00', 'HUNDRED!': '#0a9e5c' };
  const queue = [];
  let busy = false;
  function next() {
    if (busy || !queue.length) return;
    busy = true;
    const word = queue.shift();
    box.querySelector('#cngText').textContent = word;
    box.querySelector('#cngPlate').setAttribute('fill', COLORS[word]);
    box.classList.remove('go');
    void box.offsetWidth;   // restart the animation
    box.classList.add('go');
    setTimeout(() => { busy = false; next(); }, 5100);
  }

  /* compare the score with the last one seen */
  let last = null, raw = '';
  function check() {
    const text = localStorage.getItem('crickbd_current_match');
    if (!text || text === raw) return;
    raw = text;
    let m, ov;
    try { m = JSON.parse(text); ov = JSON.parse(localStorage.getItem('crickbd_overlay') || '{}'); } catch (e) { return; }
    const L = m && m.live;
    if (!L) return;
    const now = { id: m.id + '-' + L.inn, wkts: L.wkts, balls: L.balls, runs: L.runs, bats: {} };
    [L.striker, L.non].forEach((p) => { if (p) now.bats[p.name] = { r: p.r, f: p.f || 0, s: p.s || 0 }; });
    const old = last && last.id === now.id ? last : null;
    last = now;
    if (!old || (ov && ov.hide) || now.runs < old.runs || now.wkts < old.wkts) return;   // first load or undo
    Object.keys(now.bats).forEach((n) => {
      const a = old.bats[n], b = now.bats[n];
      if (!a) return;
      if (b.s > a.s) queue.push('SIX!');
      else if (b.f > a.f) queue.push('FOUR!');
      if (a.r < 100 && b.r >= 100) queue.push('HUNDRED!');
      else if (a.r < 50 && b.r >= 50) queue.push('FIFTY!');
    });
    if (now.wkts > old.wkts) queue.push('WICKET!');
    next();
  }
  setInterval(check, 400);
  addEventListener('storage', check);
  check();

  /* overlay link + ?cng=test shows every animation in turn */
  if (test) { const all = () => { queue.push(...Object.keys(COLORS)); next(); }; all(); setInterval(all, 27000); }
})();
