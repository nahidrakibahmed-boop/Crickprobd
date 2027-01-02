/* Fix runs, wickets and overs of both innings. Target follows innings 1. */
(function () {
  'use strict';
  const main = document.querySelector('main.bd');
  if (!main || typeof m === 'undefined' || !m) return;
  const box = document.createElement('details');
  box.className = 'card';
  box.style.cssText = 'margin:16px;padding:16px';
  const over = (b) => Math.floor(b / 6) + '.' + (b % 6);

  function draw() {
    box.innerHTML = '<summary><b>Score adjustment (dui innings)</b></summary>';
    [1, 2].forEach((inn) => {
      const live = inn === L.inn;
      const s = live ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : inn < L.inn ? m.score[3 - L.bat] : null;
      const h = document.createElement('p');
      h.textContent = 'Innings ' + inn + (s ? '' : ' (shuru hoyni)');
      box.appendChild(h);
      if (!s) return;
      const inputs = [['Runs', s.runs], ['Wickets', s.wickets], ['Overs (5.3)', over(s.balls)]].map(([name, v]) => {
        const row = document.createElement('label');
        row.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:space-between;padding:5px 0';
        const i = document.createElement('input');
        i.value = v; i.inputMode = 'decimal'; i.disabled = L.done;
        i.style.cssText = 'width:120px;padding:10px;border-radius:10px;border:1px solid #8886;font-size:16px';
        row.append(name, i); box.appendChild(row);
        return i;
      });
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'g blue'; b.disabled = L.done;
      b.textContent = L.done ? 'Match sesh (age Undo din)' : 'Save innings ' + inn;
      b.style.cssText = 'width:100%;padding:12px';
      b.onclick = () => apply(inn, inputs.map((i) => i.value.trim()));
      box.appendChild(b);
    });
  }

  async function apply(inn, [r, w, o]) {
    if (busy || L.done) return;
    const ov = /^(\d+)(?:\.([0-5]))?$/.exec(o);
    if (!/^\d+$/.test(r) || !/^\d+$/.test(w) || !ov) return alert('Number thik kore likhun. Over jemon 5.3');
    const runs = +r, wkts = +w, balls = ov[1] * 6 + +(ov[2] || 0);
    if (wkts > m.players - 1 || balls > m.overs * 6) return alert('Wicket ba over limit er beshi.');
    const old = inn !== L.inn;
    if (!confirm('Innings ' + inn + ': ' + runs + '-' + wkts + ' (' + over(balls) + '). Save korben?')) return;
    busy = true;
    try {
      snap();
      if (old) {
        m.score[3 - L.bat] = { runs: runs, wickets: wkts, balls: balls };
        if (L.dls) alert('DLS target ache, tai target bodlay ni. DLS calculator abar chalan.');
        else L.target = runs + 1;
      } else { L.runs = runs; L.wkts = wkts; L.balls = balls; }
      if (!(await checkEnd())) { save(); render(); }
    } finally { busy = false; draw(); }
  }

  box.addEventListener('toggle', () => { if (box.open && !box.dataset.ok) { box.dataset.ok = 1; draw(); box.open = true; } if (!box.open) delete box.dataset.ok; });
  draw();
  main.appendChild(box);
})();
