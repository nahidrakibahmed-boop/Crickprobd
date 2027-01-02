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
      wagon: false, custom: '', player: '', name: '', weather: '', auto: false, autoSec: 8, t: 0 },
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
    ['fow', 'Fall of Wickets'], ['overSum', 'Over Summary'], ['result', 'Result Card'],
    ['lastWicket', 'Last Wicket'], ['needRun', 'Need Run'], ['partnership', 'Partnership'],
    ['partnership2', 'Partnership 2'], ['strike', 'Strike Batter'], ['playerPos', 'Player Position'],
    ['thisStage', 'This Stage'], ['line', 'Line'], ['bar', 'Bar'], ['wagon', 'Wagon'],
    ['freeHit', 'Free Hit'], ['pending', 'Pending'], ['out', 'Out'], ['notOut', 'Not Out'],
    ['hatTrick', 'Hat-trick Ball'], ['p1', 'P1'], ['p2', 'P2'], ['p3', 'P3'],
    ['tourSix', 'Tournament Six'], ['tourFour', 'Tournament Four'], ['tourWkt', 'Tournament Wickets'],
    ['innSix', 'Innings Six'], ['innFour', 'Innings Four'], ['innWkt', 'Innings Wickets'],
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
        (window.cbWeather ? window.cbWeather(ov.weather || '') : Promise.resolve(ov.weather || '')).then((d) => {
          const w = prompt('Weather text', d);
          if (w !== null) show('weather', { weather: w });
        });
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

  /* ----- Customize: theme, safe area, auto cards, vibration (colours and design live in Overlay Studio) ----- */
  function customize() {
    const old = document.getElementById('cuModal');
    if (old) old.remove();
    const w = document.createElement('div');
    w.id = 'cuModal';
    w.style.cssText = 'position:fixed;inset:0;z-index:200;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    const lab = 'display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px;margin-top:12px';
    const sel = 'font:inherit;padding:12px;border-radius:10px;border:1.5px solid #9aa8d8';
    const chk = 'display:flex;align-items:center;gap:10px;margin-top:14px;font-weight:600;font-size:14px';
    w.innerHTML =
      '<div style="background:#fff;color:#0a1a4a;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:18px;max-height:90vh;overflow:auto;font-family:Rubik,sans-serif">' +
      '<div style="font-size:20px;font-weight:700;margin-bottom:4px">Customize Overlay</div>' +
      '<label style="' + lab + '">Theme (live)<select id="cuTheme" style="' + sel + '">' +
      '<option value="1">Theme 1 · PSL 2026</option><option value="2">Theme 2 · Champions Trophy</option><option value="3">Theme 3 · BBL style</option><option value="4">Theme 4 · Retro Pulse</option><option value="5">Theme 5 · SA20 style</option><option value="6">Theme 6 · CricHeroes ticker</option></select></label>' +
      '<label style="' + lab + '">Safe area (fixes cut-off in PRISM)<select id="cuSafe" style="' + sel + '">' +
      '<option value="100">100% · OBS / full screen</option><option value="90">90%</option><option value="85">85% · most phones</option><option value="80">80% · very wide phones</option></select></label>' +
      '<div style="font-size:12px;opacity:.7;margin-top:4px">After changing the safe area, copy the overlay link again.</div>' +
      '<label style="' + lab + '">Auto graphics (wicket, over end, innings end, result)<select id="cuAuto" style="' + sel + '"><option value="0">Off</option><option value="1">On</option></select></label>' +
      '<label style="' + lab + '">Auto card stays for<select id="cuAutoSec" style="' + sel + '"><option value="6">6 seconds</option><option value="8">8 seconds</option><option value="10">10 seconds</option><option value="15">15 seconds</option></select></label>' +
      '<label style="' + chk + '"><input type="checkbox" id="cuVib" style="width:20px;height:20px"> Vibration on four, six and wicket</label>' +
      '<label style="' + chk + '"><input type="checkbox" id="cuSnd" style="width:20px;height:20px"> Small sound on four, six and wicket</label>' +
      '<a id="cuStudio" href="studio.html" style="display:block;margin-top:16px;padding:14px;border-radius:12px;background:linear-gradient(135deg,#6b4cff,#a24dff);color:#fff;text-align:center;font-weight:700;text-decoration:none">🎨 Open Overlay Studio (colours, shapes, text)</a>' +
      '<button id="cuDone" style="width:100%;margin-top:12px;padding:13px;border:0;border-radius:12px;background:#0fa958;color:#fff;font:inherit;font-weight:700">Done</button></div>';
    document.body.appendChild(w);

    const g = (id) => document.getElementById(id);
    g('cuTheme').value = String(ov.theme || 1);
    g('cuSafe').value = String(storedSafe());
    g('cuAuto').value = ov.auto ? '1' : '0';
    g('cuAutoSec').value = String(ov.autoSec || 8);
    g('cuStudio').href = 'studio.html?theme=' + (ov.theme || 1);
    let fb = {};
    try { fb = JSON.parse(localStorage.getItem('crickbd_fb')) || {}; } catch (e) {}
    g('cuVib').checked = fb.vib !== 0;
    g('cuSnd').checked = !!fb.snd;
    const saveFb = () => {
      try { localStorage.setItem('crickbd_fb', JSON.stringify({ vib: g('cuVib').checked ? 1 : 0, snd: g('cuSnd').checked ? 1 : 0 })); } catch (er) {}
    };

    g('cuTheme').addEventListener('change', (e) => {
      ov.theme = Number(e.target.value);
      g('cuStudio').href = 'studio.html?theme=' + ov.theme;
      pushOv();
    });
    g('cuSafe').addEventListener('change', (e) => { try { localStorage.setItem('crickbd_safe', e.target.value); } catch (er) {} });
    g('cuAuto').addEventListener('change', (e) => { ov.auto = e.target.value === '1'; pushOv(); });
    g('cuAutoSec').addEventListener('change', (e) => { ov.autoSec = Number(e.target.value); pushOv(); });
    g('cuVib').addEventListener('change', () => { saveFb(); if (g('cuVib').checked && navigator.vibrate) navigator.vibrate(60); });
    g('cuSnd').addEventListener('change', () => { saveFb(); if (g('cuSnd').checked && window.cbFeedback) window.cbFeedback('four'); });
    g('cuDone').addEventListener('click', () => w.remove());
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
