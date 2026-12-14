const $ = (id) => document.getElementById(id);
const form = $('matchForm');

// Load current tournament (set in Part 2)
let tournament = null;
try {
  tournament = JSON.parse(localStorage.getItem('crickbd_current_tournament'));
} catch (e) {}

if (tournament) {
  $('tourBanner').textContent = tournament.name + ' · ' + tournament.place;
  $('mVenue').value = tournament.place || '';
  $('mOvers').value = tournament.format === 'T10' ? 10 : tournament.format === 'ODI' ? 50 : 20;
}
$('mDate').value = new Date().toISOString().slice(0, 10);

// Fill the toss dropdown from the team names
function updateToss() {
  const n1 = $('t1Name').value.trim();
  const n2 = $('t2Name').value.trim();
  const sel = $('tossWinner');
  const old = sel.value;
  sel.innerHTML = '';
  if (!n1 || !n2) {
    sel.innerHTML = '<option value="">Enter team names first</option>';
    return;
  }
  sel.innerHTML =
    '<option value="1">' + n1 + '</option>' +
    '<option value="2">' + n2 + '</option>';
  if (old) sel.value = old;
}
$('t1Name').addEventListener('input', updateToss);
$('t2Name').addEventListener('input', updateToss);

// Auto-suggest short names
function suggest(nameId, shortId) {
  $(nameId).addEventListener('blur', () => {
    const s = $(shortId);
    if (!s.value) s.value = $(nameId).value.trim().slice(0, 3).toUpperCase();
  });
}
suggest('t1Name', 't1Short');
suggest('t2Name', 't2Short');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const team1 = { name: $('t1Name').value.trim(), short: $('t1Short').value.trim().toUpperCase() };
  const team2 = { name: $('t2Name').value.trim(), short: $('t2Short').value.trim().toUpperCase() };

  if (team1.name.toLowerCase() === team2.name.toLowerCase()) {
    alert('Team 1 and Team 2 must have different names.');
    return;
  }

  const tossWinner = $('tossWinner').value;
  const choice = $('tossChoice').value;
  if (!tossWinner) {
    alert('Please select who won the toss.');
    return;
  }

  // Work out who bats first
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
    const all = JSON.parse(localStorage.getItem('crickbd_matches') || '[]');
    all.push(match);
    localStorage.setItem('crickbd_matches', JSON.stringify(all));
  } catch (err) {
    alert('Could not save the match.');
    return;
  }
  window.location.href = 'controller.html';
});
