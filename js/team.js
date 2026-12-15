const $ = (id) => document.getElementById(id);
const KEY = 'crickbd_teams';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
const store = (t) => { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) { alert('Could not save.'); } };
let teams = load();

function render() {
  const box = $('list');
  if (!teams.length) { box.innerHTML = '<div class="empty">No teams yet. Add your first team above.</div>'; return; }
  box.innerHTML = teams.map((t, i) =>
    '<div class="card"><h3>' + esc(t.name) + ' <span class="muted">(' + esc(t.short) + ')</span></h3>' +
    '<div class="muted">' + t.players.length + ' players</div>' +
    '<div class="chips">' + t.players.map((p, j) =>
      '<span class="chipx">' + esc(p) + '<button data-rp="' + i + ',' + j + '" aria-label="Remove">×</button></span>').join('') + '</div>' +
    '<div class="form" style="flex-direction:row;margin-top:12px">' +
    '<input type="text" id="np' + i + '" placeholder="Player name (or many, separated by comma)" style="flex:1">' +
    '<button class="sbtn g" data-ap="' + i + '">Add</button></div>' +
    '<div class="acts"><button class="sbtn r" data-dt="' + i + '">Delete Team</button></div></div>'
  ).join('');
}

function addPlayers(i) {
  const inp = $('np' + i);
  inp.value.split(',').map((s) => s.trim()).filter(Boolean).forEach((n) => {
    if (!teams[i].players.some((p) => p.toLowerCase() === n.toLowerCase())) teams[i].players.push(n);
  });
  store(teams);
  render();
  const nx = $('np' + i);
  if (nx) nx.focus();
}

$('teamForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('teamName').value.trim();
  const short = ($('teamShort').value.trim() || name.slice(0, 3)).toUpperCase();
  if (!name) return;
  if (teams.some((t) => t.name.toLowerCase() === name.toLowerCase())) { alert('This team already exists.'); return; }
  teams.push({ id: 'tm_' + Date.now(), name, short, players: [] });
  store(teams);
  e.target.reset();
  render();
});

$('list').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ap !== undefined) addPlayers(Number(b.dataset.ap));
  else if (b.dataset.rp !== undefined) {
    const [i, j] = b.dataset.rp.split(',').map(Number);
    teams[i].players.splice(j, 1);
    store(teams);
    render();
  } else if (b.dataset.dt !== undefined) {
    if (confirm('Delete this team?')) { teams.splice(Number(b.dataset.dt), 1); store(teams); render(); }
  }
});

$('list').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id && e.target.id.indexOf('np') === 0) {
    e.preventDefault();
    addPlayers(Number(e.target.id.slice(2)));
  }
});

render();
