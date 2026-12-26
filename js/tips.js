/* Tips and tricks corner: Codex's top 15 (handoffs/2026-12-10-claude-to-codex-tips-corner-research.md), rewritten as short cards.
   level: 1 board basics, 2 visualization, 3 blind play, 0 any. tags: problem filters. try: [label, href]. */
(function () {
  const D = function (k, t) { return [t, 'drill.html?d=' + k]; };
  const P = function (k, t) { return [t, 'play.html?start=' + k]; };
  const TIPS = [
    { id: 'update', level: 2, tags: ['moves'], title: 'Update three things after every move',
      body: 'The square it left is now empty. The square it reached holds the piece. On a capture, one enemy piece is gone. Then say whose turn it is.',
      try: [D('follow', 'Follow the moves'), D('stale', 'Stale board')], src: ['Campitelli & Gobet, recall errors', 'https://v-lib-bura1.brunel.ac.uk/bitstream/2438/819/1/Gobet_Campitelli_Minds%20eye.pdf#page=24'] },
    { id: 'lost-one', level: 3, tags: ['lost'], title: 'Lost one piece? Name it, then replay its last move',
      body: 'Say which piece you have lost track of. Replay the last move it made, and any move that could have captured it, then rebuild the position around it.',
      try: [P('full', 'Full blind game')], src: ['IM David Pruess, ChessDojo (18:33)', 'https://www.youtube.com/watch?v=9EYGJ4IGfWg&t=1113s'] },
    { id: 'what-now', level: 2, tags: ['moves'], title: 'Ask what the moved piece does now',
      body: 'Once you know where it landed, name one piece it attacks or protects. Then check that the old defenders still have a clear line.',
      try: [D('follow', 'Follow the moves'), D('reach', 'Piece reach')], src: ['Daniel Rensch, Chess.com (6:55)', 'https://www.youtube.com/watch?v=c8_Rt_zW7Ys&t=415s'] },
    { id: 'repeat', level: 3, tags: ['start'], title: 'Unsure what you heard? Hear it again',
      body: 'Press Repeat, then say the piece and the square back to yourself before you play on. One misheard square spoils every move after it.',
      try: [P('full', 'Full blind game')], src: ['FIDE Laws, Appendix D', 'https://handbook.fide.com/chapter/E012023'] },
    { id: 'colour-diag', level: 2, tags: ['colours'], title: 'Colour rules out a diagonal',
      body: 'Squares of different colours never share a diagonal. Same colour only means maybe: c1 and g7 are both dark, but they are 4 files and 6 ranks apart, so no.',
      try: [D('diag', 'Diagonal check')], src: ['DarkSquares, Diagonals', 'https://darksquares.net/train/diagonals'] },
    { id: 'peek-q', level: 3, tags: ['lost'], title: 'Peek with a question',
      body: 'Before you hold Peek, decide what you want to check, such as where the rook went. Let go, then say the answer to yourself.',
      try: [P('kq', 'Mate with the queen'), P('full', 'Full blind game')], src: ['r/chess, recovering in blind games', 'https://www.reddit.com/r/chess/comments/18b018z/'] },
    { id: 'words', level: 2, tags: ['moves', 'start'], title: 'No picture in your head? Use words',
      body: 'Keep a short list such as “White king g1, rook f1, bishop g2” and update it after each move. Koltanowski said he knew positions rather than saw them.',
      try: [D('flash', 'Flash position'), D('follow', 'Follow the moves')], src: ['Koltanowski interview', 'https://www.blindfoldchess.net/blog/2009/04/koltanowski-and-binet/'] },
    { id: 'knight-2', level: 2, tags: ['knights'], title: 'Find knight jumps in two passes',
      body: 'First list the jumps of two files and one rank, then one file and two ranks. Cross out any that land off the board.',
      try: [D('knight', 'Knight hops')], src: ['DarkSquares, knight moves', 'https://darksquares.net/learn/method/knight-moves'] },
    { id: 'colour-sum', level: 1, tags: ['colours', 'start'], title: 'Square colour by adding',
      body: 'Count the files a=1 to h=8 and add the rank. Even is dark, odd is light: e5 is 5+5=10, so dark. Use it to check yourself, then try to just see it.',
      try: [D('colour', 'Square colour')], src: ['Chess.com, colour and parity', 'https://www.chess.com/blog/Dandj0107/piece-movements-basic-fundamentals-of-chess'] },
    { id: 'fade', level: 3, tags: ['lost', 'start'], title: 'Take away one aid at a time',
      body: 'Go from pieces to plain discs, then an empty grid, then nothing. If you keep getting lost, step back one level for a few games.',
      try: [P('kq', 'Mate with the queen'), P('kr', 'Mate with the rook')], src: ['r/chess, two weeks of progressive training', 'https://www.reddit.com/r/chess/comments/1w4a48q/i_spent_two_weeks_progressively_training/'] },
    { id: 'groups', level: 2, tags: ['moves'], title: 'Remember groups, not single pieces',
      body: 'When a position flashes, take in one group first, such as a king and its pawns. Then add a nearby piece that protects it.',
      try: [D('flash', 'Flash position')], src: ['Chase & Simon, Perception in Chess', 'https://gwern.net/doc/psychology/chess/1973-chase.pdf'] },
    { id: 'opening', level: 3, tags: ['start'], title: 'Play an opening you already know',
      body: 'In your first blind games, stick to moves you know well. After the opening, say where the centre pawns stand and what your plan is.',
      try: [P('full', 'Full blind game')], src: ['Koltanowski interview', 'https://www.blindfoldchess.net/blog/2009/04/koltanowski-and-binet/'] },
    { id: 'queen-line', level: 3, tags: ['start'], title: 'Queen mate: watch the line she cuts off',
      body: 'Keep both kings and the queen’s guarded rank or file in mind. Before any move that is not check, make sure the enemy king still has a move, or it is stalemate.',
      try: [P('kq', 'Mate with the queen')], src: ['Chess.com, king and queen mate', 'https://www.chess.com/terms/chess-checkmate-king-queen'] },
    { id: 'first-error', level: 3, tags: ['lost', 'routine'], title: 'Review only your first mistake',
      body: 'After a game, find the first move where your picture went wrong. Compare it with the real board and replay that move until it makes sense.',
      try: [P('full', 'Full blind game'), D('follow', 'Follow the moves')], src: ['Memory Chess, replay and check', 'https://thememorychess.com/learn/blindfold-chess-training-for-beginners'] },
    { id: 'daily', level: 0, tags: ['routine', 'start'], title: 'Five minutes today, a fresh example tomorrow',
      body: 'Short daily practice works better than one long session. Next day, try a new example before you look back at what you missed.',
      try: [], src: ['Cepeda et al., spaced practice', 'https://escholarship.org/uc/item/3rr6q10c'] },
  ];
  const LEVELS = { 0: 'Any level', 1: 'Level 1 · Board basics', 2: 'Level 2 · Visualization', 3: 'Level 4 · Blind play' };
  const FILTERS = [
    ['all', 'All tips'], ['start', 'Just starting'], ['lost', 'I lost the position'], ['moves', 'Keeping track of moves'],
    ['colours', 'Colours'], ['knights', 'Knights'], ['routine', 'Practice habits'],
    ['l1', 'Level 1'], ['l2', 'Level 2'], ['l3', 'Level 4'],
  ];
  function match(t, f) { if (f === 'all') return true; if (f[0] === 'l' && f.length === 2) return t.level === +f[1] || t.level === 0; return t.tags.indexOf(f) >= 0; }
  function cardHTML(t, n) {
    const tries = t.try.map(function (x) { return '<a class="tip-try" href="' + x[1] + '">' + x[0] + ' →</a>'; }).join('');
    return '<article class="tip" id="' + t.id + '"><div class="tip-meta"><span class="tip-n">' + String(n).padStart(2, '0') + '</span><span>' + LEVELS[t.level] + '</span></div>' +
      '<h3>' + t.title + '</h3><p>' + t.body + '</p>' +
      '<div class="tip-foot">' + (tries ? '<span class="tip-tries">Try it: ' + tries + '</span>' : '') +
      '<a class="tip-src" href="' + t.src[1] + '" target="_blank" rel="noopener">Source: ' + t.src[0] + '</a></div></article>';
  }
  // Same tip all day, a different one tomorrow.
  function todayIndex() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }  // day number; callers take % of their list
  window.BC = window.BC || {};
  BC.tips = { TIPS: TIPS, LEVELS: LEVELS, FILTERS: FILTERS, match: match, cardHTML: cardHTML, todayIndex: todayIndex };
})();
