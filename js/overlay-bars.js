/* Score bars for all 6 themes. One skeleton, updated in place (no flicker). Loaded after overlay.js */
(function () {
  var root = document.createElement('div');
  root.id = 'cb';
  root.className = 'off';
  stage.appendChild(root);

  var built = false, shown = false, cache = {}, slotKey = '', slots = [null, null];

  function S(k, c) { return '<i class="cbs' + (c ? ' ' + c : '') + '" data-e="' + k + '"></i>'; }
  function T(k, c) { return '<span class="cbt' + (c ? ' ' + c : '') + '" data-e="' + k + '"></span>'; }
  function skeleton() {
    return '<div class="cbin" data-e="main">' +
      '<div class="btop">' +
        '<div class="g g-tour">' + S('tour') + T('tourT') + '</div>' +
        '<div class="g g-inn">' + S('inn') + T('innT') + '</div>' +
        '<div class="g g-info">' + S('info') + T('infoT') + '</div>' +
      '</div>' +
      '<div class="bmain">' +
        '<div class="g g-bat">' + S('bat') + S('batX', 'cbx') + T('batL', 'lab') + T('batT') + '</div>' +
        '<div class="g g-run">' + S('run') + T('runT') + T('pp', 'ppb') + T('runS') + T('runO') + '</div>' +
        '<div class="g g-ovr">' + S('ovr') + T('ovrL', 'lab') + T('ovrT') + '</div>' +
        '<div class="g g-crr">' + S('crr') + T('crrL', 'lab') + T('crrT') + '</div>' +
        '<div class="bbat">' +
          '<div class="g g-b1">' + S('b1') + T('b1n', 'nm') + T('b1r') + T('b1b') + '</div>' +
          '<div class="g g-b2">' + S('b2') + T('b2n', 'nm') + T('b2r') + T('b2b') + '</div>' +
        '</div>' +
        '<div class="g g-bw">' + S('bw') + '<div class="rw">' + T('bwn', 'nm2') + T('bwf') + '</div><div class="cbt dots" data-e="bwb"></div></div>' +
        '<div class="g g-bwt">' + S('bwt') + S('bwtX', 'cbx') + T('bwtL', 'lab') + T('bwtT') + '</div>' +
      '</div></div>';
  }

  function set(k, v) {
    if (cache[k] === v) return;
    var first = cache[k] === undefined;
    cache[k] = v;
    var el = root.querySelector('[data-e="' + k + '"]');
    if (!el) return;
    el.innerHTML = v;
    if (!first) { el.classList.remove('chg'); void el.offsetWidth; el.classList.add('chg'); }
  }

  /* long names: shrink the letters until the whole name fits (never cut with "...") */
  function fitNames() {
    var els = root.querySelectorAll('[data-e="b1n"],[data-e="b2n"],[data-e="bwn"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.style.fontSize = '';
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        var fs = parseFloat(getComputedStyle(el).fontSize) || 28;
        var f =
