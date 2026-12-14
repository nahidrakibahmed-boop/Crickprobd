/* Part 4B + 5B – overlay controls. Runs after controller.js */
if (typeof m !== 'undefined' && m) initExtra();

function initExtra() {
  const OV_KEY = 'crickbd_overlay';

  let ov = null;
  try { ov = JSON.parse(localStorage.getItem(OV_KEY)); } catch (e) {}
  ov = Object.assign(
    { screen: 'none', hide: false, theme: 1, speed: false, speedVal: '',
      wagon: false, custom: '', player: '', name: '', weather: '', t: 0 },
    ov || {}
  );

  function pushOv() {
    ov.t = Date.now();
    try { localStorage.setItem(OV_KEY, JSON.stringify(ov)); } catch (e) {}
    markActive();
  }

  // Show a screen on the overlay. Same screen again = hide it.
  function show(screen, extra) {
    if (!extra && ov.screen === screen) screen = 'none';
    Object.assign(ov, extra || {});
    ov.screen = screen;
    pushOv();
  }

  function markActive() {
    document.querySelectorAll('[data-ov],[data-key]').forEach((b) => {
      const key = b.dataset.ov || b.dataset.key;
      b.classList.toggle('on', ov.screen === key);
    });
    $('bHide').textContent = ov.hide ? 'Show Display' : 'Hide Display';
    $('swSpeed').checked = ov.speed;
    $('swWagon').checked = ov.wagon;
  }

  /* ----- simple screen buttons ----- */
  document.querySelectorAll('[data-ov]').forEach((b) => {
    b.addEventListener('click', () => show(b.dataset.ov));
  });

  /* ----- Overlay Graphics panel ----- */
  const items = [
    ['lastWicket', 'Last Wicket'], ['needRun', 'Need Run'], ['partnership', 'Partnership'],
    ['partnership2', 'Partnership 2'], ['strike', 'Strike Batter'], ['playerPos', 'Player Position'],
    ['thisStage', 'This Stage'], ['line', 'Line'], ['bar', 'Bar'], ['wagon', 'Wagon'],
    ['freeHit', 'Free Hit'], ['pending', 'Pending'], ['out', 'Out'], ['notOut', 'Not Out'],
    ['hatTrick', 'Hat-trick Ball'], ['p1', 'P1'], ['p2', 'P2'], ['p3', 'P3'],
    ['tourSix', 'Tournament Six'], ['tourFour', 'Tournament Four'],
    ['innSix', 'Innings Six'], ['innFour', 'Innings Four'],
    ['crr', 'CRR'], ['rr', 'RR'], ['extra', 'Extra'], ['target', 'Target'],
    ['target2', 'Target 2'], ['toss', 'Toss'], ['tourName', 'Tour Name'],
    ['winfire', 'Winfire'], ['weather', 'Weather'], ['pointTable', 'Point Table']
  ];
  const grid = $('ovGrid');
  items.forEach(([key, label]) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.dataset.key = key;
    b.addEventListener('click', () => {
      if (key === 'weather') {
        const w = prompt('Weather text (e.g. Sunny 32°C)', ov.weather || '');
        if (w === null) return;
        show('weather', { weather: w });
      } else {
        show(key);
      }
    });
    grid.appendChild(b);
  });
  $('bOvg').addEventListener('click', () => { $('ovPanel').hidden = false; });
  $('ovClose').addEventListener('click', () => { $('ovPanel').hidden = true; });

  /* ----- Custom Text ----- */
  $('bCustomText').addEventListener('click', () => {
    const t = prompt('Text to show on screen', ov.custom || '');
    if (t === null) return;
    show('custom', { custom: t });
  });

  /* ----- Customize / Hide / Speed / Wagon / Send ----- */
  $('bCustomize').addEventListener('click', () => {
    const t = prompt('Overlay theme:\n1 = PSL 2026\n2 = Champions Trophy', ov.theme);
    if (t === '1' || t === '2') { ov.theme = Number(t); pushOv(); }
  });
  $('bHide').addEventListener('click', () => { ov.hide = !ov.hide; pushOv(); });
  $('swWagon').addEventListener('change', (e) => { ov.wagon = e.target.checked; pushOv(); });
  $('swSpeed').addEventListener('change', (e) => {
    ov.speed = e.target.checked;
    if (ov.speed) {
      const v = prompt('Ball speed (km/h)', ov.speedVal || '');
      ov.speedVal = v === null ? '' : v.trim();
    }
    pushOv();
  });
  $('bSend').addEventListener('click', () => {
    pushOv();
    const b = $('bSend');
    b.textContent = 'SENT ✓';
    setTimeout(() => { b.textContent = 'SEND'; }, 900);
  });

  /* ----- DLS ----- */
  $('bDls').addEventListener('click', () => {
    if (L.inn !== 2) { alert('DLS can be applied in the 2nd innings.'); return; }
    const t = parseInt(prompt('Revised target', L.target), 10);
    const o = parseInt(prompt('Revised overs', m.overs), 10);
    if (isNaN(t) || isNaN(o)) return;
    snap();
    L.target = t;
    m.overs = o;
    L.dls = true;
    save();
    render();
  });

  /* ----- big End Innings button ----- */
  $('bEndBig').addEventListener('click', () => $('bEnd').click());

  /* ----- New profiles ----- */
  $('bNewBatter').addEventListener('click', () => {
    const n = prompt('Batter name');
    if (n && n.trim()) show('newBatter', { name: n.trim() });
  });
  $('bNewBowler').addEventListener('click', () => {
    const n = prompt('Bowler name');
    if (n && n.trim()) show('newBowler', { name: n.trim() });
  });

  /* ----- Select Player + stats ----- */
  function fillPlayers() {
    const sel = $('selPlayer');
    const keep = sel.value;
    const names = new Set();
    [L.striker, L.non].forEach((p) => p && names.add(p.name));
    (L.out || []).forEach((p) => names.add(p.name));
    Object.keys(L.bowlers || {}).forEach((n) => names.add(n));
    sel.innerHTML = '';
    const first = document.createElement('option');
    first.value = '';
    first.textContent = 'Select Player';
    sel.appendChild(first);
    names.forEach((n) => {
      const o = document.createElement('option');
      o.value = n;
      o.textContent = n;
      sel.appendChild(o);
    });
    sel.value = keep;
  }
  $('selPlayer').addEventListener('focus', fillPlayers);
  $('selPlayer').addEventListener('touchstart', fillPlayers);

  document.querySelectorAll('[data-pl]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = $('selPlayer').value;
      if (!p) { alert('Select a player first.'); return; }
      show(b.dataset.pl, { player: p });
    });
  });

  markActive();
}
