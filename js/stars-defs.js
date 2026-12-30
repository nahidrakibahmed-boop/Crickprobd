/* Registers the player card in Overlay Studio, so it gets the same editing options */
(function () {
  const C = window.CBS;
  if (!C) return;
  [['pc_ph', 'Player card · player photo', 's'], ['pc_fan1', 'Player card · back shape 1', 's'], ['pc_fan2', 'Player card · back shape 2', 's'],
   ['pc_fan3', 'Player card · back shape 3', 's'], ['pc_title', 'Player card · title', 't'], ['pc_box', 'Player card · stats box', 's'],
   ['pc_row', 'Player card · stats row', 's'], ['pc_lab', 'Player card · stats label', 't'], ['pc_val', 'Player card · stats number', 't'],
   ['pc_bar', 'Player card · name bar', 's'], ['pc_name', 'Player card · player name', 't'], ['pc_sub', 'Player card · team name', 't'], ['pc_ph2', 'Player card · photo 2', 's'],
   ['pc_name2', 'Player card · name 2 (second)', 't'], ['pc_sub2', 'Player card · small name 2 (second)', 't']
  ].forEach((d) => {
    const e = [d[0], d[1], d[2], 'Player card', 'c'];
    C.SHEET.push(e); C.MAP[e[0]] = e;
  });

  /* default figures (from the gallery): shown when a player has no photo */
  if (!/studio(\.html)?$/.test(location.pathname)) return;
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;right:10px;bottom:70px;z-index:998;display:none;flex-direction:column;gap:8px';
  [['bat', 'batsman'], ['bowl', 'bowler']].forEach(([role, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const text = () => { btn.textContent = (get('crickbd_shapes')[role] ? '✅ ' : '➕ ') + 'Default ' + label + ' photo'; };
    btn.style.cssText = 'padding:12px 16px;border:0;border-radius:24px;background:#19e68c;color:#04130c;font-weight:700';
    const file = document.createElement('input');
    file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
    btn.onclick = () => { file.value = ''; file.click(); };
    file.onchange = () => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        const k = Math.min(1, 500 / Math.max(img.width, img.height));
        cv.width = img.width * k; cv.height = img.height * k;
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(img.src);
        const all = get('crickbd_shapes');
        all[role] = cv.toDataURL('image/webp', 0.85);
        try { localStorage.setItem('crickbd_shapes', JSON.stringify(all)); text(); alert('Saved as default ' + label + ' photo'); }
        catch (e) { alert('Phone storage is full.'); }
      };
      img.src = URL.createObjectURL(file.files[0]);
    };
    text();
    box.append(btn, file);
  });
  document.body.appendChild(box);
  /* visible only while a Player card part is selected */
  setInterval(() => { box.style.display = String(localStorage.getItem('crickbd_studio_sel')).startsWith('pc_') ? 'flex' : 'none'; }, 500);
})();
