/* Penalty runs, DLS calculator, Player of the Match suggestion */
(function () {
  const main = document.querySelector('main.bd');
  if (!main || !m) return;
  const box = document.createElement('section');
  box.className = 'card';
  const add = (text, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'g blue'; b.textContent = text;
    b.style.cssText = 'width:100%;margin-bottom:8px';
    b.onclick = async () => { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } };
    box.appendChild(b);
  };
  add('+5 Penalty runs (batting team)', async () => {
    if (L.done || !confirm('Add 5 penalty runs?')) return;
    snap(); L.runs += 5; L.extras += 5;
    if (!(await checkEnd())) { save(); render(); }
  });
  add('DLS calculator (resource % diye)', async () => {
    if (L.inn !== 2 || L.done) return alert('2nd innings e use korun.');
    const ask = (t, d) => parseFloat(prompt(t, d));
    const r1 = ask('Team 1 resource % (official DLS Standard table theke)', 100);
    const r2 = ask('Team 2 resource % (same table theke)');
    const o = ask('Revised overs', m.overs);
    const g50 = r2 > r1 ? ask('G50', 245) : 0;
    if (![r1, r2, o, g50].every(Number.isFinite) || r1 <= 0 || r2 <= 0 || o <= 0) return;
    const s1 = m.score[3 - L.bat].runs;
    const t = Math.floor(r2 <= r1 ? s1 * r2 / r1 : s1 + g50 * (r2 - r1) / 100) + 1;
    if (!confirm('Revised target ' + t + ' in ' + o + ' overs. Apply?')) return;
    snap(); L.target = t; m.overs = o; L.dls = true;
    if (!(await checkEnd())) { save(); render(); }
  });
  add('Player of the Match (suggestion)', () => {
    const p = {};
    const plus = (n, v) => { if (n) p[n] = (p[n] || 0) + v; };
    const inns = (m.archive || []).slice();
    if (!L.done) inns.push({ bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers), outs: L.out.filter((x) => x.inn === L.inn) });
    inns.forEach((i) => {
      i.bats.forEach((x) => plus(x.name, x.r + (x.f || 0) + 2 * (x.s || 0)));
      i.bowls.forEach((x) => plus(x.name, 20 * x.w));
      (i.outs || []).forEach((x) => plus(x.fielder, 8));
    });
    const top = Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, 3);
    alert(top.map((x, i) => (i + 1) + '. ' + x[0] + ' (' + x[1] + ' pts)').join('\n') || 'No data');
  });
  main.appendChild(box);
})();
