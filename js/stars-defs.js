/* Registers the player card in Overlay Studio, so it gets the same editing options */
(function () {
  const C = window.CBS;
  if (!C) return;
  [['pc_ph', 'Player card · player photo', 's'], ['pc_fan1', 'Player card · back shape 1', 's'], ['pc_fan2', 'Player card · back shape 2', 's'],
   ['pc_fan3', 'Player card · back shape 3', 's'], ['pc_title', 'Player card · title', 't'], ['pc_box', 'Player card · stats box', 's'],
   ['pc_row', 'Player card · stats row', 's'], ['pc_lab', 'Player card · stats label', 't'], ['pc_val', 'Player card · stats number', 't'],
   ['pc_bar', 'Player card · name bar', 's'], ['pc_name', 'Player card · player name', 't'], ['pc_sub', 'Player card · team name', 't']
  ].forEach((d) => {
    const e = [d[0], d[1], d[2], 'Player card', 'c'];
    C.SHEET.push(e); C.MAP[e[0]] = e;
  });

  /* photo picker inside the Studio page */
  if (!/studio(\.html)?$/.test(location.pathname)) return;
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const btn = document.createElement('button');
  btn.type = 'button'; btn.textContent = '📷 Player photo';
  btn.style.cssText = 'position:fixed;right:12px;bottom:70px;z-index:998;padding:14px 18px;border:0;border-radius:30px;background:#19e68c;color:#04130c;font-weight:700';
  const file = document.createElement('input');
  file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
  let who = '';
  btn.onclick = () => {
    const m = get('crickbd_current_match');
    const names = m ? [...(m.team1.players || []), ...(m.team2.players || [])] : [];
    const typed = (prompt('Player number or name:\n' + names.map((n, i) => (i + 1) + '. ' + n).join('\n')) || '').trim();
    who = names[Number(typed) - 1] || typed;
    if (who) { file.value = ''; file.click(); }
  };
  file.onchange = () => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      const k = Math.min(1, 400 / Math.max(img.width, img.height));
      cv.width = img.width * k; cv.height = img.height * k;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      const all = get('crickbd_photos') || {};
      all[who] = cv.toDataURL('image/webp', 0.85);
      try { localStorage.setItem('crickbd_photos', JSON.stringify(all)); alert('Photo saved for ' + who); }
      catch (e) { alert('Phone storage is full.'); }
    };
    img.src = URL.createObjectURL(file.files[0]);
  };
  document.body.append(btn, file);
})();
