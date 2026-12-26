/* Shared board helpers. Classic script (no modules) so the site works from a plain file open. */
(function (BC) {
  const FILES = 'abcdefgh';

  function name(file, rank) { return FILES[file] + (rank + 1); }        // file, rank 0-7
  function parse(sq) {
    sq = String(sq).trim().toLowerCase();
    if (!/^[a-h][1-8]$/.test(sq)) return null;
    return { file: FILES.indexOf(sq[0]), rank: Number(sq[1]) - 1 };
  }
  // a1 is dark: file+rank even => dark.
  function isLight(sq) { const p = typeof sq === 'string' ? parse(sq) : sq; return (p.file + p.rank) % 2 === 1; }
  function all() { const out = []; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) out.push(name(f, r)); return out; }
  function random(exclude) {
    let sq; do { sq = name(Math.floor(Math.random() * 8), Math.floor(Math.random() * 8)); } while (sq === exclude);
    return sq;
  }

  /* Render an 8x8 board into el.
     opts: { orientation:'white'|'black', coords:bool, onClick(sq), marks:{sq:'cls'} } */
  function render(el, opts) {
    opts = opts || {};
    const white = opts.orientation !== 'black';
    el.innerHTML = '';
    el.classList.add('board');
    el.classList.toggle('no-coords', !opts.coords);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const f = white ? col : 7 - col, r = white ? 7 - row : row;
        const sq = name(f, r);
        const d = document.createElement(opts.onClick ? 'button' : 'div');
        d.className = 'sq ' + (isLight(sq) ? 'light' : 'dark');
        d.dataset.sq = sq;
        if (opts.onClick) { d.type = 'button'; d.setAttribute('aria-label', opts.secret ? 'square' : sq + (opts.pieces && opts.pieces[sq] ? ', ' + pieceName(opts.pieces[sq]) : '')); d.addEventListener('click', () => opts.onClick(sq, d)); }
        if (opts.marks && opts.marks[sq]) d.classList.add(...opts.marks[sq].split(' ').filter(Boolean));
        if (opts.pieces && opts.pieces[sq]) d.insertAdjacentHTML('beforeend', pieceHTML(opts.pieces[sq]));
        if (opts.discs && opts.discs[sq]) d.insertAdjacentHTML('beforeend', '<span class="disc ' + (opts.discs[sq][0] === 'w' ? 'dw' : 'db') + '"></span>');
        if (opts.coords) {
          if (col === 0) d.insertAdjacentHTML('beforeend', '<span class="rk">' + (r + 1) + '</span>');
          if (row === 7) d.insertAdjacentHTML('beforeend', '<span class="fl">' + FILES[f] + '</span>');
        }
        el.appendChild(d);
      }
    }
  }
  // Pieces are 'wN', 'bQ' ... drawn with the cburnett SVGs in img/pieces (see LICENSE.md there).
  const GLYPH = { K: '\u265A', Q: '\u265B', R: '\u265C', B: '\u265D', N: '\u265E', P: '\u265F' };
  const NAMES = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
  function pieceHTML(p) { return '<img class="pc" src="img/pieces/' + p + '.svg" alt="' + pieceName(p) + '" draggable="false">'; }
  function pieceName(p) { return (p[0] === 'w' ? 'White ' : 'Black ') + NAMES[p[1]]; }
  function mark(el, sq, cls) { const d = el.querySelector('[data-sq="' + sq + '"]'); if (d) d.classList.add(cls); }
  function clearMarks(el) { el.querySelectorAll('.sq').forEach(d => d.classList.remove('target', 'right', 'wrong', 'sel', 'missed', 'line', 'from')); }

  BC.board = { FILES, name, parse, isLight, all, random, render, mark, clearMarks, pieceHTML, pieceName, GLYPH, NAMES };
})(window.BC = window.BC || {});
