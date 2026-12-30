(function () {
  'use strict';
  var CB = window.CBS;
  var $ = function (id) { return document.getElementById(id); };
  if (!CB) { document.body.innerHTML = '<p style="padding:24px;color:#fff">js/overlay-studio.js is missing.</p>'; return; }
  var rd = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var TH = Object.keys(CB.THEMES).map(Number).sort(function (a, b) { return a - b; });
  var st = CB.load();
  var q = Number(new URLSearchParams(location.search).get('theme'));
  var th = TH.indexOf(q) > -1 ? q : (Number((rd('crickbd_overlay', {}) || {}).theme) || 1);
  if (TH.indexOf(th) < 0) th = 1;
  var mode = 'bar', grp = 'Main', sel = 'main', show = 'p1';
  var step = 5, szs = 5, rts = 5;
  var undo = [], redo = [], drag = false, imgCb = null, imgMax = 640;

  var DEF = { dx: 0, dy: 0, sx: 100, sy: 100, fs: 100, r: 0, op: 100, texo: 60, tx: 0, ty: 0, tsz: 100, dir: 135, tdir: 90, gt: 'l', ix: 50, iy: 50, iz: 100, rsp: 90, rsw: 6, olw: 0, gw: 0, tgw: 0 };
  var RG = {
    pos: ['dx', 'dy'], size: ['sx', 'sy', 'fs'], rot: ['r'], bg: ['c1', 'c2', 'dir', 'gt', 'hlc'],
    tc: ['tc1', 'tc2', 'tdir'], ts: ['b', 'i', 'caps'], tex: ['tex', 'texo', 'tx', 'ty', 'tcol', 'tsz', 'tgc', 'tgw'],
    oth: ['op', 'rad', 'flat', 'hide', 'show'], crop: ['ix', 'iy', 'iz'], run: ['rtxt', 'rdir', 'rsp', 'rsw'],
    ol: ['ol', 'olw'], gl: ['gc', 'gw'], ly: ['zi']
  };
  var HID = { 1: ['pp'], 2: ['pp'], 3: ['pp', 'batL', 'bwtL'], 4: ['batL', 'bwtL', 'ovrL', 'b1b', 'b2b'], 5: ['batL', 'bwtL'], 6: ['batL', 'bwtL', 'ovrL'] };
  var EXD = { rect: [300, 160], round: [300, 160], circle: [200, 200], tri: [220, 200], para: [320, 120], diamond: [220, 220], hex: [240, 210], star: [220, 210], line: [420, 10], img: [300, 300] };
  var SCREENS = [
    ['none', 'Score card only'], ['opening', 'Opening'], ['squad', 'Squad (both teams)'], ['team1', 'Team 1'], ['team2', 'Team 2'],
    ['match', 'Match summary'], ['batt', 'Batt summary'], ['bowl', 'Bowl summary'], ['topRun', 'Top run'], ['topWicket', 'Top wicket'],
    ['fow', 'Fall of wickets'], ['overSum', 'Over summary'], ['result', 'Result card'], ['motm', 'Man of the match'],
    ['tourSix', 'Tournament six'], ['tourFour', 'Tournament four'], ['tourWkt', 'Tournament wickets'],
    ['innSix', 'Innings six'], ['innFour', 'Innings four'], ['innWkt', 'Innings wickets'],
    ['playerPos', 'Player position'], ['partnership', 'Partnership'], ['partnership2', 'Partnership 2'],
    ['lastWicket', 'Last wicket'], ['needRun', 'Need run'], ['strike', 'Strike batter'], ['thisStage', 'This stage'],
    ['line', 'Line (run progression)'], ['bar', 'Bar (runs per over)'], ['wagon', 'Wagon'],
    ['freeHit', 'Free hit'], ['pending', 'Pending'], ['out', 'Out'], ['notOut', 'Not out'], ['hatTrick', 'Hat-trick ball'],
    ['p1', 'P1 (batter)'], ['p2', 'P2 (batter)'], ['p3', 'P3 (bowler)'],
    ['crr', 'CRR'], ['rr', 'RR'], ['extra', 'Extra'], ['target', 'Target'], ['target2', 'Target 2'],
    ['toss', 'Toss'], ['tourName', 'Tour name'], ['winfire', 'Winfire'], ['weather', 'Weather'], ['pointTable', 'Point table'],
    ['custom', 'Custom text (if set)']
  ];
  var SHEETSCR = ['team1', 'team2', 'squad', 'batt', 'bowl', 'match', 'topRun', 'topWicket', 'innSix', 'innFour', 'tourSix', 'tourFour', 'innWkt', 'tourWkt', 'playerPos', 'fow', 'result', 'motm'];
  var PRESETS = [
    ['Purple', '#33098a', '#0f0426', '#b8ff2e', '#ffc928'], ['Blue', '#0f4aa8', '#031026', '#f4c64f', '#4fd8ff'],
    ['Red', '#b3122b', '#2a0309', '#ffffff', '#ffb400'], ['Green', '#0b7a3b', '#04210f', '#b8ff2e', '#ffffff'],
    ['Black', '#232323', '#050505', '#ffc928', '#ffffff']
  ];
  var BAR_G = [], SHEET_G = [];
  CB.BAR.forEach(function (e) { if (BAR_G.indexOf(e[3]) < 0) BAR_G.push(e[3]); });
  CB.SHEET.forEach(function (e) { if (SHEET_G.indexOf(e[3]) < 0) SHEET_G.push(e[3]); });
  SHEET_G.push('My shapes');

  /* ---------- data helpers ---------- */
  function TD() { return CB.td(st, th); }
  function isEx(k) { return String(k).indexOf('ex_') === 0; }
  function exObj(k) { var id = k.slice(3); return TD().ex.filter(function (e) { return e.id === id; })[0]; }
  function O(k) { return isEx(k) ? exObj(k) : TD().el[k]; }
  function OE(k) { if (isEx(k)) return exObj(k); var t = TD(); return t.el[k] || (t.el[k] = {}); }
  function val(k, p) { var o = O(k); return o && o[p] != null ? o[p] : (DEF[p] != null ? DEF[p] : ''); }
  function put() { return CB.save(st); }
  function snap() { undo.push(JSON.stringify(st)); if (undo.length > 80) undo.shift(); redo = []; }
  function shapeLabel(t) { var f = CB.SHAPES.filter(function (x) { return x[0] === t; })[0]; return f ? f[1] : t; }
  function info(k) {
    if (isEx(k)) { var e = exObj(k); return e ? ['ex', 'My shape · ' + shapeLabel(e.t), 's', 'My shapes', 'c'] : null; }
    return CB.MAP[k] || null;
  }
  function setP(k, p, v, keep) {
    var o = OE(k);
    if (!o) return;
    if (v === '' || v == null || v === false || (!keep && p in DEF && v === DEF[p]) || (p === 'hide' && !v) || (p === 'flat' && !v)) delete o[p];
    else o[p] = v;
    if (!isEx(k) && !Object.keys(o).length) delete TD().el[k];
  }
  function addP(k, p, d) {
    var keep = isEx(k) && (p === 'x' || p === 'y' || p === 'w' || p === 'h');
    var v = (Number(val(k, p)) || 0) + d;
    if (p === 'sx' || p === 'sy' || p === 'fs') v = Math.max(5, v);
    if (p === 'w' || p === 'h') v = Math.max(4, v);
    if (p === 'iz') v = Math.max(100, v);
    if (p === 'olw') v = Math.max(0, Math.min(40, v));
    if (p === 'gw' || p === 'tgw') v = Math.max(0, Math.min(80, v));
    setP(k, p, v, keep);
  }
  function unitFor(p) {
    if (p === 'olw' || p === 'gw' || p === 'tgw') return 1;
    if (p === 'sx' || p === 'sy' || p === 'fs' || p === 'iz') return szs;
    if (p === 'r') return rts;
    return step;
  }
  function resetGroup(k, g) {
    var o = OE(k);
    if (!o) return;
    if (isEx(k) && (g === 'pos' || g === 'size')) {
      if (g === 'pos') { o.x = 420; o.y = 260; } else { var d = EXD[o.t] || [200, 120]; o.w = d[0]; o.h = d[1]; }
      return;
    }
    (RG[g] || []).forEach(function (p) { delete o[p]; });
    if (!isEx(k) && !Object.keys(o).length) delete TD().el[k];
  }
  function modified(k) { return !isEx(k) && !!(TD().el[k] && Object.keys(TD().el[k]).length); }
  function modTheme(n) {
    var t = st.themes[n];
    return !!(t && (Object.keys(t.el || {}).length || (t.ex || []).length || Object.keys(t.pal || {}).length || t.shImg));
  }

  function listFor() {
    if (mode === 'bar') return CB.BAR.filter(function (e) { return e[3] === grp; });
    if (grp === 'My shapes') return TD().ex.map(function (e, i) { return ['ex_' + e.id, '#' + (i + 1) + ' ' + shapeLabel(e.t), 's', 'My shapes', 'c']; });
    return CB.SHEET.filter(function (e) { return e[3] === grp; });
  }
  function fixSel() {
    if (mode !== 'bar' && mode !== 'sheet') return;
    var L = listFor();
    if (!L.some(function (e) { return e[0] === sel; })) sel = L.length ? L[0][0] : '';
  }
  function autoShow(k) {
    if (k === 'strip') show = 'needRun';
    else if (k === 'phead' || k === 'pbody') { if (show !== 'overSum') show = 'toss'; }
    else {
      var m = info(k);
      if (m && m[3] === 'Player card') { if (['p1', 'p2', 'p3', 'partnership', 'opening'].indexOf(show) < 0) show = 'p1'; }
      else if (m && m[3] === 'Summary card') show = 'match';
      else if (mode === 'sheet' && SHEETSCR.indexOf(show) < 0) show = 'team1';
    }
  }

  function pv() {
    try {
      localStorage.setItem('crickbd_studio_th', String(th));
      localStorage.setItem('crickbd_studio_show', show);
      localStorage.setItem('crickbd_studio_sel', (mode === 'bar' || mode === 'sheet') ? sel : '');
    } catch (e) {}
  }

  /* ---------- small html builders ---------- */
  function fmt(p, v) {
    if (['sx', 'sy', 'fs', 'op', 'texo', 'tsz', 'iz', 'ix', 'iy'].indexOf(p) > -1) return v + '%';
    if (['r', 'dir', 'tdir'].indexOf(p) > -1) return v + '°';
    if (p === 'rsp') return v + ' px/s';
    return v + 'px';
  }
  function chipRow(act, list, cur) {
    return '<div class="chs">' + list.map(function (v) { return '<button type="button" class="chip' + (String(v) === String(cur) ? ' on' : '') + '" data-a="' + act + '" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div>';
  }
  function blk(title, body, rst) {
    return '<div class="blk"><div class="bh"><b>' + title + '</b>' + (rst ? '<button type="button" class="ic" data-a="rst" data-p="' + rst + '">↺ Reset</button>' : '') + '</div>' + body + '</div>';
  }
  function stp(label, p, k) {
    return '<div class="stp"><span>' + label + '</span><button type="button" data-a="adj" data-p="' + p + '" data-s="-1">−</button><b>' + fmt(p, val(k, p)) + '</b><button type="button" data-a="adj" data-p="' + p + '" data-s="1">+</button></div>';
  }
  function both(label) {
    return '<div class="stp"><span>' + label + '</span><button type="button" data-a="both" data-s="-1">−</button><b>' + szs + '%</b><button type="button" data-a="both" data-s="1">+</button></div>';
  }
  function rng(label, p, min, max, stp2, k, def) {
    var v = val(k, p);
    if (v === '' || v == null) v = def;
    return '<div class="row"><label>' + label + '</label><input type="range" data-i="range" data-p="' + p + '" min="' + min + '" max="' + max + '" step="' + stp2 + '" value="' + v + '"><span class="rv">' + fmt(p, v) + '</span></div>';
  }
  function col(label, p, k, def) {
    var v = val(k, p);
    if (!/^#[0-9a-f]{6}$/i.test(String(v))) v = def;
    return '<div class="row"><label>' + label + '</label><input type="color" data-i="color" data-p="' + p + '" value="' + v + '"></div>';
  }
  function chk(label, p, k) {
    var o = O(k) || {};
    return '<label class="tgl"><input type="checkbox" data-i="chk" data-p="' + p + '"' + (o[p] ? ' checked' : '') + '> ' + label + '</label>';
  }
  function triRow(label, p, k) {
    var o = O(k) || {}, cur = o[p] == null ? '' : String(o[p]);
    return '<div class="row"><label>' + label + '</label></div><div class="tri">' +
      [['', 'Default'], ['1', 'On'], ['0', 'Off']].map(function (x) { return '<button type="button" class="' + (cur === x[0] ? 'on' : '') + '" data-a="tri" data-p="' + p + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function dirs(act, cur) {
    var a = [[0, '↑'], [45, '↗'], [90, '→'], [135, '↘'], [180, '↓'], [225, '↙'], [270, '←'], [315, '↖']];
    return '<div class="dirs">' + a.map(function (x) { return '<button type="button" class="' + (Number(cur) === x[0] ? 'on' : '') + '" data-a="' + act + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }

  /* ---------- editor blocks ---------- */
  function posBlock(k) {
    var ex = isEx(k), kx = ex ? 'x' : 'dx', ky = ex ? 'y' : 'dy';
    var x = Number(val(k, kx)) || 0, y = Number(val(k, ky)) || 0;
    return blk('Position',
      '<div class="pad"><span></span><button type="button" data-a="move" data-d="up">▲</button><span></span>' +
      '<button type="button" data-a="move" data-d="left">◀</button><div class="rd">X ' + x + ' · Y ' + y + '</div><button type="button" data-a="move" data-d="right">▶</button>' +
      '<span></span><button type="button" data-a="move" data-d="down">▼</button><span></span></div>' +
      '<div class="note">Each tap moves ' + step + ' px. Pick the step:</div>' + chipRow('step', [1, 2, 5, 10, 25, 50], step), 'pos');
  }
  function sizeBlock(k, type) {
    var ex = isEx(k), h;
    if (ex) h = stp('Width', 'w', k) + stp('Height', 'h', k) + both('Both together') + '<div class="note">Width and height use the same step as position (' + step + ' px). “Both together” scales by the % below.</div>' + chipRow('szu', [1, 2, 5, 10, 25], szs);
    else if (type === 't') h = stp('Text size', 'fs', k) + chipRow('szu', [1, 2, 5, 10, 25], szs);
    else h = stp('Width', 'sx', k) + stp('Height', 'sy', k) + both('Both together') + chipRow('szu', [1, 2, 5, 10, 25], szs);
    return blk('Size', h, 'size');
  }
  function rotBlock(k) { return blk('Rotation', stp('Angle', 'r', k) + chipRow('rtu', [1, 5, 15, 45, 90], rts), 'rot'); }
  function lyBlock(k) {
    var o = O(k) || {}, has = o.zi != null;
    return blk('Layer (front / back)',
      '<div class="stp"><span>Layer level</span><button type="button" data-a="zadj" data-s="-1">−</button><b>' + (has ? o.zi : 'auto') + '</b><button type="button" data-a="zadj" data-s="1">+</button></div>' +
      '<div class="btns"><button type="button" class="btn g" data-a="zfront">⬆ Bring to front</button><button type="button" class="btn" data-a="zback">⬇ Send to back</button></div>' +
      '<div class="note">Higher level = on top. “auto” keeps the normal order. A part sent to the back can hide behind the card’s own background; then use level 0 or 1.</div>', 'ly');
  }
  function bgBlock(k) {
    var o = O(k) || {};
    var gt = o.gt || 'l';
    var h = col('Colour 1', 'c1', k, '#7c5cff') + col('Colour 2', 'c2', k, '#3a1fb8') +
      '<div class="note">Direction of the gradient:</div>' + dirs('dir', val(k, 'dir')) +
      rng('Angle', 'dir', 0, 360, 1, k, 135) +
      '<div class="chs"><button type="button" class="chip' + (gt === 'l' ? ' on' : '') + '" data-a="gt" data-v="l">Linear</button><button type="button" class="chip' + (gt === 'r' ? ' on' : '') + '" data-a="gt" data-v="r">Radial</button></div>';
    if (k === 'b1' || k === 'b2') h += col('Striker highlight colour', 'hlc', k, '#ffffff');
    return blk('Colour & gradient', h, 'bg');
  }
  function texBlock(k) {
    var o = O(k) || {}, t = CB.TEXL[o.tex];
    var none = !o.tex || o.tex === 'none';
    var h = '<div class="chs"><button type="button" class="chip' + (none ? ' on' : '') + '" data-a="tex" data-v="none">None</button>' +
      Object.keys(CB.TEXL).map(function (n) { return '<button type="button" class="chip' + (o.tex === n ? ' on' : '') + '" data-a="tex" data-v="' + n + '">' + CB.TEXL[n].l + '</button>'; }).join('') + '</div>';
    if (!none) {
      h += rng('Texture strength', 'texo', 0, 100, 1, k, 60) + rng('Texture size', 'tsz', 20, 400, 5, k, 100);
      if (t && t.tint) h += col('Texture colour', 'tcol', k, '#ffffff');
      h += stp('Texture X', 'tx', k) + stp('Texture Y', 'ty', k) +
        '<div class="note">Texture position uses the step above (' + step + ' px). Neon glow of the texture:</div>' +
        col('Texture glow colour', 'tgc', k, '#19e6ff') + stp('Texture glow size', 'tgw', k);
    } else h += '<div class="note">“None” also removes the default stripes of the main score card. ↺ Reset brings them back.</div>';
    return blk('Texture', h, 'tex');
  }
  function olBlock(k) {
    return blk('Outline',
      col('Outline colour', 'ol', k, '#ffffff') + stp('Thickness', 'olw', k) +
      '<div class="note">Quick thickness (px):</div>' + chipRow('olset', [0, 1, 2, 3, 4, 6, 8, 12], val(k, 'olw')) +
      '<div class="note">0 = no outline. On a slanted shape the slanted edges stay without a line; switch on “Straight edges” under More to outline every side.</div>', 'ol');
  }
  function glBlock(k) {
    return blk('Neon glow',
      col('Glow colour', 'gc', k, '#19e6ff') + stp('Glow size', 'gw', k) +
      '<div class="note">Quick glow size (px):</div>' + chipRow('glset', [0, 4, 8, 12, 16, 24, 32], val(k, 'gw')) +
      '<div class="note">0 = no glow. On a slanted shape the glow shows inside and on the straight edges; switch on “Straight edges” under More for a full glow.</div>', 'gl');
  }
  function cropBlock(k) {
    var h = '<div class="note">Crop: the picture fills the shape. Use width and height above for the crop box, then move or zoom the picture inside it.</div>' +
      stp('Picture X', 'ix', k) + stp('Picture Y', 'iy', k) + stp('Zoom', 'iz', k) +
      '<div class="btns"><button type="button" class="btn b" data-a="imgup">Change picture</button></div>';
    return blk('Picture crop', h, 'crop');
  }
  function textColorBlock(k) {
    var h = col('Colour', 'tc1', k, '#ffffff') + col('Second colour (gradient text)', 'tc2', k, '#ffc928') + rng('Gradient angle', 'tdir', 0, 360, 1, k, 90) +
      '<div class="btns"><button type="button" class="btn" data-a="tc2off">Remove gradient</button></div>';
    return blk('Text colour', h, 'tc');
  }
  function textStyleBlock(k) {
    return blk('Style', triRow('Bold', 'b', k) + triRow('Italic', 'i', k) + triRow('CAPITALS', 'caps', k), 'ts');
  }
  function xBlock(k) {
    var o = O(k) || {}, h = '';
    if (k === 'sbars' || k === 'sline' || k === 'sring') h += blk('Colour', col('Line colour', 'tc1', k, '#ffffff'), 'tc');
    if (k === 'srun') {
      h += blk('Running text',
        '<div class="row"><label>Text (empty = team name)</label></div><div class="row"><input type="text" data-i="rtxt" data-p="rtxt" value="' + esc(o.rtxt || '') + '" placeholder="Team name"></div>' +
        '<div class="note">Direction:</div><div class="chs"><button type="button" class="chip' + (o.rdir !== 'r' ? ' on' : '') + '" data-a="rdir" data-v="">Up (default)</button><button type="button" class="chip' + (o.rdir === 'r' ? ' on' : '') + '" data-a="rdir" data-v="r">Down</button></div>' +
        rng('Speed', 'rsp', 20, 300, 5, k, 90) + rng('Outline thickness', 'rsw', 1, 20, 1, k, 6) +
        col('Outline colour', 'tc1', k, '#ffffff'), 'run');
    }
    if (k === 'shield') {
      h += blk('Shield body colours', col('Colour 1', 'c1', k, '#6a49c6') + col('Colour 2', 'c2', k, '#32207c'), 'bg');
      h += blk('Gold frame colours', col('Colour 1', 'tc1', k, '#fff3b8') + col('Colour 2', 'tc2', k, '#8e6810'), 'tc');
      var s = TD().shImg;
      h += blk('Shield picture (gallery)',
        (s ? '<img class="thumb" alt="" src="' + esc(s) + '">' : '<div class="note">Using the built-in gold shield.</div>') +
        '<div class="btns"><button type="button" class="btn b" data-a="shimg">Choose from gallery</button><button type="button" class="btn r" data-a="shimgdel">Remove picture</button></div>' +
        '<div class="note">A PNG with a transparent background looks best. The team name stays inside.</div>');
    }
    return h;
  }
  function othBlock(k, type) {
    var ex = isEx(k), h = rng('Opacity', 'op', 0, 100, 1, k, 100);
    if (type === 's' || type === 'b') {
      h += rng('Corner roundness', 'rad', 0, 200, 2, k, 0);
      if (!ex) h += chk('Straight edges (remove slanted cut)', 'flat', k);
    }
    if (!ex && HID[th] && HID[th].indexOf(k) > -1) h += chk('Show this part (this theme hides it by default)', 'show', k);
    if (!ex) h += chk('Hide this part', 'hide', k);
    return blk('More', h, 'oth');
  }
  function exTools(k) {
    var o = exObj(k) || {};
    return blk('Shape tools',
      '<div class="btns"><button type="button" class="btn g" data-a="dup">Duplicate</button><button type="button" class="btn r" data-a="del">Delete</button>' +
      '<button type="button" class="btn' + (o.z === 'b' ? ' g' : '') + '" data-a="back">Send behind text</button><button type="button" class="btn' + (o.z !== 'b' ? ' g' : '') + '" data-a="front">Bring in front</button></div>');
  }

  function editor(k) {
    var m = info(k);
    if (!m) return '<div class="card"><div class="note">Nothing to edit here yet.</div></div>';
    var type = m[2], ex = isEx(k), isImg = ex && (O(k) || {}).t === 'img';
    var h = '<div class="card ed"><div class="edh"><b>' + esc(m[1]) + '</b><button type="button" class="rst" data-a="rst" data-p="all">↺ Reset all</button></div>';
    h += posBlock(k) + sizeBlock(k, type) + rotBlock(k);
    if (k !== 'main') h += lyBlock(k);
    if ((type === 's' || type === 'b') && !isImg) h += bgBlock(k);
    if (type === 's' && !isImg) h += texBlock(k);
    if (isImg) h += cropBlock(k);
    if (type === 't' || type === 'b') h += textColorBlock(k) + textStyleBlock(k);
    if (type === 'x') h += xBlock(k);
    if (type !== 'x' && !isImg) h += olBlock(k);
    h += glBlock(k);
    h += othBlock(k, type);
    if (ex) h += exTools(k);
    return h + '</div>';
  }

  /* ---------- tabs ---------- */
  function colorTab() {
    var t = TD(), d = CB.DEFPAL[th] || CB.DEFPAL[1];
    var h = '<div class="card ed"><div class="edh"><b>Theme colours</b><button type="button" class="rst" data-a="palrst">↺ Reset</button></div>' +
      '<div class="note">These colours feed the score card and graphics card of this theme. A colour set on one part in the other tabs overrides them.</div>' +
      '<div class="chs">' + PRESETS.map(function (p, i) { return '<button type="button" class="chip" data-a="preset" data-v="' + i + '">' + p[0] + '</button>'; }).join('') + '</div>';
    [['c1', 'Gradient colour 1'], ['c2', 'Gradient colour 2'], ['acc', 'Highlight colour'], ['acc2', 'Gold / second highlight']].forEach(function (p) {
      h += '<div class="row"><label>' + p[1] + '</label><input type="color" data-i="pal" data-p="' + p[0] + '" value="' + (t.pal[p[0]] || d[p[0]]) + '"></div>';
    });
    h += '</div>';
    var dur = t.tr.dur == null ? 300 : t.tr.dur, cg = t.tr.chg || 'fade';
    h += '<div class="card ed"><div class="edh"><b>Change effect</b></div><div class="note">How a number looks when it changes (runs, overs, names).</div>' +
      '<div class="row"><label>Speed</label><input type="range" data-i="trdur" min="0" max="1500" step="50" value="' + dur + '"><span class="rv">' + dur + 'ms</span></div>' +
      '<div class="chs">' + [['fade', 'Fade'], ['glow', 'Glow'], ['flash', 'Flash'], ['blur', 'Blur'], ['none', 'None']].map(function (x) { return '<button type="button" class="chip' + (cg === x[0] ? ' on' : '') + '" data-a="chg" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    var sec = t.opt.autoSec == null ? 10 : t.opt.autoSec;
    h += '<div class="card ed"><div class="edh"><b>CRR ⇄ Target</b></div>' +
      '<label class="tgl"><input type="checkbox" data-i="crrAuto"' + (t.opt.crrAuto === false ? '' : ' checked') + '> In the 2nd innings, switch CRR and TARGET automatically</label>' +
      '<div class="row"><label>Switch every</label><input type="range" data-i="autoSec" min="3" max="60" step="1" value="' + sec + '"><span class="rv">' + sec + 's</span></div></div>';
    return h;
  }
  function toolsTab() {
    var others = TH.filter(function (n) { return n !== th; });
    return '<div class="card ed"><div class="edh"><b>Tools</b></div>' +
      '<div class="note">Copy all settings of another theme into theme ' + th + ':</div><div class="chs">' + others.map(function (n) { return '<button type="button" class="chip" data-a="copyFrom" data-v="' + n + '">Theme ' + n + '</button>'; }).join('') + '</div>' +
      '<div class="btns"><button type="button" class="btn" data-a="exp">Export settings</button><button type="button" class="btn" data-a="imp">Import settings</button></div>' +
      '<div class="btns"><button type="button" class="btn r" data-a="rstTheme">Reset this theme</button><button type="button" class="btn r" data-a="rstAll">Reset ALL themes</button></div>' +
      '<div class="note">Every change is saved at once and goes live to the overlay. Use ↶ ↷ at the top to undo or redo.</div></div>';
  }

  function render() {
    var y = window.scrollY;
    fixSel();
    var h = '<div class="tabs">' + TH.map(function (n) {
      return '<button type="button" class="tab g' + (n === th ? ' on' : '') + '" data-a="theme" data-v="' + n + '">' + n + ' · ' + esc(CB.THEMES[n]) + (modTheme(n) ? ' ●' : '') + '</button>';
    }).join('') + '</div>';
    h += '<div class="tabs">' + [['bar', 'Score card'], ['sheet', 'Graphics card'], ['color', 'Colours & effects'], ['tools', 'Tools']].map(function (x) {
      return '<button type="button" class="tab' + (mode === x[0] ? ' on' : '') + '" data-a="mode" data-v="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    if (mode === 'bar' || mode === 'sheet') {
      var G = mode === 'bar' ? BAR_G : SHEET_G;
      h += '<div class="tabs">' + G.map(function (g) { return '<button type="button" class="tab' + (grp === g ? ' on' : '') + '" data-a="grp" data-v="' + esc(g) + '">' + esc(g) + '</button>'; }).join('') + '</div>';
      if (mode === 'sheet' && grp === 'My shapes') {
        h += '<div class="card"><h3>ADD A SHAPE</h3><div class="shp">' + CB.SHAPES.map(function (s) { return '<button type="button" data-a="addshape" data-v="' + s[0] + '">' + s[1] + '</button>'; }).join('') +
          '</div><div class="note">Add a shape, then move, resize, crop and colour it below. “Image” adds a picture from your gallery.</div></div>';
      }
      var L = listFor();
      if (L.length) {
        h += '<div class="card"><h3>' + esc(grp.toUpperCase()) + '</h3><div class="els">' + L.map(function (e) {
          return '<button type="button" class="el' + (e[0] === sel ? ' on' : '') + (modified(e[0]) ? ' mod' : '') + '" data-a="sel" data-v="' + esc(e[0]) + '">' + esc(e[1]) + '</button>';
        }).join('') + '</div></div>';
      }
      if (sel) h += editor(sel);
    } else if (mode === 'color') h += colorTab();
    else h += toolsTab();
    $('app').innerHTML = h;
    /* keep the chosen theme tab in view */
    var on = $('app').querySelector('.tab.g.on');
    if (on && on.parentNode) {
      var pr = on.parentNode.getBoundingClientRect(), r = on.getBoundingClientRect();
      on.parentNode.scrollLeft += r.left - pr.left - 16;
    }
    $('bUndo').disabled = !undo.length;
    $('bRedo').disabled = !redo.length;
    $('pvSel').value = show;
    window.scrollTo(0, y);
  }

  /* ---------- images ---------- */
  function shrink(file, max, cb) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, max / Math.max(im.width, im.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/webp', 0.9));
      };
      im.onerror = function () { alert('Could not read this image.'); };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function pickImage(max, cb) { imgMax = max; imgCb = cb; $('fImg').click(); }
  $('fImg').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (f && imgCb) shrink(f, imgMax, function (d) { var cb = imgCb; imgCb = null; cb(d); });
  });

  function addEx(type, src) {
    var d = EXD[type] || [200, 120];
    var o = { id: 's' + Date.now().toString(36) + Math.floor(Math.random() * 99), t: type, x: 420, y: 260, w: d[0], h: d[1], z: 'f' };
    if (type !== 'img') o.c1 = '#ffc928';
    if (src) o.src = src;
    TD().ex.push(o);
    mode = 'sheet'; grp = 'My shapes'; sel = 'ex_' + o.id;
    if (SHEETSCR.indexOf(show) < 0) show = 'team1';
  }

  /* ---------- actions ---------- */
  function doUndo() {
    if (!undo.length) return;
    redo.push(JSON.stringify(st));
    st = JSON.parse(undo.pop());
    put(); fixSel(); pv(); render();
  }
  function doRedo() {
    if (!redo.length) return;
    undo.push(JSON.stringify(st));
    st = JSON.parse(redo.pop());
    put(); fixSel(); pv(); render();
  }
  $('bUndo').addEventListener('click', doUndo);
  $('bRedo').addEventListener('click', doRedo);

  function act(d) {
    var a = d.a, k = sel, ex = isEx(k), n;
    switch (a) {
      case 'theme': th = Number(d.v); fixSel(); pv(); break;
      case 'mode':
        mode = d.v;
        if (mode === 'bar') { grp = BAR_G[0]; sel = ''; }
        else if (mode === 'sheet') { grp = SHEET_G[0]; sel = ''; if (SHEETSCR.indexOf(show) < 0) show = 'team1'; }
        fixSel(); pv(); break;
      case 'grp': grp = d.v; sel = ''; fixSel(); autoShow(sel); pv(); break;
      case 'sel': sel = d.v; autoShow(sel); pv(); break;
      case 'step': step = Number(d.v); break;
      case 'szu': szs = Number(d.v); break;
      case 'rtu': rts = Number(d.v); break;
      case 'move':
        snap();
        var kx = ex ? 'x' : 'dx', ky = ex ? 'y' : 'dy';
        if (d.d === 'up') addP(k, ky, -step); else if (d.d === 'down') addP(k, ky, step);
        else if (d.d === 'left') addP(k, kx, -step); else addP(k, kx, step);
        put(); break;
      case 'adj': snap(); addP(k, d.p, Number(d.s) * unitFor(d.p)); put(); break;
      case 'both':
        snap();
        if (ex) { var o = exObj(k), f = 1 + Number(d.s) * szs / 100; o.w = Math.max(4, Math.round(o.w * f)); o.h = Math.max(4, Math.round(o.h * f)); }
        else { addP(k, 'sx', Number(d.s) * szs); addP(k, 'sy', Number(d.s) * szs); }
        put(); break;
      case 'rst':
        snap();
        if (d.p === 'all') {
          if (ex) ['pos', 'size', 'rot', 'bg', 'tex', 'oth', 'crop', 'ol', 'gl', 'ly'].forEach(function (g) { resetGroup(k, g); });
          else delete TD().el[k];
        } else resetGroup(k, d.p);
        put(); break;
      case 'zfront': snap(); setP(k, 'zi', 60); put(); break;
      case 'zback': snap(); setP(k, 'zi', -1); put(); break;
      case 'zadj':
        snap();
        var cur = O(k) && O(k).zi != null ? Number(O(k).zi) : 1;
        setP(k, 'zi', cur + Number(d.s));
        put(); break;
      case 'dir': snap(); setP(k, 'dir', Number(d.v)); put(); break;
      case 'gt': snap(); setP(k, 'gt', d.v); put(); break;
      case 'tex': snap(); setP(k, 'tex', d.v); put(); break;
      case 'olset': snap(); setP(k, 'olw', Number(d.v)); put(); break;
      case 'glset': snap(); setP(k, 'gw', Number(d.v)); put(); break;
      case 'tri': snap(); setP(k, d.p, d.v); put(); break;
      case 'tc2off': snap(); setP(k, 'tc2', ''); put(); break;
      case 'rdir': snap(); setP(k, 'rdir', d.v); put(); break;
      case 'chg': snap(); TD().tr.chg = d.v; put(); break;
      case 'preset':
        snap(); n = PRESETS[Number(d.v)];
        TD().pal = { c1: n[1], c2: n[2], acc: n[3], acc2: n[4] }; put(); break;
      case 'palrst': snap(); TD().pal = {}; put(); break;
      case 'addshape':
        if (d.v === 'img') { pickImage(800, function (src) { snap(); addEx('img', src); put(); pv(); render(); }); return; }
        snap(); addEx(d.v); put(); pv(); break;
      case 'dup':
        n = exObj(k); if (!n) return;
        snap();
        var c = JSON.parse(JSON.stringify(n));
        c.id = 's' + Date.now().toString(36) + Math.floor(Math.random() * 99); c.x = (n.x || 0) + 30; c.y = (n.y || 0) + 30;
        TD().ex.push(c); sel = 'ex_' + c.id; put(); pv(); break;
      case 'del':
        if (!confirm('Delete this shape?')) return;
        snap(); TD().ex = TD().ex.filter(function (e) { return 'ex_' + e.id !== k; }); sel = ''; fixSel(); put(); pv(); break;
      case 'front': snap(); exObj(k).z = 'f'; put(); break;
      case 'back': snap(); exObj(k).z = 'b'; put(); break;
      case 'imgup':
        pickImage(800, function (src) { snap(); var o2 = exObj(k); if (o2) o2.src = src; put(); render(); }); return;
      case 'shimg':
        pickImage(640, function (src) { snap(); TD().shImg = src; put(); render(); }); return;
      case 'shimgdel': snap(); delete TD().shImg; put(); break;
      case 'copyFrom':
        if (!confirm('Replace theme ' + th + ' settings with theme ' + d.v + '?')) return;
        snap(); st.themes[th] = JSON.parse(JSON.stringify(CB.td(st, Number(d.v)))); put(); fixSel(); pv(); break;
      case 'rstTheme':
        if (!confirm('Reset everything in theme ' + th + ' to the original look?')) return;
        snap(); delete st.themes[th]; put(); fixSel(); pv(); break;
      case 'rstAll':
        if (!confirm('Reset ALL themes to the original look?')) return;
        if (!confirm('Last check: this removes every custom setting. Continue?')) return;
        snap(); st = { v: 1, themes: {} }; put(); fixSel(); pv(); break;
      case 'exp':
        /* inside the APK: save straight to Downloads */
        if (window.App && App.save) { App.save('crickbd-studio-' + Date.now() + '.json', exportText()); return; }
        var blob = new Blob([exportText()], { type: 'application/json' });
        var an = document.createElement('a');
        an.href = URL.createObjectURL(blob);
        an.download = 'crickbd-studio-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(an); an.click(); an.remove();
        setTimeout(function () { URL.revokeObjectURL(an.href); }, 2000);
        return;
      case 'imp': $('fImp').click(); return;
      default: return;
    }
    render();
  }
  $('app').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]');
    if (b) act(b.dataset);
  });

  /* ---------- live inputs (sliders, colours, text, checkboxes) ---------- */
  function setVal(t) {
    var i = t.dataset.i, p = t.dataset.p, v = t.value, k = sel;
    if (i === 'pal') { TD().pal[p] = v; }
    else if (i === 'trdur') { TD().tr.dur = Number(v); }
    else if (i === 'autoSec') { TD().opt.autoSec = Number(v); }
    else if (i === 'range') { v = Number(v); setP(k, p, v, isEx(k) && (p === 'x' || p === 'y' || p === 'w' || p === 'h')); }
    else if (i === 'color') { setP(k, p, v); }
    else if (i === 'rtxt') { setP(k, 'rtxt', v); }
    var rv = t.closest('.row') && t.closest('.row').querySelector('.rv');
    if (rv) rv.textContent = i === 'trdur' ? v + 'ms' : i === 'autoSec' ? v + 's' : fmt(p, v);
    put();
  }
  $('app').addEventListener('input', function (e) {
    var t = e.target, i = t.dataset && t.dataset.i;
    if (!i || i === 'chk' || i === 'crrAuto') return;
    if (!drag) { snap(); drag = true; }
    setVal(t);
  });
  $('app').addEventListener('change', function (e) {
    var t = e.target, i = t.dataset && t.dataset.i;
    if (!i) return;
    drag = false;
    if (i === 'chk') { snap(); setP(sel, t.dataset.p, t.checked); put(); render(); }
    else if (i === 'crrAuto') { snap(); if (t.checked) delete TD().opt.crrAuto; else TD().opt.crrAuto = false; put(); }
    else if (i === 'rtxt') { t.blur(); }
    else if (i === 'range') { render(); }
  });
  $('app').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); }
  });

  function exportText() {
    var o = JSON.parse(JSON.stringify(st));
    o.card = { stars: localStorage.getItem('crickbd_stars'), shapes: localStorage.getItem('crickbd_shapes') };
    return JSON.stringify(o);
  }

  /* score card stays; graphics card parts come from the other design */
  function graphicsOnly(mine, other) {
    var out = JSON.parse(JSON.stringify(mine || {}));
    var from = (other && other.el) || {};
    out.el = out.el || {};
    var keys = CB.SHEET.map(function (e) { return e[0]; })
      .concat(Object.keys(from).concat(Object.keys(out.el)).filter(function (k) { return k.indexOf('pc_') === 0; }));
    keys.forEach(function (k) {
      if (from[k]) out.el[k] = JSON.parse(JSON.stringify(from[k]));
      else delete out.el[k];
    });
    return out;
  }

  $('fImp').addEventListener('change', function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result);
        if (!o || typeof o !== 'object' || !o.themes) throw new Error('bad');
        var have = Object.keys(o.themes).filter(function (n) { return Object.keys((o.themes[n] || {}).el || {}).length; });
        var best = have.indexOf(String(th)) > -1 ? String(th) : have[have.length - 1] || String(th);
        var from = prompt('Which theme of this file should go into Theme ' + th + '?\nThemes with settings in the file: ' + have.join(', '), best);
        if (from === null) return;
        from = from.trim();
        if (!o.themes[from]) { alert('The file has no theme ' + from + '.'); return; }
        var only = !confirm('Also bring the MAIN SCORE CARD settings from the file?\n\nOK = yes, score card and graphics\nCancel = no, graphics only (your score card stays)');
        snap();
        var card = o.card || {};
        if (card.stars) localStorage.setItem('crickbd_stars', card.stars);
        if (card.shapes) localStorage.setItem('crickbd_shapes', card.shapes);
        delete o.card;
        st.themes[th] = only ? graphicsOnly(st.themes[th], o.themes[from]) : JSON.parse(JSON.stringify(o.themes[from]));
        put();
        var saved = (CB.load().themes[th] || {}).el || {};
        alert('Imported. Theme ' + th + ': ' + Object.keys(saved).filter(function (k) { return k.indexOf('pc_') === 0; }).length +
          ' player card settings.' + (CB.MAP.pc_box ? '' : ' Player card file (stars-defs.js) is NOT loaded.') + ' [v19]');
        location.reload();
        return; fixSel(); pv(); render();
      } catch (err) { alert('This is not a valid CrickBD studio file.'); }
    };
    r.readAsText(f);
  });

  /* ---------- header: preview screen + go live ---------- */
  $('pvSel').innerHTML = SCREENS.map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('');
  $('pvSel').addEventListener('change', function () { show = this.value; pv(); });
  $('bLive').addEventListener('click', function () {
    var ov = rd('crickbd_overlay', {}) || {};
    ov.theme = th; ov.t = Date.now();
    try { localStorage.setItem('crickbd_overlay', JSON.stringify(ov)); } catch (e) {}
    var b = this, t0 = b.textContent;
    b.textContent = 'Theme ' + th + ' is live ✓';
    setTimeout(function () { b.textContent = t0; }, 1600);
  });

  pv();
  render();
})();
