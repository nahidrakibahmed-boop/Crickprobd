/* CNG run: drives left to right above the score card on four, six, wicket, fifty and hundred.
   Only transform is animated, so it stays smooth on a live overlay. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const test = q.get('cng') === 'test';
  if (q.get('local') && !test) return;   // not in the Studio / home preview

  const css = document.createElement('style');
  css.textContent = `
#cng{position:fixed;left:0;bottom:18.5vh;width:23vw;z-index:60;pointer-events:none;will-change:transform;transform:translate3d(-26vw,0,0)}
#cng.go{animation:cngGo 5s linear forwards}
#cng svg{display:block;width:100%;height:auto;overflow:visible}
@keyframes cngGo{0%{transform:translate3d(-26vw,0,0)}35%{transform:translate3d(34vw,0,0)}65%{transform:translate3d(44vw,0,0)}100%{transform:translate3d(104vw,0,0)}}`;
  document.head.appendChild(css);

  const wheel = (x) => '<circle cx="' + x + '" cy="300" r="37" fill="#222225"/><circle cx="' + x + '" cy="300" r="27" fill="#353437"/><circle cx="' + x + '" cy="300" r="19" fill="#d5d2cf"/><circle cx="' + x + '" cy="300" r="9" fill="#a3a19f"/>';
  const box = document.createElement('div');
  box.id = 'cng';
  box.innerHTML = '<svg viewBox="0 0 440 342">' +
    '<ellipse cx="220" cy="334" rx="196" ry="7" fill="#0006"/>' +
    '<path d="M130 84v24M280 84v24" stroke="#222" stroke-width="8"/>' +
    '<rect id="cngPlate" x="42" y="3" width="332" height="84" rx="20" stroke="#fff" stroke-width="6"/>' +
    '<text id="cngText" x="208" y="69" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="66" fill="#fff"></text>' +
    /* inside of the hood with its ribs, back bench */
    '<path d="M118 132H300V224H118Z" fill="#b0841d"/><path d="M118 176Q140 146 190 142L300 132M118 206Q144 172 196 168L304 158" fill="none" stroke="#33302a" stroke-width="3"/>' +
    '<path d="M118 208H178V262H118Z" fill="#2d2f30"/>' +
    /* yellow hood and rear */
    '<path d="M40 226Q38 150 56 122Q66 106 96 103Q200 96 292 104Q318 108 330 130L356 206V226H312L296 138H130V226Z" fill="#fbb90f" stroke="#17140a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M218 134V262" stroke="#17181a" stroke-width="5"/>' +
    /* windscreen, wiper, mirror */
    '<path d="M304 132H322L350 206H318Z" fill="#6f625c" stroke="#17181a" stroke-width="4"/><path d="M340 204L318 158" stroke="#222" stroke-width="4"/><path d="M350 176l20 -10" stroke="#222" stroke-width="5"/><ellipse cx="376" cy="160" rx="10" ry="14" fill="#2b2d2f"/>' +
    /* driver on a black seat */
    '<rect x="208" y="190" width="20" height="58" rx="9" fill="#2d2f30"/><rect x="210" y="238" width="70" height="15" rx="7" fill="#2d2f30"/>' +
    '<path d="M244 236H290L304 270" fill="none" stroke="#22252b" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M234 238Q228 194 250 182Q276 178 272 202L264 240Z" fill="#2458a6"/><path d="M258 198L280 220L316 208" fill="none" stroke="#b9805a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M258 198L276 216" stroke="#2458a6" stroke-width="16" stroke-linecap="round"/>' +
    '<path d="M256 182v-10" stroke="#b9805a" stroke-width="11"/><circle cx="260" cy="161" r="17" fill="#b9805a"/><path d="M241 168Q236 139 264 141Q282 143 278 158Q264 150 254 156L250 174Z" fill="#171414"/><circle cx="269" cy="161" r="2.2" fill="#111"/><path d="M266 170h9" stroke="#4a2418" stroke-width="3"/>' +
    '<path d="M316 208L334 228" stroke="#17181a" stroke-width="6" stroke-linecap="round"/>' +
    /* green body */
    '<path d="M38 222H156V262Q158 274 174 274Q190 274 192 262V248H208V272H306V224Q330 206 360 210Q386 218 394 250L398 284H376Q366 258 336 258Q302 260 296 298H148Q142 258 104 258Q70 258 62 292H38Z" fill="#0d8b5b" stroke="#07301f" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M52 238H140M52 251H140M52 264H70" stroke="#0a6b46" stroke-width="6"/><circle cx="50" cy="231" r="3" fill="#222"/><path d="M208 282H292M306 232V280" stroke="#0a6b46" stroke-width="5"/>' +
    /* yellow strip, red reflector, black headlamp face, front mudguard */
    '<path d="M308 206H354L362 212Q332 208 308 224Z" fill="#fbb90f"/><rect x="318" y="214" width="38" height="12" rx="5" fill="#d0121d"/>' +
    '<path d="M346 230Q372 226 390 236L394 262L362 268L350 250Z" fill="#242627"/><ellipse cx="383" cy="247" rx="10" ry="13" fill="#e9e5e2"/><circle cx="385" cy="247" r="5" fill="#c3bfbc"/>' +
    '<path d="M300 292Q308 254 346 252Q386 254 406 292L388 290Q374 268 346 268Q322 270 314 294Z" fill="#0b7a50" stroke="#07301f" stroke-width="3" stroke-linejoin="round"/>' +
    wheel(104) + wheel(348) + '</svg>';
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
