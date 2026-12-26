/* GIF-style looping explainers for the top tricks. Each animation is a list of frames:
   { t: caption, p: {sq: piece}, m: {sq: mark class}, l: {sq: label}, o: 'black', coords: bool } drawn on a mini board.
   Marks: target (gold dot), line (small dot), sel, right (✓), wrong (✕), missed, from (dashed), to (box). */
(function () {
  const B = BC.board;
  function mk(list, cls, base) { const m = Object.assign({}, base || {}); list.split(' ').forEach(function (s) { if (s) m[s] = cls; }); return m; }
  function ray(from, df, dr) { const p = B.parse(from), out = []; for (let f = p.file + df, r = p.rank + dr; f >= 0 && f < 8 && r >= 0 && r < 8; f += df, r += dr) out.push(B.name(f, r)); return out.join(' '); }
  function rays(sq, dirs) { return dirs.map(function (d) { return ray(sq, d[0], d[1]); }).join(' '); }
  const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BISH = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const BACK = { a1: 'wR', b1: 'wN', c1: 'wB', d1: 'wQ', e1: 'wK', f1: 'wB', g1: 'wN', h1: 'wR' };
  const D4N = 'b3 b5 f3 f5 c2 e2 c6 e6';
  const A = {
    C2: [
      { t: 'C, A, G and E are the odd files. The rest are even.', m: mk('a1 a2 a3 a4 a5 a6 a7 a8 c1 c2 c3 c4 c5 c6 c7 c8 e1 e2 e3 e4 e5 e6 e7 e8 g1 g2 g3 g4 g5 g6 g7 g8', 'line'), l: { a1: 'A', c1: 'C', e1: 'E', g1: 'G' } },
      { t: 'e5: e is in CAGE, so odd. Rank 5 is odd too.', m: mk('e5', 'target') },
      { t: 'Odd with odd: they match, so e5 is dark.', m: mk('e5', 'right') },
      { t: 'f5: f is even, 5 is odd. Mixed, so light.', m: mk('f5', 'right', mk('e5', 'line')) },
    ],
    C1: [
      { t: 'Number the files: a = 1 up to h = 8.', l: { a1: '1', b1: '2', c1: '3', d1: '4', e1: '5', f1: '6', g1: '7', h1: '8' } },
      { t: 'e5: the e-file is number 5 (along the bottom) and the rank is 5 (up the side).', m: mk('e5', 'target'), l: { e1: '5', a5: '5' } },
      { t: '5 + 5 = 10. Even means dark.', m: mk('e5', 'right'), l: { e5: '10' } },
      { t: 'e6: 5 + 6 = 11. Odd means light.', m: mk('e6', 'right'), l: { e6: '11' } },
    ],
    C7: [
      { t: 'Start from a square you know: d4 is dark.', m: mk('d4', 'target') },
      { t: 'Slide along a diagonal and the colour stays: f6 is dark too.', m: mk('e5', 'line', mk('d4', 'from', mk('f6', 'target'))) },
      { t: 'One step along a file flips it: f7 is light.', m: mk('f6', 'from', mk('f7', 'right')) },
    ],
    O3: [
      { t: 'Queen on d, king on e.', p: { d1: 'wQ', e1: 'wK' }, m: mk('d1 e1', 'to') },
      { t: 'Out from them on each side: bishop, knight, rook.', p: BACK },
      { t: 'So the knights start on b and g, the bishops on c and f, the rooks on a and h.', p: BACK, m: mk('b1 g1 c1 f1', 'to') },
    ],
    O2: [
      { t: 'Learn the four corners first.', m: mk('a1 h1 a8 h8', 'target'), l: { a1: 'a1', h1: 'h1', a8: 'a8', h8: 'h8' } },
      { t: 'Then the four centre squares.', m: mk('d4 e4 d5 e5', 'target'), l: { d4: 'd4', e4: 'e4', d5: 'd5', e5: 'e5' } },
      { t: 'New square? Step from the nearest one you know: f5 is one file right of e5.', m: mk('e5', 'from', mk('f5', 'target')), l: { f5: 'f5' } },
    ],
    O4: [
      { t: 'From White’s side, f7 is here.', m: mk('f7', 'target'), coords: true },
      { t: 'Turn the board. The square keeps its name: still f7.', o: 'black', m: mk('f7', 'target'), coords: true },
      { t: 'From Black’s side the files read h to a and rank 8 is nearest. Pairs swap places: a↔h, b↔g, c↔f, d↔e and 1↔8, 2↔7, 3↔6, 4↔5.', o: 'black', m: mk('f7', 'target'), coords: true },
    ],
    D1: [
      { t: 'c1 and h6. Step across the files from c1: d, e, f, g, h. That is 5 steps.', m: mk('c1 h6', 'target'), l: { d1: '1', e1: '2', f1: '3', g1: '4', h1: '5' } },
      { t: 'Now step up the ranks from rank 1 to rank 6: 2, 3, 4, 5, 6. Also 5 steps.', m: mk('c1 h6', 'target', mk('h1', 'from')), l: { h2: '1', h3: '2', h4: '3', h5: '4', h6: '5' } },
      { t: 'Equal gaps, so they share a diagonal.', m: mk('d2 e3 f4 g5', 'line', mk('c1', 'target', mk('h6', 'right'))) },
      { t: 'c1 and g7: 4 files but 6 ranks. Not equal, so no.', m: mk('c1', 'target', mk('g7', 'wrong')) },
    ],
    D3: [
      { t: 'Say a diagonal square by square: b1, c2, d3…', m: mk('b1 c2 d3', 'target') },
      { t: '…e4, f5, g6, h7.', m: mk('b1 c2 d3', 'line', mk('e4 f5 g6 h7', 'target')) },
      { t: 'Now say it back from h7 to b1. Each step is one file and one rank.', m: mk('c2 d3 e4 f5 g6', 'line', mk('h7', 'from', mk('b1', 'to'))) },
    ],
    D4: [
      { t: 'A bishop on g2 looks down the long light diagonal.', p: { g2: 'wB' }, m: mk(ray('g2', -1, 1) + ' h1', 'line') },
      { t: 'f3, e4, d5, c6, b7, a8: all light, all on one line.', p: { g2: 'wB' }, m: mk(ray('g2', -1, 1), 'target') },
      { t: 'A bishop on b2 owns the dark one, a1 to h8.', p: { b2: 'wB' }, m: mk(ray('b2', 1, 1) + ' a1', 'line') },
    ],
    K1: [
      { t: 'Knight on d4. Find every jump in two scans.', p: { d4: 'wN' } },
      { t: 'Scan 1, two files and one rank: b3, b5, f3, f5.', p: { d4: 'wN' }, m: mk('b3 b5 f3 f5', 'target') },
      { t: 'Scan 2, one file and two ranks: c2, e2, c6, e6.', p: { d4: 'wN' }, m: mk('b3 b5 f3 f5', 'line', mk('c2 e2 c6 e6', 'target')) },
      { t: 'All 8 found. Near an edge, cross out the ones that fall off.', p: { d4: 'wN' }, m: mk(D4N, 'right') },
    ],
    K3: [
      { t: 'The knight on d4 stands on a dark square.', p: { d4: 'wN' }, m: mk('d4', 'to') },
      { t: 'Every jump lands on a light square.', p: { d4: 'wN' }, m: mk(D4N, 'target') },
      { t: 'So dark to dark always takes an even number of jumps: d4 → e6 → f4.', p: { f4: 'wN' }, m: mk('d4', 'from', mk('e6', 'target', mk('f4', 'to'))) },
    ],
    K6: [
      { t: 'From a1 the knight reaches b3 and c2.', p: { a1: 'wN' }, m: mk('b3 c2', 'target') },
      { t: 'From d4 it reaches b3 and c2 as well.', p: { d4: 'wN' }, m: mk('b5 f3 f5 e2 c6 e6', 'line', mk('d4', 'to', mk('b3 c2', 'target'))) },
      { t: 'A shared square is a two-jump route: a1 → b3 → d4.', p: { d4: 'wN' }, m: mk('a1', 'from', mk('b3', 'target', mk('d4', 'to'))) },
    ],
    P2: [
      { t: 'Rook on d4 moving up. Trace one square at a time.', p: { d4: 'wR', d6: 'wP' }, m: mk('d5', 'target') },
      { t: 'Its own pawn is on d6, so it stops on d5. d6 and beyond are out.', p: { d4: 'wR', d6: 'wP' }, m: mk('d5', 'right', mk('d7 d8', 'wrong')) },
      { t: 'An enemy pawn on d6: capture it and stop there. d7 is still out.', p: { d4: 'wR', d6: 'bP' }, m: mk('d5', 'line', mk('d6', 'right', mk('d7 d8', 'wrong'))) },
    ],
    P1: [
      { t: 'A rook moves along four straight lines.', p: { d4: 'wR' }, m: mk(rays('d4', ROOK), 'line') },
      { t: 'A bishop moves along four diagonals.', p: { d4: 'wB' }, m: mk(rays('d4', BISH), 'line') },
      { t: 'A queen does both: rook plus bishop.', p: { d4: 'wQ' }, m: mk(rays('d4', ROOK.concat(BISH)), 'line') },
    ],
    P6: [
      { t: 'The white pawn on c4 runs for c8. White to move.', p: { c4: 'wP' }, m: mk('c5 c6 c7 c8', 'line') },
      { t: 'Draw its square: from c4 up to c8, across to g8, down to g4.', p: { c4: 'wP' }, m: mk('c5 c6 c7 c8 d8 e8 f8 g8 g7 g6 g5 g4 f4 e4 d4', 'sel') },
      { t: 'Black king on g4 is inside the square: it catches the pawn.', p: { c4: 'wP', g4: 'bK' }, m: mk('c5 c6 c7 c8 d8 e8 f8 g8 g7 g6 g5 f4 e4 d4', 'line', mk('g4', 'right')) },
      { t: 'Check it: White plays c5 and the square shrinks to c5–f8. The king steps to f5, inside again.', p: { c5: 'wP', f5: 'bK' }, m: mk('c6 c7 c8 d8 e8 f8 f7 f6 e5 d5', 'line', mk('f5', 'right')) },
      { t: 'On h4 it is outside: the pawn gets there first.', p: { c4: 'wP', h4: 'bK' }, m: mk('c5 c6 c7 c8 d8 e8 f8 g8 g7 g6 g5 g4 f4 e4 d4', 'line', mk('h4', 'wrong')) },
    ],
    H1: [
      { t: 'Five white pieces to remember one by one…', p: { g1: 'wK', f1: 'wR', f2: 'wP', g2: 'wP', h2: 'wP', g8: 'bK' } },
      { t: '…or one familiar unit, “White castled short”: king g1, rook f1, pawns f2, g2, h2.', p: { g1: 'wK', f1: 'wR', f2: 'wP', g2: 'wP', h2: 'wP', g8: 'bK' }, m: mk('g1 f1 f2 g2 h2', 'to') },
      { t: 'Then store only what is different: “…with the pawn on h3.”', p: { g1: 'wK', f1: 'wR', f2: 'wP', g2: 'wP', h3: 'wP', g8: 'bK' }, m: mk('h3', 'target') },
    ],
    H3: [
      { t: 'Keep a short list. White: Kg1, Rf1. Black: Kg8, Bb7.', p: { g1: 'wK', f1: 'wR', g8: 'bK', b7: 'bB' } },
      { t: 'The pieces are hidden. Say the list to yourself.', d: { g1: 'w', f1: 'w', g8: 'b', b7: 'b' } },
      { t: 'Black plays Ba8. Change one entry: Bb7 becomes Ba8. The other three stay.', d: { g1: 'w', f1: 'w', g8: 'b', a8: 'b' }, m: mk('b7', 'from', mk('a8', 'to')) },
    ],
    H4: [
      { t: 'The knight on f4 protects the bishop on d5.', p: { f4: 'wN', d5: 'wB' }, m: mk('f4', 'from', mk('d5', 'to')) },
      { t: 'Asked about d5? The link reminds you of f4, and the other way round.', p: { f4: 'wN', d5: 'wB' }, m: mk('f4 d5', 'target') },
    ],
    M2: [
      { t: 'You read: Nf3.', p: BACK, m: mk('f3', 'target') },
      { t: 'Say it in full: white knight g1 to f3.', p: BACK, m: mk('g1', 'from', mk('f3', 'to')) },
      { t: 'Done. Only the g1 knight could get there.', p: Object.assign({}, BACK, { g1: null, f3: 'wN' }), m: mk('g1', 'from', mk('f3', 'right')) },
    ],
    M5: [
      { t: 'Rxe5: the rook on e1 takes the bishop on e5.', p: { e1: 'wR', e5: 'bB', g1: 'wK', g8: 'bK' }, m: mk('e1', 'from', mk('e5', 'to')) },
      { t: 'The square it left: e1 is now empty.', p: { e5: 'wR', g1: 'wK', g8: 'bK' }, m: mk('e1', 'from') },
      { t: 'The square it reached: e5 has the rook, and the black bishop is gone.', p: { e5: 'wR', g1: 'wK', g8: 'bK' }, m: mk('e5', 'right') },
    ],
    M3: [
      { t: 'Both white knights can reach d2.', p: { b1: 'wN', f3: 'wN' }, m: mk('d2', 'target') },
      { t: 'Nbd2: the extra b names the knight on the b-file.', p: { b1: 'wN', f3: 'wN' }, m: mk('b1', 'from', mk('d2', 'to')) },
      { t: 'So b1 goes to d2. The f3 knight stays where it is.', p: { d2: 'wN', f3: 'wN' }, m: mk('b1', 'from', mk('d2', 'right')) },
    ],
  };

  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(host, id) {
    const frames = A[id]; if (!frames) return false;
    if (host._stop) host._stop();
    host.classList.add('anim');
    host.innerHTML = '<div class="board-wrap anim-board" title="Tap for the next step"></div><div class="anim-side"><p class="anim-cap" aria-live="polite"></p><div class="anim-ctl"><button type="button" class="ghost anim-pp" aria-label="Pause">❚❚</button><span class="anim-dots"></span></div></div>';
    const board = host.querySelector('.anim-board'), cap = host.querySelector('.anim-cap'), pp = host.querySelector('.anim-pp'), dots = host.querySelector('.anim-dots');
    dots.innerHTML = frames.map(function (_, i) { return '<button type="button" class="dot" aria-label="Step ' + (i + 1) + '"></button>'; }).join('');
    let i = 0, timer = null, playing = !reduce, visible = false;
    function show(k) {
      i = k; const f = frames[i], p = {};
      Object.keys(f.p || {}).forEach(function (s) { if (f.p[s]) p[s] = f.p[s]; });
      const dz = {}; Object.keys(f.d || {}).forEach(function (s) { dz[s] = f.d[s] + 'P'; });
      B.render(board, { orientation: f.o || 'white', coords: !!f.coords, pieces: p, discs: dz, marks: f.m || {} });
      Object.keys(f.l || {}).forEach(function (s) { const d = board.querySelector('[data-sq="' + s + '"]'); if (d) d.insertAdjacentHTML('beforeend', '<span class="alabel">' + f.l[s] + '</span>'); });
      cap.textContent = f.t; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
      [].forEach.call(dots.children, function (d, j) { d.classList.toggle('on', j === i); });
    }
    function delay() { return 1500 + frames[i].t.length * 35 + (i === frames.length - 1 ? 1200 : 0); }
    function tick() { clearTimeout(timer); if (!alive || !playing || !visible) return; timer = setTimeout(function () { show((i + 1) % frames.length); tick(); }, delay()); }
    function setPlay(v) { playing = v; pp.textContent = v ? '❚❚' : '▶'; pp.setAttribute('aria-label', v ? 'Pause' : 'Play'); tick(); }
    pp.addEventListener('click', function () { setPlay(!playing); });
    dots.addEventListener('click', function (e) { const d = e.target.closest('.dot'); if (!d) return; show([].indexOf.call(dots.children, d)); setPlay(false); });
    board.addEventListener('click', function () { show((i + 1) % frames.length); setPlay(false); });
    let alive = true; host._stop = function () { alive = false; playing = false; clearTimeout(timer); };
    show(0); setPlay(playing);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; tick(); }, { threshold: 0.3 }).observe(host);
    else { visible = true; tick(); }
    return true;
  }
  BC.anims = { A: A, mount: mount };
})();
