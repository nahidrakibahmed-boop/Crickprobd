(function () {
  var C = window.STUDIO;
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rd = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };

  var S = rd('crickbd_style', {});
  if (!S || typeof S !== 'object') S = {};
  var qs = new URLSearchParams(location.search);
  var ov0 = rd('crickbd_overlay', {}) || {};
  var st = { theme: Number(qs.get('theme')) || Number(ov0.theme) || 1, tab: 'blk', sel: { blk: 'team', sheet: 'title' }, view: 'team1', mv: 5, sz: 5, rt: 5, ang: 15 };
  if ([1, 2, 3, 4].indexOf(st.theme) < 0) st.theme = 1;

  var TABS = [['blk', 'Score card'], ['sheet', 'Graphics card'], ['glob', 'Global']];
  var STEPS = { mv: [1, 2, 5, 10, 20, 50], sz: [1, 2, 5, 10, 25], rt: [1, 5, 15, 45], ang: [5, 15, 45, 90] };
  var DEFC = { c1: '#6a49c6', c2: '#32207c', fg: '#ffffff', sk: '#ffffff', b1: '#fff3b8', b2: '#8e6810', rb: '#2a1a00' };
  var TRS = [['', 'None'], ['150', '150 ms'], ['300', '300 ms'], ['600', '600 ms'], ['1000', '1 second'], ['2000', '2 seconds']];
  var ANS = [['', 'Default'], ['none', 'None'], ['fade', 'Fade'], ['left', 'Slide from left'], ['right', 'Slide from right'], ['down', 'Drop down'], ['up', 'Rise up'], ['zoom', 'Zoom']];

  /* ---------- data ---------- */
  function prune(o) {
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v && typeof v === 'object') { prune(v); if (!Object.keys(v).length) delete o[k]; }
    });
  }
  function save() {
    prune(S);
    try { localStorage.setItem('crickbd_style', JSON.stringify(S)); } catch (e) { alert('Could not save.'); }
  }
  function theme() {
    var k = String(st.theme), t = S[k];
    if (!t || typeof t !== 'object') t = S[k] = {};
    t.card = t.card || {}; t.b = t.b || {}; t.s = t.s || {};
    return t;
  }
  function O() {
    var t = theme();
    if (st.tab === 'glob') return t.card;
    var g = st.tab === 'blk' ? t.b : t.s, k = st.sel[st.tab];
    return g[k] || (g[k] = {});
  }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- html helpers ---------- */
  function row(l, inner) { return '<div class="cr"><span class="cl">' + l + '</span><div class="cc">' + inner + '</div></div>'; }
  function head(t) { return '<div class="gh">' + t + '</div>'; }
  function stepSel(key, label) {
    return row(label, '<select data-a="step" data-s="' + key + '">' + STEPS[key].map(function (n) {
      return '<option value="' + n + '"' + (st[key] === n ? ' selected' : '') + '>' + n + '</option>';
    }).join('') + '</select>');
  }
  function stepper(f, label, unit, def, s, mn, mx) {
    var o = O(), v = o[f] == null ? def : o[f];
    var a = ' data-a="n" data-f="' + f + '" data-def="' + def + '" data-s="' + s + '" data-min="' + mn + '" data-max="' + mx + '"';
    return row(label, '<div class="stp"><button' + a + ' data-d="-1">−</button><b>' + v + unit + '</b><button' + a + ' data-d="1">+</button></div>');
  }
  function bothStepper() {
    var o = O(), a = ' data-a="n" data-f="both" data-def="100" data-s="sz" data-min="10" data-max="500"';
    return row('Size (both)', '<div class="stp"><button' + a + ' data-d="-1">−</button><b>' + (o.sw == null ? 100 : o.sw) + '% · ' + (o.sh == null ? 100 : o.sh) + '%</b><button' + a + ' data-d="1">+</button></div>');
  }
  function colorBox(f, label) {
    var v = O()[f];
    return row(label, '<div class="cb2"><input type="color" data-a="col" data-f="' + f + '" value="' + (v || DEFC[f] || '#888888') + '"><em>' + (v ? '' : 'auto') + '</em><button class="x" data-a="clr" data-f="' + f + '" title="Back to auto">×</button></div>');
  }
  function tri(f, label) {
    var v = O()[f], cur = v === 1 ? '1' : v === 0 ? '0' : 'a';
    return row(label, '<div class="seg">' + [['a', 'Auto'], ['1', 'On'], ['0', 'Off']].map(function (x) {
      return '<button data-a="tri" data-f="' + f + '" data-v="' + x[0] + '" class="' + (cur === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>');
  }
  function selBox(f, label, opts) {
    var v = String(O()[f] == null ? '' : O()[f]);
    return row(label, '<select data-a="sel" data-f="' + f + '">' + opts.map(function (x) {
      return '<option value="' + x[0] + '"' + (v === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
    }).join('') + '</select>');
  }

  /* ---------- groups ---------- */
  function gPos(label) {
    var o = O();
    return head(label || 'Position') +
      row('Move', '<div class="dpad"><button class="u" data-a="mv" data-x="0" data-y="-1">▲</button><button class="l" data-a="mv" data-x="-1" data-y="0">◀</button><button class="c" data-a="mvr">reset</button><button class="r" data-a="mv" data-x="1" data-y="0">▶</button><button class="d" data-a="mv" data-x="0" data-y="1">▼</button></div>') +
      row('Now', '<span class="rd">X ' + (o.x || 0) + ' px · Y ' + (o.y || 0) + ' px</span>') +
      stepSel('mv', 'Step (px)');
  }
  function gGrad(label) {
    var a = O().ang;
    var b = function (d, ch) { return '<button data-a="ang" data-v="' + d + '" class="' + (a === d ? 'on' : '') + '">' + ch + '</button>'; };
    return head(label || 'Gradient') + colorBox('c1', 'Colour 1') + colorBox('c2', 'Colour 2') +
      row('Direction', '<div class="apad">' + b(315, '↖') + b(0, '↑') + b(45, '↗') + b(270, '←') + '<i>' + (a == null ? 'auto' : a + '°') + '</i>' + b(90, '→') + b(225, '↙') + b(180, '↓') + b(135, '↘') + '</div>') +
      stepper('ang', 'Angle', '°', 180, 'ang', 0, 360) + stepSel('ang', 'Angle step');
  }
  function tail() {
    var o = O();
    return head('Visibility') + row('Show', '<button class="tg2 ' + (o.hide ? 'off' : '') + '" data-a="tgl" data-f="hide">' + (o.hide ? 'Hidden · tap to show' : 'Visible · tap to hide') + '</button>') +
      '<button class="rst" data-a="rst">Reset this part</button>';
  }
  function gText(o2) {
    var h = head('Text');
    if (o2.size) h += stepper('ts', 'Text size', '%', 100, 'sz', 20, 400) + stepSel('sz', 'Size step (%)');
    if (o2.color) h += colorBox('fg', 'Text colour');
    if (o2.style) h += tri('bold', 'Bold') + tri('ital', 'Italic');
    if (o2.tr) h += selBox('tr', 'Colour transition', TRS);
    if (o2.an) h += selBox('an', 'Entrance', ANS);
    return h;
  }
  function gSize(o2) {
    var h = head('Shape size');
    if (o2.both) h += bothStepper();
    if (o2.w) h += stepper('sw', 'Width', '%', 100, 'sz', 10, 500);
    if (o2.h) h += stepper('sh', 'Height', '%', 100, 'sz', 10, 500);
    if (o2.rad) h += stepper('rad', 'Corner radius', 'px', 0, 'mv', 0, 300);
    return h + stepSel('sz', 'Size step (%)');
  }
  function gRot() { return head('Rotation') + stepper('r', 'Rotate', '°', 0, 'rt', -360, 360) + stepSel('rt', 'Rotate step (°)'); }
  function gOp() { return stepper('o', 'Opacity', '%', 100, 'sz', 0, 100); }

  /* ---------- panels ---------- */
  function panel() {
    if (st.tab === 'glob') return globPanel();
    var list = st.tab === 'blk' ? C.blocks : C.sheet;
    var def = list.filter(function (x) { return x.k === st.sel[st.tab]; })[0] || list[0];
    var t = st.tab === 'blk' ? 'blk' : def.t;
    var h = '<div class="pt">' + esc(def.n) + '</div>';
    if (t === 'blk') {
      if (def.k === 'crr' && st.theme === 3) h += '<p class="nt">Theme 3 (BBL) has no CRR box. Its info line already shows the projection.</p>';
      return h + gPos() + gText({ size: 1, color: 1, style: 1 }) + gGrad('Background shape colour') +
        gSize({ w: 1, h: 1, rad: 1 }) + tail();
    }
    if (t === 'text') return h + gPos() + gText({ size: 1, color: 1, style: 1, tr: 1, an: 1 }) + tail();
    if (t === 'row') return h + gPos() + gSize({ w: 1, h: 1, rad: 1 }) + gRot() + gGrad() + gOp() + tail();
    if (t === 'shape') return h + gPos() + gSize({ both: 1, w: 1, h: 1 }) + gRot() + gGrad() + gOp() + tail();
    if (t === 'tex') return h + gPos() + gSize({ both: 1, w: 1, h: 1 }) + gRot() + head('Colour') + colorBox('c1', 'Colour') + gOp() + tail();
    if (t === 'glow') return h + gPos() + head('Colour') + colorBox('c1', 'Glow colour') + gOp() + tail();
    if (t === 'bg') return h + '<p class="nt">The biggest shape behind everything. Pick two colours and the direction.</p>' + gGrad() + '<button class="rst" data-a="rst">Reset this part</button>';
    if (t === 'shield') {
      return h + gPos() + gSize({ both: 1 }) + gRot() + gGrad('Shield fill') +
        head('Shield border') + colorBox('b1', 'Border 1') + colorBox('b2', 'Border 2') +
        head('Shield text') + colorBox('fg', 'Name colour') + colorBox('rb', 'Ribbon text') + gOp() + tail();
    }
    if (t === 'run') {
      var o = O();
      return h + gPos() + head('Running text') + stepper('ts', 'Text size', '%', 100, 'sz', 20, 300) + stepSel('sz', 'Size step (%)') +
        colorBox('fg', 'Fill colour') + colorBox('sk', 'Outline colour') +
        selBox('dir', 'Direction', [['', 'Forward (up)'], ['rev', 'Reverse (down)']]) +
        stepper('spd', 'Speed', ' px/s', 90, 10, 10, 600) + gOp() + tail();
    }
    return h;
  }
  function globPanel() {
    var o = O();
    var h = '<div class="pt">Main score card &amp; tools</div>' +
      head('Score card size') + stepper('sc', 'Scale', '%', 100, 'sz', 50, 200) + stepSel('sz', 'Size step (%)') +
      stepper('side', 'Side gap', ' px', 24, 'mv', 0, 400) +
      gPos('Score card position') +
      head('CRR ↔ Target (2nd innings)') +
      row('Auto switch', '<button class="tg2 ' + (o.crrAuto === false ? 'off' : '') + '" data-a="tgl" data-f="crrAuto">' + (o.crrAuto === false ? 'OFF · tap to turn on' : 'ON · tap to turn off') + '</button>') +
      stepper('crrSecs', 'Every', ' sec', 10, 1, 3, 60) +
      selBox('trans', 'Score card transition', TRS) +
      head('Theme tools') +
      '<button class="big g" data-a="copyall">Copy ' + esc(String(C.themes.filter(function (x) { return x[0] === st.theme; })[0][1])) + ' settings to all themes</button>' +
      '<button class="big" data-a="rstTheme">Reset this theme only</button>' +
      head('Backup') +
      '<div class="two"><button class="big g" data-a="exp">Export settings</button><button class="big" data-a="imp">Import settings</button></div>' +
      '<button class="rst" data-a="rstAll">Reset ALL settings</button>';
    return h;
  }

  /* ---------- screen ---------- */
  function drawTop() {
    $('themes').innerHTML = C.themes.map(function (t) { return '<button data-a="th" data-v="' + t[0] + '" class="' + (st.theme === t[0] ? 'on' : '') + '">Theme ' + t[0] + ' · ' + t[1] + '</button>'; }).join('');
    $('tabs').innerHTML = TABS.map(function (t) { return '<button data-a="tab" data-v="' + t[0] + '" class="' + (st.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('');
    $('views').hidden = st.tab !== 'sheet';
    $('views').innerHTML = C.views.map(function (v) { return '<button data-a="view" data-v="' + v[0] + '" class="' + (st.view === v[0] ? 'on' : '') + '">' + v[1] + '</button>'; }).join('');
    var list = st.tab === 'blk' ? C.blocks : st.tab === 'sheet' ? C.sheet : [];
    $('els').hidden = !list.length;
    $('els').innerHTML = list.map(function (x) { return '<button data-a="el" data-v="' + x.k + '" class="' + (st.sel[st.tab] === x.k ? 'on' : '') + '">' + esc(x.n) + '</button>'; }).join('');
  }
  function drawPanel() { $('panel').innerHTML = panel(); }
  function drawAll() { drawTop(); drawPanel(); }

  /* ---------- preview ---------- */
  function setView(v) {
    try { localStorage.setItem('crickbd_prevscr', v); } catch (e) {}
  }
  function loadPrev() { $('pvf').src = 'overlay.html?demo=1&bg=1&room=demo&theme=' + st.theme; }
  function fitPrev() { $('pvf').style.transform = 'scale(' + ($('pvs').clientWidth / 1920) + ')'; }
  function applyTab() {
    if (st.tab === 'sheet') setView(st.view); else setView('none');
  }

  /* ---------- events ---------- */
  function onClick(e) {
    var b = e.target.closest('button[data-a]');
    if (!b) return;
    var a = b.dataset.a, o;
    if (a === 'th') { st.theme = Number(b.dataset.v); loadPrev(); drawAll(); return; }
    if (a === 'tab') { st.tab = b.dataset.v; applyTab(); drawAll(); return; }
    if (a === 'view') { st.view = b.dataset.v; setView(st.view); drawTop(); return; }
    if (a === 'el') { st.sel[st.tab] = b.dataset.v; drawAll(); return; }
    o = O();
    if (a === 'mv') { o.x = (o.x || 0) + Number(b.dataset.x) * st.mv; o.y = (o.y || 0) + Number(b.dataset.y) * st.mv; }
    else if (a === 'mvr') { delete o.x; delete o.y; }
    else if (a === 'n') {
      var f = b.dataset.f, d = Number(b.dataset.d), def = Number(b.dataset.def), sk = b.dataset.s;
      var step = isNaN(Number(sk)) ? st[sk] : Number(sk);
      var mn = Number(b.dataset.min), mx = Number(b.dataset.max);
      if (f === 'both') { ['sw', 'sh'].forEach(function (q) { o[q] = clamp((o[q] == null ? 100 : o[q]) + d * step, mn, mx); }); }
      else {
        var v = (o[f] == null ? def : o[f]) + d * step;
        if (f === 'ang') v = ((v % 360) + 360) % 360;
        o[f] = clamp(v, mn, mx);
      }
    }
    else if (a === 'clr') { delete o[b.dataset.f]; }
    else if (a === 'ang') { o.ang = Number(b.dataset.v); }
    else if (a === 'tri') { var tv = b.dataset.v; if (tv === 'a') delete o[b.dataset.f]; else o[b.dataset.f] = Number(tv); }
    else if (a === 'tgl') {
      var tf = b.dataset.f;
      if (tf === 'crrAuto') { if (o.crrAuto === false) delete o.crrAuto; else o.crrAuto = false; }
      else { if (o[tf]) delete o[tf]; else o[tf] = true; }
    }
    else if (a === 'rst') {
      if (!confirm('Reset this part to the default look?')) return;
      var t = theme(), g = st.tab === 'blk' ? t.b : t.s;
      delete g[st.sel[st.tab]];
    }
    else if (a === 'copyall') {
      var cur = JSON.stringify(theme());
      ['1', '2', '3', '4'].forEach(function (k) { if (k !== String(st.theme)) S[k] = JSON.parse(cur); });
      save(); alert('Copied to all themes.'); return;
    }
    else if (a === 'rstTheme') { if (!confirm('Reset every setting of this theme?')) return; delete S[String(st.theme)]; }
    else if (a === 'rstAll') { if (!confirm('Reset ALL settings of ALL themes? Everything goes back to the original look.')) return; S = {}; }
    else if (a === 'exp') {
      var blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
      var l = document.createElement('a');
      l.href = URL.createObjectURL(blob);
      l.download = 'crickbd-style-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(l); l.click(); l.remove();
      setTimeout(function () { URL.revokeObjectURL(l.href); }, 2000);
      return;
    }
    else if (a === 'imp') { $('fimp').click(); return; }
    else return;
    save();
    drawAll();
  }
  $('themes').addEventListener('click', onClick);
  $('tabs').addEventListener('click', onClick);
  $('views').addEventListener('click', onClick);
  $('els').addEventListener('click', onClick);
  $('panel').addEventListener('click', onClick);

  $('panel').addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset.a === 'col') { O()[t.dataset.f] = t.value; save(); }
  });
  $('panel').addEventListener('change', function (e) {
    var t = e.target, a = t.dataset.a;
    if (a === 'col') { O()[t.dataset.f] = t.value; save(); drawPanel(); }
    else if (a === 'sel') {
      var o = O(), f = t.dataset.f, v = t.value;
      if (v === '') delete o[f]; else o[f] = (f === 'tr' || f === 'trans') ? Number(v) : v;
      save(); drawPanel();
    }
    else if (a === 'step') { st[t.dataset.s] = Number(t.value); }
  });
  $('fimp').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('bad');
        S = d; save(); drawAll();
        alert('Settings imported.');
      } catch (er) { alert('This is not a valid Studio settings file.'); }
    };
    r.readAsText(f);
    this.value = '';
  });
  addEventListener('resize', fitPrev);

  drawAll();
  loadPrev();
  fitPrev();
  applyTab();
})();
