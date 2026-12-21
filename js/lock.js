/* CrickBD passcode lock. Loaded on every page except overlay.html */
(function () {
  'use strict';
  if (window.__cbLock) return;
  window.__cbLock = 1;
  if (/overlay(\.html)?$/.test(location.pathname)) return;   // the overlay link stays open for PRISM / OBS

  var SALT = 'af1df3a3ff5e6d1e21ed1bc826dd2b22', HASH = 'a1dde5ad1fb44fa1c1ec3ddf66da5f586517cdbc828a5801da040640cafd0149', ITER = 150000, DAYS = 30;
  var KA = 'cbk_auth', KF = 'cbk_fails';
  var d = document, root = d.documentElement, ls = window.localStorage, ss = window.sessionStorage;

  /* ---------- helpers ---------- */
  function hex(buf) { var a = new Uint8Array(buf), s = ''; for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2); return s; }
  function unhex(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  var hasCrypto = !!(window.crypto && crypto.subtle && window.TextEncoder);
  function derive(pw) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unhex(SALT), iterations: ITER, hash: 'SHA-256' }, k, 256); })
      .then(hex);
  }
  function sign(exp) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(HASH + '|' + exp)).then(hex); }
  function readTok() {
    var t = null;
    try { t = JSON.parse(ls.getItem(KA)); } catch (e) {}
    if (!t) { try { t = JSON.parse(ss.getItem(KA)); } catch (e) {} }
    return t && t.exp > Date.now() ? t : null;
  }
  function tokenOk() {
    var t = readTok();
    if (!t || !hasCrypto) return Promise.resolve(false);
    return sign(t.exp).then(function (s) { return s === t.sig; });
  }
  function fails() { try { return JSON.parse(ls.getItem(KF)) || { n: 0, until: 0, lvl: 0 }; } catch (e) { return { n: 0, until: 0, lvl: 0 }; } }
  function saveFails(f) { try { ls.setItem(KF, JSON.stringify(f)); } catch (e) {} }

  /* ---------- styles ---------- */
  var st = d.createElement('style');
  st.textContent =
    'html.cblocked{overflow:hidden!important}' +
    'html.cblocked body>*:not(#cbLock){visibility:hidden!important}' +
    '#cbLock{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;visibility:visible!important;font-family:Rubik,system-ui,sans-serif;color:#eef2ff;' +
    'background:radial-gradient(900px 500px at 85% -10%,rgba(43,26,122,.7),transparent 60%),radial-gradient(700px 500px at -10% 30%,rgba(11,107,90,.5),transparent 60%),#060d26}' +
    '#cbLock *{box-sizing:border-box}' +
    '#cbLock .c{width:100%;max-width:380px;text-align:center;padding:26px 22px;border-radius:28px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 60px rgba(0,0,0,.5)}' +
    '#cbLock .lg{display:inline-flex;flex-direction:column;padding:10px 24px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);line-height:1}' +
    '#cbLock .lg b{font-size:23px;font-weight:600;letter-spacing:.2em}#cbLock .lg b i{font-style:normal;color:#19e68c}' +
    '#cbLock .lg small{margin-top:5px;font-size:9px;letter-spacing:.3em;color:#9aa8d8}' +
    '#cbLock .ic{font-size:44px;margin-top:20px}#cbLock h2{margin:6px 0 4px;font-size:24px}' +
    '#cbLock p{margin:0 0 16px;color:#9aa8d8;font-size:14px}' +
    '#cbLock .f{display:flex;gap:8px}' +
    '#cbLock input[type=password],#cbLock input[type=text]{flex:1;min-width:0;height:52px;padding:0 14px;border-radius:14px;border:1.5px solid rgba(255,255,255,.25);background:rgba(0,0,0,.3);color:#fff;font:600 18px Rubik,system-ui,sans-serif;letter-spacing:1px;outline:none}' +
    '#cbLock input:focus{border-color:#19e68c}' +
    '#cbLock .e{flex:none;width:52px;height:52px;border-radius:14px;border:1.5px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:20px}' +
    '#cbLock .r{display:flex;align-items:center;gap:10px;margin:14px 2px 0;font-size:14px;color:#cdd6ff;text-align:left}' +
    '#cbLock .r input{width:20px;height:20px;flex:none}' +
    '#cbLock .b{width:100%;height:54px;margin-top:16px;border:0;border-radius:16px;background:linear-gradient(135deg,#19e68c,#0bb36c);color:#04130c;font:700 18px Rubik,system-ui,sans-serif}' +
    '#cbLock .b:disabled{opacity:.55}' +
    '#cbLock .m{min-height:22px;margin-top:12px;color:#ff7a90;font-size:14px;font-weight:500}' +
    '#cbLock .sh{animation:cbsh .4s}@keyframes cbsh{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}';
  (d.head || root).appendChild(st);

  /* ---------- the lock screen ---------- */
  var timer = null, queued = false;
  function lock() {
    root.classList.add('cblocked');
    if (!d.body) {
      if (!queued) { queued = true; d.addEventListener('DOMContentLoaded', lock); }
      return;
    }
    if (d.getElementById('cbLock')) return;
    var w = d.createElement('div');
    w.id = 'cbLock';
    w.innerHTML =
      '<div class="c"><div class="lg"><b>CRICK<i>BD</i></b><small>MADE BY RAKIB ALI</small></div>' +
      '<div class="ic">🔒</div><h2>Locked</h2><p>Enter the passcode to open the app.</p>' +
      '<div class="f"><input id="cbPw" type="password" autocomplete="current-password" placeholder="Passcode" enterkeyhint="go" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="e" id="cbEye" type="button" aria-label="Show passcode">👁</button></div>' +
      '<label class="r"><input type="checkbox" id="cbRem" checked> Remember this phone for ' + DAYS + ' days</label>' +
      '<button class="b" id="cbGo" type="button">Unlock</button><div class="m" id="cbMsg"></div></div>';
    d.body.appendChild(w);

    var $ = function (id) { return d.getElementById(id); };
    var pw = $('cbPw'), msg = $('cbMsg'), go = $('cbGo');
    function say(t) { msg.textContent = t || ''; }
    function wait() {
      var f = fails(), left = f.until - Date.now();
      if (left <= 0) { clearInterval(timer); timer = null; go.disabled = false; say(''); return false; }
      go.disabled = true;
      say('Too many wrong tries. Try again in ' + Math.ceil(left / 1000) + ' s');
      return true;
    }
    function startWait() { if (wait() && !timer) timer = setInterval(wait, 1000); }
    startWait();

    if (!hasCrypto) { go.disabled = true; say('Open this site with https:// to use the passcode.'); }

    $('cbEye').addEventListener('click', function () { pw.type = pw.type === 'password' ? 'text' : 'password'; });

    function unlock() {
      root.classList.remove('cblocked');
      var el = $('cbLock');
      if (pw) pw.blur();
      if (el) el.remove();
      try { window.dispatchEvent(new Event('cbunlocked')); } catch (e) {}
    }
    function submit() {
      if (go.disabled) return;
      var v = pw.value;
      if (!v) { say('Enter the passcode.'); return; }
      go.disabled = true; go.textContent = 'Checking…'; say('');
      derive(v).then(function (h) {
        go.textContent = 'Unlock';
        if (h === HASH) {
          try { ls.removeItem(KF); } catch (e) {}
          var rem = $('cbRem').checked;
          var exp = Date.now() + (rem ? DAYS * 86400000 : 86400000);
          return sign(exp).then(function (s) {
            var tok = JSON.stringify({ exp: exp, sig: s });
            try { (rem ? ls : ss).setItem(KA, tok); } catch (e) {}
            unlock();
          });
        }
        var f = fails();
        f.n++;
        if (f.n >= 5) { f.n = 0; f.lvl = (f.lvl || 0) + 1; f.until = Date.now() + [30, 120, 600, 1800][Math.min(f.lvl - 1, 3)] * 1000; }
        saveFails(f);
        go.disabled = false;
        pw.value = '';
        var c = w.firstChild;
        c.classList.remove('sh'); void c.offsetWidth; c.classList.add('sh');
        say('Wrong passcode.');
        startWait();
      }).catch(function () { go.disabled = false; go.textContent = 'Unlock'; say('Something went wrong. Reload and try again.'); });
    }
    go.addEventListener('click', submit);
    pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    setTimeout(function () { try { pw.focus(); } catch (e) {} }, 150);
  }

  window.CBLock = {
    lock: function () {
      try { ls.removeItem(KA); ss.removeItem(KA); } catch (e) {}
      location.reload();
    }
  };

  /* ---------- start ---------- */
  if (!readTok() || !hasCrypto) lock();
  else tokenOk().then(function (ok) { if (!ok) lock(); });
})();
