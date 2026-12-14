const form = document.getElementById('tourForm');
const logoInput = document.getElementById('tLogo');
const preview = document.getElementById('logoPreview');
let logoData = '';

// Logo preview + convert to base64 so we can save it
logoInput.addEventListener('change', () => {
  const file = logoInput.files[0];
  if (!file) return;
  if (file.size > 300 * 1024) {
    alert('Logo is too large. Please choose an image under 300 KB.');
    logoInput.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    logoData = reader.result;
    preview.src = logoData;
    preview.hidden = false;
  };
  reader.readAsDataURL(file);
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const tournament = {
    id: 't_' + Date.now(),
    name: document.getElementById('tName').value.trim(),
    place: document.getElementById('tPlace').value.trim(),
    organizer: document.getElementById('tOrganizer').value.trim(),
    sponsor: document.getElementById('tSponsor').value.trim(),
    start: document.getElementById('tStart').value,
    end: document.getElementById('tEnd').value,
    format: document.getElementById('tFormat').value,
    teams: Number(document.getElementById('tTeams').value),
    logo: logoData
  };

  try {
    localStorage.setItem('crickbd_current_tournament', JSON.stringify(tournament));
    const all = JSON.parse(localStorage.getItem('crickbd_tournaments') || '[]');
    all.push(tournament);
    localStorage.setItem('crickbd_tournaments', JSON.stringify(all));
  } catch (err) {
    alert('Could not save. Try a smaller logo.');
    return;
  }
  window.location.href = 'match.html';
});
