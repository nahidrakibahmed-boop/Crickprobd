/* Premium look, app colours and fonts, player photos, captain, substitute, multi-ball undo */
(function () {
  'use strict';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls || ''; if (text) e.textContent = text; return e; };
  const COLORS = { Emerald: ['#19e68c', '#0bb3a0'], Gold: ['#ffd36b', '#e0962f'], Violet: ['#b69bff', '#7c5cff'] };
  const FONTS = ['Poppins', 'Rubik', 'Hind Siliguri'];

  const look = get('crickbd_look', { c: 'Emerald', f: 'Poppins' });
  const [c1, c2] = COLORS[look.c] || COLORS.Emerald;
  const link = el('link'); link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=' + look.f.replace(/ /g, '+') + ':wght@400;600;700&display=swap';
  const css = el('style');
  const scoring = !!document.querySelector('main.bd');
  const general = `:root{--g2:${c1}}
body,button,input,select{font-family:'${look.f}',system-ui,sans-serif!important}
body{background:radial-gradient(800px 420px at 100% 0,${c2}33,transparent 70%),radial-gradient(700px 500px at 0 40%,#3a1fb844,transparent 70%),#060d26!important;color:#eef2ff}
.card,.lv,.th{background:linear-gradient(160deg,#ffffff14,#ffffff06)!important;border:1px solid #ffffff1f!important;border-radius:22px!important;box-shadow:0 14px 34px #0006,inset 0 1px 0 #ffffff1a}
button{transition:transform .12s,filter .12s;box-shadow:0 4px 14px #0004}
button:active{transform:scale(.96);filter:brightness(1.15)}
.hero{box-shadow:0 20px 50px ${c2}44}
`;
  css.textContent = (scoring || !localStorage.getItem('crickbd_look') ? '' : general) + `.pm{margin:16px;padding:16px;display:grid;gap:10px;color:#fff}
.pm button,.pm select,.sheet button{padding:13px;border-radius:14px;border:1px solid #ffffff26;background:#ffffff12;color:#fff;font-size:15px;font-weight:600}
.pm select option{color:#000}
.pm .main,.sheet .main{background:linear-gradient(135deg,${c1},${c2});color:#04130c;border:0}
.sheet{position:fixed;inset:0;z-index:999;overflow:auto;background:#060d26f7;padding:18px;color:#fff}
.sqr{display:flex;align-items:center;gap:10px;padding:10px;margin-top:8px;border-radius:16px;background:#ffffff0f}
.sqr img,.sqr .av{width:44px;height:44px;border-radius:50%;object-fit:cover;background:${c2};display:flex;align-items:center;justify-content:center;font-weight:700}
.sqr b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}`;
  if (!scoring && localStorage.getItem('crickbd_look')) document.head.append(link);
  document.head.append(css);

  const box = el('section', 'card pm');
  const button = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; box.appendChild(b); };
  const picker = (label, key, options) => {
    const s = el('select');
    options.forEach((o) => s.add(new Option(label + ': ' + o, o, false, look[key] === o)));
    s.onchange = () => { look[key] = s.value; set('crickbd_look', look); location.reload(); };
    box.appendChild(s);
  };

  function squads() {
    const sheet = el('div', 'sheet');
    const draw = () => {
      sheet.textContent = '';
      const close = el('button', 'main', '✕ Done'); close.onclick = () => sheet.remove(); sheet.appendChild(close);
      const photos = get('crickbd_photos', {});
      [m.team1, m.team2].forEach((t) => {
        sheet.appendChild(el('h3', '', t.name));
        (t.players || []).forEach((name, i) => {
          const row = el('div', 'sqr');
          const pic = el(photos[name] ? 'img' : 'span', 'av', photos[name] ? '' : name.charAt(0));
          if (photos[name]) pic.src = photos[name];
          const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
          file.onchange = () => {
            const img = new Image();
            img.onload = () => {
              const cv = el('canvas'); cv.width = cv.height = 320;
              const s = Math.min(img.width, img.height);
              cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 320, 320);
              URL.revokeObjectURL(img.src);
              photos[name] = cv.toDataURL('image/webp', 0.85);
              try { set('crickbd_photos', photos); } catch (e) { alert('Phone storage is full.'); }
              draw();
            };
            img.src = URL.createObjectURL(file.files[0]);
          };
          pic.onclick = () => file.click();
          const cap = el('button', t.captain === name ? 'main' : '', 'C');
          cap.onclick = () => { t.captain = name; save(); draw(); };
          const sub = el('button', '', 'Sub');
          sub.onclick = () => {
            const playing = [L.striker, L.non].some((p) => p && p.name === name) || L.bowler === name;
            if (playing) return alert('This player is batting or bowling now.');
            const next = (prompt('Substitute for ' + name) || '').trim();
            if (!next || t.players.includes(next)) return;
            t.players[i] = next;
            if (t.captain === name) delete t.captain;
            save(); draw();
          };
          row.append(pic, el('b', '', name + (t.captain === name ? ' (C)' : '')), cap, sub, file);
          sheet.appendChild(row);
        });
      });
    };
    draw();
    document.body.appendChild(sheet);
  }

  const main = document.querySelector('main.bd');
  if (main) {
    button('👥 Squad: photo, captain, substitute', squads, 'main');
    button('⏪ Fix old ball (go back several balls)', () => {
      const n = Math.min(parseInt(prompt('How many balls to go back? Then score them again.'), 10) || 0, L.history.length);
      if (n > 0 && confirm('Remove the last ' + n + ' entries?')) for (let i = 0; i < n; i++) undo();
    });
    main.appendChild(box);
  } else if (document.querySelector('.hero')) {
    picker('App colour', 'c', Object.keys(COLORS));
    picker('Font', 'f', FONTS);
    document.querySelector('.hint').after(box);
  }
})();
