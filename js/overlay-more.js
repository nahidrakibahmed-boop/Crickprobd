/* Adds themes 5 and 6 and their extra parts to the Studio data. Load right after overlay-studio.js */
(function () {
  var C = window.CBS;
  if (!C) return;
  C.THEMES[5] = 'SA20 Style';
  C.THEMES[6] = 'CricHeroes Ticker';
  C.DEFPAL[5] = { c1: '#0c1250', c2: '#07092c', acc: '#27d5f5', acc2: '#ff8a3c' };
  C.DEFPAL[6] = { c1: '#0b0b10', c2: '#1546c9', acc: '#e0b000', acc2: '#ffd84a' };
  [
    ['runS', 'Score · small line (team code / toss)', 't', 'Run', 'c'],
    ['runO', 'Score · overs inside the box', 't', 'Run', 'c'],
    ['batX', 'Batting team · chevrons', 's', 'Batting team', 'c'],
    ['bwtX', 'Bowling team · chevrons', 's', 'Bowling team', 'c']
  ].forEach(function (e) { C.BAR.push(e); C.MAP[e[0]] = e; });
})();
