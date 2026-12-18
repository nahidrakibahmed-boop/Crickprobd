/* Lists of the parts that can be customised in the Studio */
window.STUDIO = {
  themes: [[1, 'PSL'], [2, 'Champions'], [3, 'BBL'], [4, 'Retro']],
  blocks: [
    { k: 'team', n: '1 · Batting team' },
    { k: 'score', n: '2 · Run (score)' },
    { k: 'ovr', n: '3 · Overs' },
    { k: 'crr', n: '4 · CRR / Target' },
    { k: 'bat', n: '5 · Batsman' },
    { k: 'bowl', n: '6 · Bowler' },
    { k: 'bwt', n: '7 · Bowling team' },
    { k: 'info', n: '8 · Info line' }
  ],
  sheet: [
    { k: 'title', n: 'Team name', t: 'text' },
    { k: 'tour', n: 'Tournament name', t: 'text' },
    { k: 'match', n: 'Match', t: 'text' },
    { k: 'xi', n: 'Playing XI', t: 'text' },
    { k: 'row', n: 'Player name shape', t: 'row' },
    { k: 'name', n: 'Player names', t: 'text' },
    { k: 'shield', n: 'Team shield', t: 'shield' },
    { k: 'run', n: 'Running team name', t: 'run' },
    { k: 'yel', n: 'Shape 2 (yellow)', t: 'shape' },
    { k: 'band', n: 'Band under running name', t: 'shape' },
    { k: 'ring', n: 'Ring', t: 'tex' },
    { k: 'tex1', n: 'Stripe texture', t: 'tex' },
    { k: 'tex2', n: 'Speed bars', t: 'tex' },
    { k: 'tex3', n: 'Outline frame', t: 'tex' },
    { k: 'glow', n: 'Bottom glow', t: 'glow' },
    { k: 'bg', n: 'Biggest shape (background)', t: 'bg' },
    { k: 'foot', n: 'Toss line', t: 'text' }
  ],
  views: [
    ['none', 'Score card'], ['team1', 'Team sheet'], ['squad', 'Squad'],
    ['batt', 'Batting'], ['bowl', 'Bowling'], ['match', 'Summary']
  ]
};
