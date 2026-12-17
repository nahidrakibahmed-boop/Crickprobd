/* Overlay controls. Runs after controller.js */
if (typeof m !== 'undefined' && m) initExtra();

function initExtra() {
  const OV_KEY = 'crickbd_overlay';

  /* ----- overlay link always carries the safe-area value (for PRISM) ----- */
  const storedSafe = () => {
    const v = Number(localStorage.getItem('crickbd_safe'));
    return v >= 50 && v <= 100 ? v : 85;
  };
  const SY = window.CRICKBD_SYNC;
  if (SY && SY.overlayUrl && !SY._safe) {
    const base = SY.overlayUrl;
    SY._safe = 1;
    SY.overlayUrl = function () {
      const u = base.call(SY);
      const v = storedSafe();
      return v < 100 ? u + '&safe=' + v : u;
    };
  }

  let ov = null;
  try { ov = JSON.parse(localStorage.getItem(OV_KEY)); } catch (e) {}
  ov = Object.assign(
    { screen: 'none', hide: false, hideInfo: false, theme: 1, speed: false, speedVal: '',
      wagon: false, custom: '', player: '', name: '', weather: '',
      c1: '', c2: '', acc: '', acc2: '', t: 0 },
    ov || {}
  );

  let infoBtn = null;
  const infoText = () => 'Info Line: ' + (ov.hideInfo ? 'OFF' : 'ON');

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
    if (infoBtn) infoBtn.textContent = infoText();
    $('bHide').textContent = ov.hide ? 'Show Score Card' : 'Hide Score Card';
    $('swSpeed').checked = ov.speed;
    $('swWagon').checked = ov.wagon;
  }

  /* ----- simple screen buttons ----- */
  document.querySelectorAll('[data-ov]').forEach((b) => {
    b.addEventListener('click', () => show(b.dataset.ov));
  });

  /* ----- Broadcast graphics engine ----- */
  const items = [
    ['info', 'Info Line'],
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
    b.type = 'button';
    b.dataset.key = key;
    if (key === 'info') {
      infoBtn = b;
      b.textContent = infoText();
      b.addEventListener('click', () => { ov.hideInfo = !ov.hideInfo; pushOv(); });
      grid.appendChild(b);
      return;
    }
    b.textContent = label;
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
  $('ovClose').addEventListener('click', () => {
    grid.hidden = !grid.hidden;
    $('ovClose').textContent = grid.hidden ? 'Open' : 'Close';
  });

  /* ----- Custom Text ----- */
  $('bCustomText').addEventListener('click', () => {
    const t = prompt('Text to show on screen', ov.custom || '');
    if (t === null) return;
    show('custom', { custom: t });
  });

  /* ----- Customize: theme + colours + safe area ----- */
  const DEFS = {
    1: ['#33098a', '#0f0426', '#b8ff2e', '#ffc928'],
    2: ['#0f4aa8', '#031026', '#f4c64f', '#4fd8ff'],
    3: ['#1c1c26', '#2a0a12', '#ff3b4e', '#ffb400'],
    4: ['#0b0b10', '#1546c9', '#f2c200', '#ffd84a']
  };
  const PRESETS = [
    ['Purple', '#33098a', '#0f0426', '#b8ff2e', '#ffc928'],
    ['Blue', '#0f4aa8', '#031026', '#f4c64f', '#4fd8ff'],
    ['Red', '#b3122b', '#2a0309', '#ffffff', '#ffb400'],
    ['Green', '#0b7a3b', '#04210f', '#b8ff2e', '#ffffff'],
    ['Black', '#232323', '#050505', '#ffc928', '#ffffff']
  ];
  const KEYS = ['c1', 'c2', 'acc', 'acc2'];
  const IDS = ['cuC1', 'cuC2', 'cuAcc', 'cuAcc2'];

  function customize() {
    const old = document.getElementById('cuModal');
    if (old) old.remove();
    const w = document.createElement('div');
    w.id = 'cuModal';
    w.style.cssText = 'position:fixed;inset:0;z-index:200;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    const lab = 'display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px;margin-top:12px';
    const sel = 'font:inherit;padding:12px;border-radius:10px;border:1.5px solid #9aa8d8';
    const colorBox = (id, text) => '<label style="' + lab.replace('margin-top:12px', 'margin-top:0') + '">' + text + '<input type="color" id="' + id + '" style="width:100%;height:46px;border:0;border-radius:10px;padding:0"></label>';
    w.innerHTML =
      '<div style="background:#fff;color:#0a1a4a;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:18px;max-height:90vh;overflow:auto;font-family:Rubik,sans-serif">' +
      '<div style="font-size:20px;font-weight:700;margin-bottom:4px">Customize Overlay</div>' +
      '<label style="' + lab + '">Theme<select id="cuTheme" style="' + sel + '">' +
      '<option value="1">Theme 1 · PSL 2026</option><option value="2">Theme 2 · Champions Trophy</option><option value="3">Theme 3 · BBL style</option><option value="4">Theme 4 · Retro Pulse</option></select></label>' +
      '<label style="' + lab + '">Safe area (fixes cut-off in PRISM)<select id="cuSafe" style="' + sel + '">' +
      '<option value="100">100% · OBS / full screen</option><option value="90">90%</option><option value="85">85% · most phones</option><option value="80">80% · very wide phones</option></select></label>' +
      '<div style="font-size:12px;opacity:.7;margin-top:4px">After changing this, copy the overlay link again.</div>' +
      '<div style="font-weight:600;font-size:14px;margin:14px 0 6px">Quick colours</div>' +
      '<div id="cuPre" style="display:flex;gap:8px;flex-wrap:wrap"></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px">' +
      colorBox('cuC1', 'Gradient colour 1') + colorBox('cuC2', 'Gradient colour 2') +
      colorBox('cuAcc', 'Highlight colour') + colorBox('cuAcc2', 'Gold / second highlight') + '</div>' +
      '<div style="display:flex;gap:10px;margin-top:18px">' +
      '<button id="cuReset" style="flex:1;padding:13px;border:0;border-radius:12px;background:#e11d48;color:#fff;font:inherit;font-weight:700">Reset colours</button>' +
      '<button id="cuDone" style="flex:1;padding:13px;border:0;border-radius:12px;background:#0fa958;color:#fff;font:inherit;font-weight:700">Done</button></div></div>';
    document.body.appendChild(w);

    const g = (id) => document.getElementById(id);
    function refresh() {
      g('cuTheme').value = String(ov.theme || 1);
      g('cuSafe').value = String(storedSafe());
      const d = DEFS[ov.theme] || DEFS[1];
      KEYS.forEach((k, i) => { g(IDS[i]).value = ov[k] || d[i]; });
    }
    PRESETS.forEach((p) => {
      const b = document.createElement('button');
      b.textContent = p[0];
      b.style.cssText = 'border:0;border-radius:99px;padding:9px 14px;color:#fff;font:inherit;font-weight:600;background:linear-gradient(90deg,' + p[1] + ',' + p[2] + ');outline:2px solid ' + p[3];
      b.addEventListener('click', () => {
        ov.c1 = p[1]; ov.c2 = p[2]; ov.acc = p[3]; ov.acc2 = p[4];
        refresh(); pushOv();
      });
      g('cuPre').appendChild(b);
    });
    g('cuTheme').addEventListener('change', (e) => { ov.theme = Number(e.target.value); refresh(); pushOv(); });
    g('cuSafe').addEventListener('change', (e) => { try { localStorage.setItem('crickbd_safe', e.target.value); } catch (er) {} });
    IDS.forEach((id, i) => g(id).addEventListener('input', (e) => { ov[KEYS[i]] = e.target.value; pushOv(); }));
    g('cuReset').addEventListener('click', () => { KEYS.forEach((k) => { ov[k] = ''; }); refresh(); pushOv(); });
    g('cuDone').addEventListener('click', () => w.remove());
    refresh();
  }
  $('bCustomize').addEventListener('click', customize);

  /* ----- Hide score card / speed / wagon / send ----- */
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
    const orig = b.innerHTML;
    b.innerHTML = '<b>SENT ✓</b>';
    setTimeout(() => { b.innerHTML = orig; }, 900);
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

  /* ----- Select Player: everyone from both squads, with the team short name ----- */
  function fillPlayers() {
    const sel = $('selPlayer');
    const keep = sel.value;
    const seen = {};
    let html = '<option value="">Select Player</option>';
    const add = (name, short) => {
      const k = lc(name) + '|' + short;
      if (seen[k]) return;
      seen[k] = 1;
      html += '<option value="' + esc(name) + '">' + esc(name) + ' · ' + esc(short) + '</option>';
    };
    [m.team1, m.team2].forEach((tm) => (tm.players || []).forEach((p) => add(p, tm.short)));
    const batShort = team(L.bat).short, bowlShort = team(L.bowl).short;
    [L.striker, L.non].forEach((p) => p && add(p.name, batShort));
    (L.out || []).forEach((p) => add(p.name, batShort));
    Object.keys(L.bowlers || {}).forEach((n) => add(n, bowlShort));
    sel.innerHTML = html;
    sel.value = keep;
  }
  $('selPlayer').addEventListener('focus', fillPlayers);
  $('selPlayer').addEventListener('touchstart', fillPlayers);
  fillPlayers();

  document.querySelectorAll('[data-pl]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = $('selPlayer').value;
      if (!p) { alert('Select a player first.'); return; }
      show(b.dataset.pl, { player: p });
    });
  });

  markActive();
}
