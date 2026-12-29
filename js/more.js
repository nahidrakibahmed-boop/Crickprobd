/* Matches page: search, filter, caps, fixtures, scorecard, duplicate, Excel (CSV) */
(function () {
  'use strict';
  const rd = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const ov = (b) => Math.floor(b / 6) + '.' + (b % 6);
  const list = document.getElementById('list');
  const el = (tag, css, text) => { const e = document.createElement(tag); e.style.cssText = css || ''; if (text) e.textContent = text; return e; };
  const field = 'width:100%;box-sizing:border-box;padding:12px;margin-bottom:8px;border-radius:12px;font-size:15px';

  function innings(m) {
    const L = m.live, a = (m.archive || []).slice();
    if (L && !L.done) a.push({ bat: L.bat, bats: L.out.filter((x) => x.inn === L.inn).concat([L.striker, L.non].filter(Boolean)), bowls: Object.values(L.bowlers || {}) });
    return a;
  }
  const tn = (m, n) => (n === 1 ? m.team1 : m.team2).name;

  function rows(m) {
    const out = [[m.team1.name + ' vs ' + m.team2.name], [m.result || 'Not finished']];
    innings(m).forEach((i) => {
      const L = m.live, s = L && !L.done && i.bat === L.bat ? { runs: L.runs, wickets: L.wkts, balls: L.balls } : m.score[i.bat];
      out.push([], [tn(m, i.bat), s ? s.runs + '-' + s.wickets : '', s ? ov(s.balls) + ' ov' : ''], ['Batter', 'R', 'B', '4s', '6s', 'Out']);
      i.bats.forEach((p) => {
        const o = (i.outs || []).find((x) => x.name === p.name);
        out.push([p.name, p.r, p.b, p.f || 0, p.s || 0, o ? o.how : 'not out']);
      });
      out.push(['Bowler', 'Overs', 'Runs', 'Wkts']);
      i.bowls.forEach((p) => out.push([p.name, ov(p.b), p.r, p.w]));
    });
    return out;
  }

  function popup(title, lines) {
    const w = el('div', 'position:fixed;inset:0;z-index:999;overflow:auto;background:#060d26;color:#fff;padding:16px');
    const x = el('button', 'padding:10px 18px;border-radius:12px', '✕ Close');
    x.onclick = () => w.remove();
    w.append(x, el('h3', '', title), el('pre', 'white-space:pre-wrap;font:14px/1.7 monospace', lines.join('\n')));
    document.body.appendChild(w);
  }

  function csv(m) {
    const cell = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows(m).map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'scorecard-' + m.id + '.csv';
    a.click();
  }

  function duplicate(m) {
    if (!confirm('Make a new match with the same teams?')) return;
    const n = JSON.parse(JSON.stringify(m));
    ['live', 'archive', 'ovHist', 'result', 'winner'].forEach((k) => delete n[k]);
    n.id = 'm_' + Date.now(); n.no = m.no + ' (copy)'; n.score = { 1: null, 2: null };
    localStorage.setItem('crickbd_matches', JSON.stringify(rd('crickbd_matches').concat(n)));
    location.reload();
  }

  function caps() {
    const run = {}, wk = {};
    rd('crickbd_matches').forEach((m) => innings(m).forEach((i) => {
      i.bats.forEach((p) => { run[p.name] = (run[p.name] || 0) + p.r; });
      i.bowls.forEach((p) => { wk[p.name] = (wk[p.name] || 0) + p.w; });
    }));
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 10).map((e, i) => (i + 1) + '. ' + e[0] + '  ' + e[1]);
    popup('All matches', ['🟠 Orange Cap (runs)', ...top(run), '', '🟣 Purple Cap (wickets)', ...top(wk)]);
  }

  function fixtures() {
    const typed = prompt('Team names, separated by commas', rd('crickbd_teams').map((t) => t.name).join(', '));
    if (!typed) return;
    const t = typed.split(',').map((s) => s.trim()).filter(Boolean);
    if (t.length < 2) return alert('Need at least 2 teams.');
    if (t.length % 2) t.push(null);
    const out = [];
    for (let r = 1; r < t.length; r++) {
      out.push('Round ' + r);
      for (let i = 0; i < t.length / 2; i++) { const a = t[i], b = t[t.length - 1 - i]; if (a && b) out.push('  ' + a + ' vs ' + b); }
      t.splice(1, 0, t.pop());
    }
    popup('Fixtures', out);
  }

  /* ---------- PDF ---------- */
  function pdf(m) {
    if (window.App && !App.savePdf) return alert('Install the new APK to make PDF files.');
    const all = rows(m), pages = [];
    for (let i = 0; i < all.length; i += 40) {
      const cv = el('canvas'); cv.width = 1240; cv.height = 1754;
      const g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, 1240, 1754);
      g.fillStyle = '#0b1536'; g.fillRect(0, 0, 1240, 24);
      all.slice(i, i + 40).forEach((r, k) => {
        const head = r.length < 4 || r[0] === 'Batter' || r[0] === 'Bowler';
        g.font = (head ? '700 ' : '400 ') + '28px sans-serif';
        r.forEach((v, c) => g.fillText(String(v), c ? 560 + (c - 1) * 125 : 70, 90 + k * 41, c ? 120 : 470));
      });
      pages.push(atob(cv.toDataURL('image/jpeg', 0.9).split(',')[1]));
    }
    const obj = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count ' + pages.length + '/Kids[' + pages.map((p, i) => (3 + i * 3) + ' 0 R').join(' ') + ']>>'];
    const stream = (dict, data) => '<<' + dict + '/Length ' + data.length + '>>stream\n' + data + '\nendstream';
    pages.forEach((jpg, i) => {
      const n = 3 + i * 3;
      obj.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents ' + (n + 1) + ' 0 R/Resources<</XObject<</I ' + (n + 2) + ' 0 R>>>>>>',
        stream('', 'q 595 0 0 842 0 0 cm /I Do Q'),
        stream('/Type/XObject/Subtype/Image/Width 1240/Height 1754/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode', jpg));
    });
    let out = '%PDF-1.4\n'; const at = [];
    obj.forEach((o, i) => { at.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    const x = out.length;
    out += 'xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n' + at.map((a) => String(a).padStart(10, '0') + ' 00000 n \n').join('') +
      'trailer\n<</Size ' + (obj.length + 1) + '/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF';
    if (window.App) return App.savePdf(btoa(out));
    const a = el('a');
    a.href = URL.createObjectURL(new Blob([Uint8Array.from(out, (c) => c.charCodeAt(0))], { type: 'application/pdf' }));
    a.download = 'scorecard-' + m.id + '.pdf'; a.click();
  }

  /* ---------- cloud backup, locked with your own password ---------- */
  const b64 = (u) => { let t = ''; u.forEach((c) => { t += String.fromCharCode(c); }); return btoa(t); };
  const un64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const load = (src) => new Promise((ok, no) => { const s = el('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  async function db() {
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
    if (!window.firebase) for (const n of ['app', 'auth', 'database']) await load(base + n + '-compat.js');
    if (!window.CRICKBD_FIREBASE) await load('js/firebase-config.js');
    if (!firebase.apps.length) firebase.initializeApp(window.CRICKBD_FIREBASE);
    await firebase.auth().signInAnonymously();
    return firebase.database();
  }
  async function key(pw, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cloud(restore) {
    const mine = localStorage.getItem('crickbd_room') || '';
    const code = (prompt(restore ? 'Backup code from the old phone' : 'Your backup code (write it down)', mine) || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pw = code && prompt('Backup password (at least 6 characters). If you forget it, the backup cannot be opened.');
    if (!pw || pw.length < 6) return;
    try {
      const ref = (await db()).ref('rooms/' + code + '/crickbd_backup');
      if (!restore) {
        const data = {};
        Object.keys(localStorage).filter((k) => k.startsWith('crickbd_') && k !== 'crickbd_room').forEach((k) => { data[k] = localStorage.getItem(k); });
        const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
        const enc = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pw, salt), new TextEncoder().encode(JSON.stringify(data)));
        await ref.set({ salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(enc)) });
        return alert('Saved to cloud. Code: ' + code);
      }
      const v = (await ref.once('value')).val();
      if (!v) return alert('No backup found for this code.');
      const dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(v.iv) }, await key(pw, un64(v.salt)), un64(v.data));
      if (!confirm('Replace the data on this phone with the backup?')) return;
      Object.entries(JSON.parse(new TextDecoder().decode(dec))).forEach(([k, val]) => localStorage.setItem(k, val));
      location.reload();
    } catch (e) { alert('Failed. Check internet, code and password.'); }
  }

  const bar = el('div');
  const q = el('input', field); q.placeholder = 'Search team or match';
  const f = el('select', field);
  ['All', 'Running', 'Finished', 'Not started'].forEach((s) => f.add(new Option(s)));
  const b1 = el('button', field, 'Orange / Purple Cap'), b2 = el('button', field, 'Fixture Generator');
  b1.onclick = caps; b2.onclick = fixtures;
  const b3 = el('button', field, '☁ Cloud Backup'), b4 = el('button', field, '☁ Cloud Restore');
  b3.onclick = () => cloud(false); b4.onclick = () => cloud(true);
  bar.append(q, f, b1, b2, b3, b4);
  list.before(bar);

  function refresh() {
    const all = rd('crickbd_matches');
    Array.from(list.children).forEach((c) => {
      const open = c.querySelector('[data-open]');
      const m = open && all.find((x) => String(x.id) === open.dataset.open);
      if (!m) return;
      const state = !m.live ? 'Not started' : m.live.done ? 'Finished' : 'Running';
      c.style.display = c.querySelector('h3').textContent.concat(' ', c.querySelector('.muted').textContent).toLowerCase().includes(q.value.toLowerCase()) && (f.value === 'All' || f.value === state) ? '' : 'none';
      if (c.querySelector('.mx')) return;
      const row = el('div'); row.className = 'acts mx';
      [['Scorecard', () => popup('Scorecard', rows(m).map((r) => r.join('  ')))], ['Excel', () => csv(m)], ['PDF', () => pdf(m)], ['Duplicate', () => duplicate(m)]].forEach(([name, fn]) => {
        const b = el('button', '', name); b.className = 'sbtn d'; b.onclick = fn; row.appendChild(b);
      });
      c.appendChild(row);
    });
  }
  q.oninput = f.onchange = refresh;
  new MutationObserver(refresh).observe(list, { childList: true });
  refresh();
})();
