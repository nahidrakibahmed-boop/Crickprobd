/* Create Match page: add player photos from the gallery */
(function () {
  'use strict';
  const get = () => { try { return JSON.parse(localStorage.getItem('crickbd_photos')) || {}; } catch (e) { return {}; } };
  [1, 2].forEach((n) => {
    const chips = document.getElementById('chips' + n);
    if (!chips) return;
    const file = document.createElement('input');
    file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
    let who = '';
    const mark = () => {
      const have = get();
      chips.querySelectorAll('.chipx').forEach((c) => {
        c.style.outline = have[c.firstChild.textContent] ? '2px solid #19e68c' : '';
      });
    };
    chips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chipx');
      if (!chip || e.target.closest('button')) return;
      who = chip.firstChild.textContent;
      file.value = ''; file.click();
    });
    file.onchange = () => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        const k = Math.min(1, 400 / Math.max(img.width, img.height));
        cv.width = img.width * k; cv.height = img.height * k;
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(img.src);
        const all = get();
        all[who] = cv.toDataURL('image/webp', 0.85);
        try { localStorage.setItem('crickbd_photos', JSON.stringify(all)); mark(); }
        catch (e) { alert('Phone storage is full.'); }
      };
      img.src = URL.createObjectURL(file.files[0]);
    };
    const hint = document.createElement('small');
    hint.textContent = '📷 Tap a player name to add a photo';
    hint.style.cssText = 'display:block;margin-top:6px;opacity:.8';
    chips.after(hint, file);
    new MutationObserver(mark).observe(chips, { childList: true });
    mark();
  });
})();
