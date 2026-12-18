(function () {
  'use strict';
  var CB = window.CBS;
  var $ = function (id) { return document.getElementById(id); };
  var rd = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var st = CB.load();
  var q = Number(new URLSearchParams(location.search).get('theme'));
  var th = [1, 2, 3, 4].indexOf(q) > -1 ? q : (Number((rd('crickbd_overlay', {}) || {}).theme) || 1);
  if ([1, 2, 3, 4].indexOf(th) < 0) th = 1;
  var mode = 'bar', grp = 'Main', sel = 'main';
  var step = 5, szs = 5, rts = 5;
  var undo = [], redo = [], drag = false, imgCb = null, imgMax = 640;

  var DEF = { dx: 0, dy: 0, sx: 100, sy: 100, fs: 100, r: 0, op: 100, texo: 40, tx: 0, ty: 0, dir: 135, tdir: 90, gt: 'l' };
  var RG = {
    pos: ['dx', 'dy'], size: ['sx', 'sy', 'fs'], rot: ['r'], bg: ['c1', 'c2', 'dir', 'gt', 'hlc'],
    tc: ['tc1', 'tc2', 'tdir'], ts: ['b', 'i', 'caps'], tex: ['tex', 'texo', 'tx', 'ty'], oth: ['op', 'rad', 'flat', 'hide'],
    crop: ['ix', 'iy', 'iz'], run: ['rtxt', 'rdir', 'rsp', 'rsw']
  };
  var EXD = { rect: [300, 160], round: [300, 160], circle: [200, 200], tri: [220, 200], para: [320, 120], diamond: [220, 220], hex: [240, 210], star: [220, 210], line: [420, 10], img: [300, 300] };
  var SCREENS = [['none', 'Score card only'], ['team1', 'Team 1 graphics card'], ['team2', 'Team 2 graphics card'], ['squad', 'Squad (both teams)'], ['batt', 'Batting summary'], ['bowl', 'Bowling summary'], ['match', 'Match summary'], ['topRun', 'Top run'], ['topWicket', 'Top wicket']];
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
  function put() { CB.save(st); }
  function snap() { undo.push(JSON.stringify(st)); if (undo.length > 80) undo.shift(); redo = []; }
  function info(k) {
    if (isEx(k)) { var e = exObj(k); return e ? ['ex', 'My shape · ' + e.t, 's', 'My shapes', 'c'] : null; }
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
    var base = val(k, p);
    var keep = isEx(k) && (p === 'x' || p === 'y' || p === 'w' || p === 'h');
    var v = Number(base) + d;
    if (p === 'sx' || p === 'sy' || p === 'fs') v = Math.max(5, v);
    if (p === 'w' || p === 'h') v = Math.max(4, v);
    if (p === 'iz') v = Math.max(100, v);
    setP(k, p, v, keep);
  }
  function unitFor(p) {
    if (p === 'sx' || p === 'sy' || p === 'fs' || p === 'iz') return szs;
    if (p === 'r') return rts;
    return step;
  }
  function resetGroup(k, g) {
    var o = OE(k);
    if (!o) return;
    if (isEx(k) && (g === 'pos' || g === 'size')) {
      var d = EXD[o.t] || [200, 120];
      if (g === 'pos') { o.x = 420; o.y = 260; } else { o.w = d[0]; o.h = d[1]; }
      return;
    }
    (RG[g] || []).forEach(function (p) { delete o[p]; });
    if (!isEx(k) && !Object.keys(o).length) delete TD().el[k];
  }

  /* ---------- UI pieces ---------- */
  function chipRow(act, list, cur) {
    return '<div class="chs">' + list.map(function (v) { return '<button type="button" class="chip' + (String(v) === String(cur) ? ' on' : '') + '" data-a="' + act + '" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div>';
  }
  function blk(title, body, rst) {
    return '<div class="blk"><div class="bh"><b>' + title + '</b>' + (rst ? '<button type="button" class="ic" data-a="rst" data-p="' + rst + '">↺ Reset</button>' : '') + '</div>' + body + '</div>';
  }
  function stepper(label, k, p, unit) {
    return '<div class="stp"><span>' + label + '</span><button
