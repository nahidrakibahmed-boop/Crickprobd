/* CrickBD Studio engine: settings model + CSS generator. Used by overlay.html and studio.html */
(function () {
  var KEY = 'crickbd_studio';
  var DEFPAL = {
    1: { c1: '#33098a', c2: '#0f0426', acc: '#b8ff2e', acc2: '#ffc928' },
    2: { c1: '#0f4aa8', c2: '#031026', acc: '#f4c64f', acc2: '#4fd8ff' },
    3: { c1: '#1c1c26', c2: '#2a0a12', acc: '#ff3b4e', acc2: '#ffb400' },
    4: { c1: '#0b0b10', c2: '#1546c9', acc: '#f2c200', acc2: '#ffd84a' }
  };
  var THEMES = { 1: 'PSL 2026', 2: 'Champions Trophy', 3: 'BBL Style', 4: 'Retro Pulse' };

  /* [key, label, type (s=shape t=text b=shape+text x=other), group, origin (l c r)] */
  var BAR = [
    ['main', 'Whole score card', 'x', 'Main', 'c'],
    ['tour', 'Tournament tag · shape', 's', 'Info line', 'c'],
    ['tourT', 'Tournament tag · text', 't', 'Info line', 'l'],
    ['inn', 'Innings tag · shape', 's', 'Info line', 'c'],
    ['innT', 'Innings tag · text', 't', 'Info line', 'l'],
    ['info', 'Info line · shape', 's', 'Info line', 'c'],
    ['infoT', 'Info line · text', 't', 'Info line', 'l'],
    ['bat', 'Batting team · shape', 's', 'Batting team', 'c'],
    ['batL', 'Batting team · small label', 't', 'Batting team', 'c'],
    ['batT', 'Batting team · name', 't', 'Batting team', 'c'],
    ['run', 'Score · shape', 's', 'Run', 'c'],
    ['runT', 'Score · text', 't', 'Run', 'c'],
    ['pp', 'Powerplay "P" badge', 't', 'Run', 'c'],
    ['ovr', 'Overs · shape', 's', 'Overs', 'c'],
    ['ovrL', 'Overs · label', 't', 'Overs', 'c'],
    ['ovrT', 'Overs · text', 't', 'Overs', 'c'],
    ['crr', 'CRR / Target · shape', 's', 'CRR', 'c'],
    ['crrL', 'CRR / Target · label', 't', 'CRR', 'c'],
    ['crrT', 'CRR / Target · text', 't', 'CRR', 'c'],
    ['b1', 'Batter 1 · shape', 's', 'Batter 1', 'c'],
    ['b1n', 'Batter 1 · name', 't', 'Batter 1', 'l'],
    ['b1r', 'Batter 1 · runs', 't', 'Batter 1', 'c'],
    ['b1b', 'Batter 1 · balls', 't', 'Batter 1', 'c'],
    ['b2', 'Batter 2 · shape', 's', 'Batter 2', 'c'],
    ['b2n', 'Batter 2 · name', 't', 'Batter 2', 'l'],
    ['b2r', 'Batter 2 · runs', 't', 'Batter 2', 'c'],
    ['b2b', 'Batter 2 · balls', 't', 'Batter 2', 'c'],
    ['bw', 'Bowler · shape', 's', 'Bowler', 'c'],
    ['bwn', 'Bowler · name', 't', 'Bowler', 'l'],
    ['bwf', 'Bowler · figures', 't', 'Bowler', 'r'],
    ['bwb', 'Bowler · over balls', 'x', 'Bowler', 'l'],
    ['bwt', 'Bowling team · shape', 's', 'Bowling team', 'c'],
    ['bwtL', 'Bowling team · small label', 't', 'Bowling team', 'c'],
    ['bwtT', 'Bowling team · name', 't', 'Bowling team', 'c']
  ];
  var SHEET = [
    ['sbg', 'Biggest background shape', 's', 'Background', 'c'],
    ['sglow', 'Warm glow', 's', 'Background', 'c'],
    ['sshade', 'Diagonal light', 's', 'Background', 'c'],
    ['sstripe', 'Left stripe texture', 's', 'Background', 'c'],
    ['sbars', 'Speed bars', 'x', 'Background', 'l'],
    ['sline', 'Slanted outlines', 'x', 'Background', 'l'],
    ['sband', 'Band (pattie)', 's', 'Right side', 'c'],
    ['sy', 'Yellow shape (shape 2)', 's', 'Right side', 'c'],
    ['sring', 'Circle outline', 'x', 'Right side', 'c'],
    ['srun', 'Running team name', 'x', 'Right side', 'c'],
    ['sTitle', 'Team name', 't', 'Texts', 'l'],
    ['sTour', 'Tournament name', 't', 'Texts', 'l'],
    ['sMatch', 'Match', 't', 'Texts', 'l'],
    ['sXI', 'Playing XI / kind label', 't', 'Texts', 'l'],
    ['sFoot', 'Toss line', 't', 'Texts', 'c'],
    ['stbl', 'Table block (all names)', 'x', 'Names', 'c'],
    ['srow', 'Name row shape', 's', 'Names', 'c'],
    ['srowG', 'Highlighted row shape', 's', 'Names', 'c'],
    ['srowT', 'Player names', 't', 'Names', 'l'],
    ['srowN', 'Numbers column', 't', 'Names', 'c'],
    ['shield', 'Team shield', 'x', 'Shield', 'c'],
    ['shieldT', 'Shield · team name', 't', 'Shield', 'c'],
    ['shieldC', 'Shield · ribbon text', 't', 'Shield', 'c'],
    ['mHead', 'Summary · header bar', 's', 'Summary card', 'c'],
    ['mHeadT', 'Summary · team names', 't', 'Summary card', 'c'],
    ['mPill', 'Summary · tournament pill', 's', 'Summary card', 'c'],
    ['mPillT', 'Summary · tournament name', 't', 'Summary card', 'c'],
    ['mStage', 'Summary · stage bar', 's', 'Summary card', 'c'],
    ['mStageT', 'Summary · stage text', 't', 'Summary card', 'c'],
    ['mCol', 'Summary · score / overs header', 's', 'Summary card', 'c'],
    ['mColT', 'Summary · score / overs text', 't', 'Summary card', 'c'],
    ['mRow', 'Summary · player row', 's', 'Summary card', 'c'],
    ['mName', 'Summary · player names', 't', 'Summary card', 'l'],
    ['mNum', 'Summary · numbers', 't', 'Summary card', 'c'],
    ['mBan', 'Summary · result banner', 's', 'Summary card', 'c'],
    ['mBanT', 'Summary · result text', 't', 'Summary card', 'c'],
    ['strip', 'Info strip (need run, target, custom ...)', 'b', 'Strip & panels', 'l'],
    ['phead', 'Panel heading', 'b', 'Strip & panels', 'l'],
    ['pbody', 'Panel body', 'b', 'Strip & panels', 'l']
  ];
  var MAP = {};
  BAR.concat(SHEET).forEach(function (e) { MAP[e[0]] = e; });
  var SEL = { srowG: '#stage [data-e="srow"].gold' };
  var ORG = { l: '0% 50%', c: '50% 50%', r: '100% 50%' };
  var SHAPES = [['rect', 'Rectangle'], ['round', 'Rounded'], ['circle', 'Circle'], ['tri', 'Triangle'], ['para', 'Slanted'], ['diamond', 'Diamond'], ['hex', 'Hexagon'], ['star', 'Star'], ['line', 'Line'], ['img', 'Image']];

  var TEXL = {
    stripes: { l: 'Stripes', w: 24, h: 24, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M-6 6l12-12M0 24L24 0M18 30l12-12' stroke='#fff' stroke-opacity='.4' stroke-width='6'/></svg>" },
    dots: { l: 'Dots', w: 16, h: 16, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'><circle cx='8' cy='8' r='2.4' fill='#fff' fill-opacity='.5'/></svg>" },
    carbon: { l: 'Carbon', w: 8, h: 8, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><rect width='4' height='4' fill='#000' fill-opacity='.38'/><rect x='4' y='4' width='4' height='4' fill='#000' fill-opacity='.38'/><rect x='4' width='4' height='4' fill='#fff' fill-opacity='.12'/><rect y='4' width='4' height='4' fill='#fff' fill-opacity='.12'/></svg>" },
    grid: { l: 'Grid', w: 28, h: 28, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><path d='M0 0H28M0 0V28' stroke='#fff' stroke-opacity='.28' stroke-width='2' fill='none'/></svg>" },
    facets: { l: 'Facets (retro)', w: 360, h: 112, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='360' height='112' viewBox='0 0 360 112'><polygon points='0,0 120,0 60,70' fill='white' fill-opacity='.16'/><polygon points='120,0 240,0 180,56' fill='black' fill-opacity='.4'/><polygon points='240,0 360,0 300,80' fill='white' fill-opacity='.2'/><polygon points='0,112 90,40 180,112' fill='black' fill-opacity='.42'/><polygon points='180,112 270,30 360,112' fill='white' fill-opacity='.16'/><polygon points='300,80 360,0 360,112' fill='black' fill-opacity='.34'/></svg>" },
    shine: { l: 'Shine', grad: 'linear-gradient(110deg,transparent 35%,rgba(255,255,255,.4) 50%,transparent 65%)' }
  };

  function lum(h) { var n = parseInt(h.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  function ink(h) { return lum(h) > 0.6 ? '#10031f' : '#ffffff'; }
  function hex2(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    var x = hex2(a), y = hex2(b);
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(x[i] * (1 - t) + y[i] * t).toString(16)).slice(-2); }).join('');
  }
  var isHex = function (h) { return /^#[0-9a-f]{6}$/i.test(h || ''); };

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || typeof s !== 'object' || !s.themes || typeof s.themes !== 'object') s = { v: 1, themes: {} };
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { alert('Could not save (storage full?). Try smaller images.'); return false; } }
  function td(s, n) {
    var t = s.themes[n] || (s.themes[n] = {});
    t.pal = t.pal || {}; t.el = t.el || {}; t.ex = t.ex || []; t.tr = t.tr || {}; t.opt = t.opt || {};
    return t;
  }

  function vars(t, th) {
    var p = t.pal || {};
    var any = ['c1', 'c2', 'acc', 'acc2'].some(function (k) { return isHex(p[k]); });
    if (!any) return {};
    var d = DEFPAL[th], r = {};
    ['c1', 'c2', 'acc', 'acc2'].forEach(function (k) { r[k] = isHex(p[k]) ? p[k] : d[k]; });
    return {
      '--c1': r.c1, '--c2': r.c2, '--acc': r.acc, '--acc2': r.acc2, '--ink': ink(r.acc), '--ink2': ink(r.acc2),
      '--sA': mix(r.c1, r.c2, .4), '--sB': r.c1, '--sC': mix(r.c1, '#ffffff', .24), '--sG': r.acc2,
      '--sY': r.acc2, '--sY2': mix(r.acc2, '#000000', .2), '--sD1': mix(r.c1, '#ffffff', .16),
      '--sD2': mix(r.c1, r.c2, .5), '--sDiv': mix(r.c1, r.c2, .25)
    };
  }

  function grad(s) {
    var c2 = s.c2 || s.c1;
    return s.gt === 'r' ? 'radial-gradient(circle,' + s.c1 + ',' + c2 + ')'
      : 'linear-gradient(' + (s.dir == null ? 135 : s.dir) + 'deg,' + s.c1 + ',' + c2 + ')';
  }
  function texRule(sel, s) {
    if (s.tex === 'none') return sel + '::after{content:none!important}';
    var t = TEXL[s.tex];
    if (!t) return '';
    var img, size;
    if (t.grad) { img = t.grad; size = '100% 100%'; }
    else { img = 'url("data:image/svg+xml,' + encodeURIComponent(t.svg) + '")'; size = t.w + 'px ' + t.h + 'px'; }
    return sel + '::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;z-index:0;pointer-events:none;border-radius:inherit;' +
      'background-image:' + img + ';background-size:' + size + ';background-repeat:' + (t.grad ? 'no-repeat' : 'repeat') +
      ';background-position:' + (s.tx || 0) + 'px ' + (s.ty || 0) + 'px;opacity:' + ((s.texo == null ? 60 : s.texo) / 100) + '}';
  }

  function elCss(k, s, mp) {
    var type = mp[2], org = mp[4];
    var isS = type === 's' || type === 'b', isT = type === 't' || type === 'b';
    var sel = SEL[k] || '#stage [data-e="' + k + '"]';
    var p = [], T = [];
    if (s.dx || s.dy) T.push('translate(' + (s.dx || 0) + 'px,' + (s.dy || 0) + 'px)');
    if (s.r) T.push('rotate(' + s.r + 'deg)');
    if (type === 't') { if (s.fs && s.fs !== 100) T.push('scale(' + (s.fs / 100) + ')'); }
    else if ((s.sx && s.sx !== 100) || (s.sy && s.sy !== 100)) T.push('scale(' + ((s.sx || 100) / 100) + ',' + ((s.sy || 100) / 100) + ')');
    if (T.length) { p.push('transform:' + T.join(' ') + '!important'); p.push('transform-origin:' + ORG[org || 'c'] + '!important'); }
    if (s.op != null && s.op !== 100) p.push('opacity:' + (s.op / 100) + '!important');
    if (s.show) p.push('display:inline-block!important');
    if (s.hide) p.push('display:none!important');
    if (isS) {
      if (s.c1) p.push('background:' + grad(s) + '!important');
      if (s.rad !== undefined && s.rad !== '') p.push('border-radius:' + s.rad + 'px!important');
      if (s.flat) p.push('clip-path:none!important');
      if (s.hlc) p.push('--hlc:' + s.hlc + '!important');
    }
    if (isT) {
      if (s.tc1) {
        if (s.tc2) {
          p.push('background:linear-gradient(' + (s.tdir == null ? 90 : s.tdir) + 'deg,' + s.tc1 + ',' + s.tc2 + ')!important', '-webkit-background-clip:text!important', 'background-clip:text!important', '-webkit-text-fill-color:transparent!important', 'color:transparent!important', 'text-shadow:none!important');
        } else p.push('color:' + s.tc1 + '!important');
      }
      if (s.b === '1') p.push('font-weight:700!important'); else if (s.b === '0') p.push('font-weight:400!important');
      if (s.i === '1') p.push('font-style:italic!important'); else if (s.i === '0') p.push('font-style:normal!important');
      if (s.caps === '1') p.push('text-transform:uppercase!important'); else if (s.caps === '0') p.push('text-transform:none!important');
    }
    if (type === 'x') {
      if (s.tc1 && (k === 'sline' || k === 'sbars' || k === 'sring')) p.push('--xc:' + s.tc1 + '!important');
      if (k === 'shield') {
        if (s.c1) { p.push('--sD1:' + s.c1 + '!important', '--sD2:' + (s.c2 || s.c1) + '!important'); }
        if (s.tc1) { p.push('--sGa:' + s.tc1 + '!important', '--sGb:' + (s.tc2 || s.tc1) + '!important'); }
      }
      if (k === 'srun') {
        if (s.tc1) p.push('--rcol:' + s.tc1 + '!important');
        if (s.rsw) p.push('--rsw:' + s.rsw + 'px!important');
      }
    }
    if (s.olw > 0) {
      var oc = s.ol || '#ffffff';
      if (type === 't') p.push('-webkit-text-stroke:' + (s.olw * 2) + 'px ' + oc + '!important', 'paint-order:stroke fill!important');
      else if (isS) p.push('box-shadow:inset 0 0 0 ' + s.olw + 'px ' + oc + '!important');
    }
    var out = p.length ? sel + '{' + p.join(';') + '}' : '';
    if (type === 's' && s.tex) out += '\n' + texRule(sel, s);
    return out;
  }

  function exCss(e) {
    var sel = '#stage [data-e="ex_' + e.id + '"]';
    var p = ['left:' + (e.x || 0) + 'px', 'top:' + (e.y || 0) + 'px', 'width:' + (e.w || 200) + 'px', 'height:' + (e.h || 120) + 'px'];
    if (e.r) p.push('transform:rotate(' + e.r + 'deg)');
    if (e.t !== 'img' && e.c1) p.push('background:' + grad(e));
    if (e.rad !== undefined && e.rad !== '') p.push('border-radius:' + e.rad + 'px');
    if (e.op != null && e.op !== 100) p.push('opacity:' + (e.op / 100));
    if (e.olw > 0) p.push('box-shadow:inset 0 0 0 ' + e.olw + 'px ' + (e.ol || '#ffffff'));
    var out = sel + '{' + p.join(';') + '}';
    if (e.tex) out += '\n' + texRule(sel, e);
    return out;
  }

  function css(t, selKey) {
    var out = [], tr = t.tr || {}, dur = tr.dur == null ? 300 : tr.dur;
    out.push('#stage [data-e]{transition:' + (dur > 0 ? ['color', 'background-color', 'opacity', 'transform', 'border-color'].map(function (q) { return q + ' ' + dur + 'ms ease'; }).join(',') : 'none') + '}');
    Object.keys(t.el || {}).forEach(function (k) { var mp = MAP[k]; if (mp) out.push(elCss(k, t.el[k], mp)); });
    (t.ex || []).forEach(function (e) { out.push(exCss(e)); });
    if (selKey) out.push((SEL[selKey] || '#stage [data-e="' + selKey + '"]') + '{outline:3px dashed #19e68c!important;outline-offset:2px}');
    return out.join('\n');
  }

  function apply(stage, t, th, selKey) {
    var s = document.getElementById('cbsCss');
    if (!s) { s = document.createElement('style'); s.id = 'cbsCss'; document.head.appendChild(s); }
    var txt = css(t, selKey);
    if (s.textContent !== txt) s.textContent = txt;
    var v = vars(t, th), j = JSON.stringify(v);
    if (stage._cbj !== j) {
      (stage._cbk || []).forEach(function (k) { stage.style.removeProperty(k); });
      Object.keys(v).forEach(function (k) { stage.style.setProperty(k, v[k]); });
      stage._cbk = Object.keys(v); stage._cbj = j;
    }
    stage.dataset.chg = (t.tr && t.tr.chg) || 'fade';
  }

  function demo() {
    var p1 = ['Rakib', 'Tamim', 'Sakib', 'Musfiq', 'Tawhid', 'Hridoy', 'Taskin', 'Soriful', 'Nayeem', 'Tanjied', 'Tanber'];
    var p2 = ['Iqbal', 'Nafis', 'Sumon', 'Pailot', 'Efteyar', 'Khan', 'Hasan', 'Abul', 'Malek', 'Nikhil', 'Roy'];
    return {
      id: 'demo', no: 1, type: 'Group A', overs: 20, players: 11, toss: { winner: 1, choice: 'bat' }, battingFirst: 1,
      team1: { name: 'Tetli Warriors', short: 'TET', players: p1 }, team2: { name: 'Boldi Warriors', short: 'BOL', players: p2 },
      score: { 1: { runs: 0, wickets: 0, balls: 0 }, 2: { runs: 0, wickets: 0, balls: 0 } },
      live: {
        inn: 1, bat: 1, bowl: 2, runs: 86, wkts: 3, balls: 62, extras: 4, target: null,
        striker: { name: 'Sakib', r: 34, b: 21, f: 3, s: 2 }, non: { name: 'Rakib', r: 18, b: 15, f: 1, s: 1 },
        bowler: 'Suhag', bowlers: { Suhag: { name: 'Suhag', b: 10, r: 19, w: 1 } }, over: ['1', '4', '0', '6', 'W', '2'],
        out: [{ inn: 1, name: 'Tamim', r: 12, b: 9, f: 1, s: 0, how: 'bowled' }], history: [], done: false, ovr: {}, lastP: null
      }
    };
  }

  window.CBS = { KEY: KEY, DEFPAL: DEFPAL, THEMES: THEMES, BAR: BAR, SHEET: SHEET, MAP: MAP, TEXL: TEXL, SHAPES: SHAPES, load: load, save: save, td: td, css: css, apply: apply, vars: vars, demo: demo };
})();
