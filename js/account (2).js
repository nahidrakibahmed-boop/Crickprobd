/* Gmail + password login. One backup per account: users/<uid> */
(function () {
  'use strict';
  if (!window.firebase || !window.CRICKBD_FIREBASE) return;
  const app = firebase.initializeApp(window.CRICKBD_FIREBASE, 'account'); // separate from live sync login
  const auth = app.auth(), db = app.database();
  const ls = localStorage;
  const keys = () => Object.keys(ls).filter((k) => k.indexOf('crickbd_') === 0 && k !== 'crickbd_room');
  const dump = () => JSON.stringify(keys().reduce((o, k) => { o[k] = ls.getItem(k); return o; }, {}));
  const ref = () => db.ref('users/' + auth.currentUser.uid);

  const box = document.createElement('section');
  box.className = 'card';
  box.style.cssText = 'margin:16px;padding:16px;color:#fff;display:grid;gap:10px';
  const css = 'padding:13px;border-radius:12px;border:1px solid #ffffff33;font-size:15px';
  const el = (tag, text, extra) => { const e = document.createElement(tag); e.textContent = text || ''; e.style.cssText = extra || ''; box.appendChild(e); return e; };
  const button = (text, fn) => {
    const b = el('button', text, css + ';background:#1d5fe0;color:#fff;font-weight:600');
    b.type = 'button';
    b.onclick = async () => {
      if (!navigator.onLine) return alert('Internet lagbe.');
      b.disabled = true;
      try { await fn(); } catch (e) { alert(e.message); }
      b.disabled = false;
    };
  };

  async function upload(force) {
    const cloud = (await ref().child('t').get()).val() || 0;
    if (cloud > Number(ls.getItem('cb_t') || 0)) {
      if (!force || !confirm('Account e onno phone er notun data ache. Ei phone er data diye replace korben?')) return false;
    }
    const t = Date.now();
    await ref().set({ t: t, data: dump() });
    ls.setItem('cb_t', t);
    return true;
  }
  function apply(v) {
    const data = JSON.parse(v.data);
    keys().forEach((k) => ls.removeItem(k));
    Object.keys(data).forEach((k) => ls.setItem(k, data[k]));
    ls.setItem('cb_t', v.t);
  }
  async function signIn(make, email, pass) {
    const cred = await (make ? auth.createUserWithEmailAndPassword(email, pass) : auth.signInWithEmailAndPassword(email, pass));
    const v = (await ref().get()).val();
    if (v) {
      if (!confirm('Account er data ei phone e ashbe. Phone er ekhonkar data muche jabe. Chalabo?')) { await auth.signOut(); return; }
      apply(v);
    } else {
      ls.removeItem('cb_t');
      await upload(true);
    }
    ls.setItem('cb_uid', cred.user.uid);
    location.reload();
  }

  function draw(user) {
    top.textContent = user ? 'লগআউট' : 'লগইন';
    top.style.background = user ? '#e5534b' : '#16a96b';
    box.textContent = '';
    el('b', 'Account');
    if (!user) {
      const email = el('input', '', css); email.type = 'email'; email.placeholder = 'Gmail address';
      const pass = el('input', '', css); pass.type = 'password'; pass.placeholder = 'App er password (min 6), Gmail er ta noy';
      button('Login', () => signIn(false, email.value.trim(), pass.value));
      button('Notun account', () => signIn(true, email.value.trim(), pass.value));
      button('Password bhule gechi', async () => { await auth.sendPasswordResetEmail(email.value.trim()); alert('Email pathano hoyeche.'); });
      return;
    }
    el('div', user.email);
    button('Ekhon save korun', async () => { if (await upload(true)) alert('Save holo.'); });
    button('Account theke data anun', async () => {
      const v = (await ref().get()).val();
      if (v && confirm('Phone er data replace hobe?')) { apply(v); location.reload(); }
    });
    button('Bondho korun', async () => show(false));
  }

  const auto = () => { const u = auth.currentUser; if (u && ls.getItem('cb_uid') === u.uid && navigator.onLine) upload(false).catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) auto(); });
  // header button + popup
  const top = document.createElement('button');
  top.type = 'button'; top.id = 'accBtn';
  top.style.cssText = 'margin:0 8px 0 auto;height:40px;padding:0 12px;border:0;border-radius:12px;color:#fff;font:700 13px sans-serif;cursor:pointer;flex:none;white-space:nowrap';
  const fit = document.createElement('style');   // make room so the + button stays on screen
  fit.textContent = '.utop,header{max-width:100%;box-sizing:border-box}.ulogo{min-width:0;flex:0 1 auto;overflow:hidden;padding-left:16px!important;padding-right:16px!important}.ulogo b{letter-spacing:3px!important;font-size:19px!important}.ulogo small{letter-spacing:1.5px!important;font-size:8px!important;white-space:nowrap}.uplus{flex:none;width:52px!important}';
  document.head.appendChild(fit);
  const plus = document.getElementById('uPlus');
  if (plus) plus.parentNode.insertBefore(top, plus);
  else { top.style.cssText += ';position:fixed;top:12px;right:12px;z-index:40'; document.body.appendChild(top); }
  const back = document.createElement('div');
  back.style.cssText = 'position:fixed;inset:0;z-index:100;background:#000b;display:none;align-items:center;justify-content:center;padding:16px';
  box.style.cssText = 'width:100%;max-width:380px;background:#131a44;border-radius:20px;padding:20px;color:#fff;display:grid;gap:10px';
  back.appendChild(box); document.body.appendChild(back);
  const show = (on) => { back.style.display = on ? 'flex' : 'none'; };
  back.addEventListener('click', (e) => { if (e.target === back) show(false); });

  async function logout() {
    if (!navigator.onLine) return alert('Internet lagbe.');
    if (!confirm('Data account e save kore ei phone theke muche logout hobe.')) return;
    try {
      if (!(await upload(true))) return;
      await auth.signOut();
      keys().forEach((k) => ls.removeItem(k));
      ls.removeItem('cb_uid'); ls.removeItem('cb_t');
      location.reload();
    } catch (e) { alert(e.message); }
  }
  top.onclick = () => (auth.currentUser ? logout() : show(true));
  auth.onAuthStateChanged((u) => { draw(u); auto(); });
})();
