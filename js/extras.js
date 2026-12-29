/* Extras: graphs, super over, voice, scorecard share, viewer link.
   Used by controller.html and live.html */
(function () {
  'use strict';
  const ov = (b) => Math.floor(b / 6) + '.' + (b % 6);

  /* Manhattan (bars) on top, Worm (total runs) below */
  window.cbGraph = function (cv, m) {
    const L = m.live || {}, h = Object.assign({}, m.ovHist);
    if (L.ovr) h[L.inn] = L.ovr;
    const sets = [1, 2].map((i) => { const o = h[i] || {}; const n = Math.max(-1, ...Object.keys(o).map(Number)) + 1; return Array.from({ length: n }, (_, k) => o[k] || 0); });
    const g = cv.getContext('2d'), col = ['#19e68c', '#f4c64f'], n = Math.max(m.overs || 1, 1);
    cv.width = 700; cv.height = 500;
    g.fillStyle = '#0b1536'; g.fillRect(0, 0, 700, 500);
    g.font = '20px sans-serif';
    const maxO = Math.max(6, ...sets.flat()), maxT = Math.max(10, ...sets.map((s) => s.reduce((a, b) => a + b, 0)));
    const w = 660 / n;
    sets.forEach((s, i) => {
      g.fillStyle = g.strokeStyle = col[i]; g.lineWidth = 4;
      g.beginPath(); g.moveTo(20, 470);
      let t = 0;
      s.forEach((r, k) => {
        const bh = r / maxO * 170;
        g.fillRect(20 + k * w + i * w * 0.45, 220 - bh, w * 0.4, bh);
        t += r; g.lineTo(20 + (k + 1) * w, 470 - t / maxT * 200);
      });
      g.stroke();
      const team = L.bat ? (i + 1 === L.inn ? L.bat : 3 - L.bat) : i + 1;
      g.fillText(((team === 1 ? m.team1 : m.team2).name), 20 + i * 340, 495);
    });
    g.fillStyle = '#fff'; g.fillText('Runs per over', 20, 28); g.fillText('Worm', 20, 258);
  };

  if (!document.getElementById('bLink')) return;   // below: scoring page only

  const keep = () => { if (m && L && L.ovr) (m.ovHist = m.ovHist || {})[L.inn] = Object.assign({}, L.ovr); };
  const say = (t) => {
    if (localStorage.getItem('crickbd_voice') !== '1') return;
    if (window.App && App.speak) App.speak(t);
    else if (window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(t));
  };

  const oEnd = endInnings;
  endInnings = async function () { keep(); return oEnd.apply(this, arguments); };
  const oBall = ball2;
  ball2 = async function (runs, extra, wicket) {
    if (wicket) say('Wicket!');
    else if ((!extra || extra === 'nb') && runs === 6) say('Six!');
    else if ((!extra || extra === 'nb') && runs === 4) say('Four!');
    await oBall.apply(this, arguments);
    keep(); save();
  };

  function card() {
    const inns = (m.archive || []).slice();
    if (!L.done) inns.push({ bat: L.bat, bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers) });
    const rows = [['#19e68c', m.team1.name + ' vs ' + m.team2.name], ['#fff', m.result || 'Match in progress']];
    inns.forEach((i) => {
      const s = L.done || i.bat !== L.bat ? m.score[i.bat] : { runs: L.runs, wickets: L.wkts, balls: L.balls };
      rows.push(['#f4c64f', (i.bat === 1 ? m.team1 : m.team2).name + '  ' + (s ? s.runs + '-' + s.wickets + ' (' + ov(s.balls) + ')' : '')]);
      i.bats.forEach((p) => rows.push(['#fff', p.name + '   ' + p.r + ' (' + p.b + ')']));
      rows.push(['#9aa8d8', 'Bowling']);
      i.bowls.forEach((p) => rows.push(['#cdd6ff', p.name + '   ' + ov(p.b) + ' ov, ' + p.r + ' runs, ' + p.w + ' wkt']));
    });
    const cv = document.createElement('canvas');
    cv.width = 720; cv.height = 60 + rows.length * 38;
    const g = cv.getContext('2d');
    g.fillStyle = '#0b1536'; g.fillRect(0, 0, cv.width, cv.height);
    g.font = '600 26px sans-serif';
    rows.forEach((r, k) => { g.fillStyle = r[0]; g.fillText(r[1], 30, 56 + k * 38, 660); });
    return cv;
  }

  function share() {
    const cv = card();
    if (window.App && App.sharePng) return App.sharePng(cv.toDataURL('image/png').split(',')[1]);
    cv.toBlob((b) => {
      const f = new File([b], 'scorecard.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => {});
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); }
    });
  }

  function superOver() {
    if (!L.done || m.winner !== 'tie') return alert('Super Over is only for a tied match.');
    if (!confirm('Start a Super Over?')) return;
    const n = JSON.parse(JSON.stringify(m));
    ['live', 'archive', 'ovHist', 'result', 'winner', 'tournamentId'].forEach((k) => delete n[k]);
    Object.assign(n, { id: 'so_' + Date.now(), no: 'Super Over', overs: 1, players: 3, battingFirst: L.bat, score: { 1: null, 2: null } });
    localStorage.setItem('crickbd_current_match', JSON.stringify(n));
    location.reload();
  }

  const box = document.createElement('section');
  box.className = 'card';
  const graph = document.createElement('canvas');
  graph.style.cssText = 'width:100%;display:none';
  const add = (text, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'g blue'; b.textContent = text;
    b.style.cssText = 'width:100%;margin-bottom:8px';
    b.onclick = () => fn(b); box.appendChild(b); return b;
  };
  const voice = () => 'Voice: ' + (localStorage.getItem('crickbd_voice') === '1' ? 'ON' : 'OFF');
  add('Share Scorecard', share);
  add('Graph (Worm / Manhattan)', () => { keep(); graph.style.display = 'block'; cbGraph(graph, m); });
  add('Super Over', superOver);
  add(voice(), (b) => { localStorage.setItem('crickbd_voice', localStorage.getItem('crickbd_voice') === '1' ? '0' : '1'); b.textContent = voice(); say('Voice on'); });
  add('Copy Viewer Link', () => {
    const url = new URL('live.html', location.href).href + '?room=' + window.CRICKBD_SYNC.room;
    prompt('Viewer link:', url);
  });
  box.appendChild(graph);
  document.querySelector('main.bd').appendChild(box);
})();
