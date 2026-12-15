const $ = (id) => document.getElementById(id);
const form = $('matchForm');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };

const tournament = rd('crickbd_current_tournament', null);
const teams = rd('crickbd_teams', []);

if (tournament) {
  $('tourBanner').textContent = tournament.name + (tournament.place ? ' · ' + tournament.place : '');
  $('mVenue').value = tournament.place || '';
  $('mOvers').value = tournament.format === 'T10' ? 10 : tournament.format === 'ODI' ? 50 : 20;
}
$('mDate').value = new Date().toISOString().slice(0, 10);

// saved teams -> suggestions
$('teamList').innerHTML = teams.map((t) => '<option value="' + esc(t.name) + '">').join('');
const byName = (n) => teams.find((t) => t.name.toLowerCase() === String(n).trim().toLowerCase());

/* ---------- toss dropdown (always rebuilt from the current team names) ---------- */
function updateToss() {
  const n1 = $('t1Name').value.trim();
  const n2 = $('t2Name').value.trim();
  const sel = $('tossWinner');
  const old = sel.value;
  if (!n1 || !n2) {
    sel.innerHTML = '<option value="">Enter team names first</option>';
    return;
  }
  sel.innerHTML = '<option value="1">' + esc(n1) + '</option><option value="2">' + esc(n2) + '</option>';
  if (old === '1' || old === '2') sel.value = old;
}

function wire(nameId, shortId) {
  const el = $(nameId);
  ['input', 'change', 'keyup', 'blur', 'paste'].forEach((ev) => {
    el.addEventListener(ev, () => setTimeout(updateToss, 0));
  });
  el.addEventListener('change', () => {
    const f = byName(el.value);
    if (f) $(shortId).value = f.short;
  });
  el.addEventListener('blur', () => {
    const s = $(shortId);
    if (!s.value) s.value = el.value.trim().slice(0, 3).toUpperCase();
  });
}
wire('t1Name', 't1Short');
wire('t2Name', 't2Short');

// refresh right before the toss box opens, so it can never be stale
['focus', 'mousedown', 'touchstart', 'click'].forEach((ev) => {
  $('tossWinner').addEventListener(ev, updateToss);
});
updateToss();

/* ---------- start scoring ---------- */
form.addEventListener('submit', (e) => {
  e.preventDefault();
  updateToss();

  const f1 = byName($('t1Name').value);
  const f2 = byName($('t2Name').value);
  const team1 = { name: $('t1Name').value.trim(), short: $('t1Short').value.trim().toUpperCase(), players: f1 ? f1.players.slice() : [] };
  const team2 = { name: $('t2Name').value.trim(), short: $('t2Short').value.trim().toUpperCase(), players: f2 ? f2.players.slice() : [] };

  if (team1.name.toLowerCase() === team2.name.toLowerCase()) {
    alert('Team 1 and Team 2 must have different names.');
    return;
  }

  const tossWinner = $('tossWinner').value;
  const choice = $('tossChoice').value;
  if (!tossWinner) { alert('Please select who won the toss.'); return; }

  const tossTeam = tossWinner === '1' ? 1 : 2;
  const battingFirst = choice === 'bat' ? tossTeam : (tossTeam === 1 ? 2 : 1);

  const match = {
    id: 'm_' + Date.now(),
    tournamentId: tournament ? tournament.id : null,
    no: Number($('mNo').value),
    type: $('mType').value.trim(),
    team1, team2,
    overs: Number($('mOvers').value),
    players: Number($('mPlayers').value),
    venue: $('mVenue').value.trim(),
    date: $('mDate').value,
    toss: { winner: tossTeam, choice },
    innings: 1,
    battingFirst,
    score: {
      1: { runs: 0, wickets: 0, balls: 0 },
      2: { runs: 0, wickets: 0, balls: 0 }
    }
  };

  try {
    localStorage.setItem('crickbd_current_match', JSON.stringify(match));
    const all = rd('crickbd_matches', []);
    all.push(match);
    localStorage.setItem('crickbd_matches', JSON.stringify(all));
  } catch (err) {
    alert('Could not save the match.');
    return;
  }
  window.location.href = 'controller.html';
});
