/* A small, beatable chess opponent built on chess.js (global Chess).
   Alpha-beta search with captures searched first, material + piece-square evaluation,
   and noise on weaker levels so it makes human-looking mistakes. */
(function (BC) {
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  // Piece-square tables from White's point of view, rank 8 first (index 0 = a8).
  const PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    ke: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
  };
  // Score from White's side.
  function evaluate(game) {
    const b = game.board(); let s = 0, heavy = 0;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && (p.type === 'q' || p.type === 'r')) heavy++; }
    const endgame = heavy <= 2;
    let wk = null, bk = null;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const p = b[r][f]; if (!p) continue;
      const t = p.type === 'k' && endgame ? 'ke' : p.type;
      const idx = p.color === 'w' ? r * 8 + f : (7 - r) * 8 + f;
      const v = VAL[p.type] + PST[t][idx];
      s += p.color === 'w' ? v : -v;
      if (p.type === 'k') (p.color === 'w' ? (wk = [r, f]) : (bk = [r, f]));
    }
    // Mating help: when ahead, push the enemy king to the edge and bring our king close.
    if (endgame && wk && bk && Math.abs(s) > 300) {
      const loser = s > 0 ? bk : wk;
      const edge = Math.max(3 - loser[0], loser[0] - 4) + Math.max(3 - loser[1], loser[1] - 4);
      const dist = Math.abs(wk[0] - bk[0]) + Math.abs(wk[1] - bk[1]);
      const bonus = 10 * edge + 4 * (14 - dist);
      s += s > 0 ? bonus : -bonus;
    }
    return s;
  }
  const MATE = 100000;
  function order(moves) {
    return moves.sort((a, b) => (b.captured ? VAL[b.captured] * 10 - VAL[b.piece] : 0) + (b.promotion ? 800 : 0) - ((a.captured ? VAL[a.captured] * 10 - VAL[a.piece] : 0) + (a.promotion ? 800 : 0)));
  }
  function search(game, depth, alpha, beta, ply, ctx) {
    if (++ctx.nodes % 16 === 0 && performance.now() > ctx.deadline) ctx.stop = true;
    if (ctx.stop) return 0;
    const sign = game.turn() === 'w' ? 1 : -1;
    const moves = game.moves({ verbose: true });
    if (!moves.length) return game.in_check() ? -MATE + ply : 0;
    if (game.insufficient_material() || (ply > 0 && game.in_threefold_repetition())) return 0;
    if (depth <= 0) {                        // quiescence: only captures
      const stand = sign * evaluate(game);
      if (stand >= beta) return stand;
      if (stand > alpha) alpha = stand;
      if (depth <= -ctx.quiet) return stand;
      for (const m of order(moves.filter(m => m.captured))) {
        game.move(m); const v = -search(game, depth - 1, -beta, -alpha, ply + 1, ctx); game.undo();
        if (ctx.stop) return 0;
        if (v >= beta) return v; if (v > alpha) alpha = v;
      }
      return alpha;
    }
    let best = -Infinity;
    for (const m of order(moves)) {
      game.move(m); const v = -search(game, depth - 1, -beta, -alpha, ply + 1, ctx); game.undo();
      if (ctx.stop) return 0;
      if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
    }
    return best;
  }
  // Level 0..5. quiet = how many captures deep it looks after the main search. ms = longest think.
  const LEVELS = { 0: { depth: 1, noise: 600, quiet: 0, ms: 300 }, 1: { depth: 1, noise: 380, quiet: 1, ms: 600 }, 2: { depth: 1, noise: 90, quiet: 2, ms: 900 }, 3: { depth: 2, noise: 40, quiet: 4, ms: 1500 }, 4: { depth: 3, noise: 15, quiet: 6, ms: 1800 }, 5: { depth: 4, noise: 0, quiet: 8, ms: 2500 } };
  function choose(game, level) {
    const L = LEVELS[level] || LEVELS[3];
    const ctx = { nodes: 0, deadline: performance.now() + L.ms, stop: false, quiet: L.quiet };
    const moves = order(game.moves({ verbose: true }));
    if (!moves.length) return null;
    // Start from the plain value of each move, so there is a sane choice even if no search finishes.
    const sign = game.turn() === 'w' ? 1 : -1;
    let scored = moves.map(m => { game.move(m); const v = game.in_checkmate() ? MATE - 1 : sign * evaluate(game); game.undo(); return { m, v }; }).sort((a, b) => b.v - a.v);
    for (let d = 1; d <= L.depth; d++) {        // iterative deepening; keep last complete result
      const res = [];
      for (const s of scored) {
        game.move(s.m); const v = -search(game, d - 1, -MATE - 1, MATE + 1, 1, ctx); game.undo();
        if (ctx.stop) break; res.push({ m: s.m, v });
      }
      // Out of time: keep what was searched if the previous best was among it; the rest stay behind in their old order.
      if (!ctx.stop && res.some(r => r.v > MATE - 50)) { scored = res.sort((a, b) => b.v - a.v); break; }
      if (ctx.stop) { if (d > 1 && res.length) scored = res.sort((a, b) => b.v - a.v).concat(scored.filter(s => !res.some(r => r.m === s.m)).map(s => ({ m: s.m, v: -MATE }))); break; }
      scored = res.sort((a, b) => b.v - a.v);
    }
    // Noise makes weaker levels miss things, but never skip a mate in one.
    if (scored[0].v > MATE - 50) return scored[0].m;
    const noisy = scored.map(s => ({ m: s.m, v: s.v + (Math.random() * 2 - 1) * L.noise }));
    noisy.sort((a, b) => b.v - a.v);
    return noisy[0].m;
  }
  /* Think in a worker so the page never freezes; fall back to this thread where workers are blocked (pages opened as files). */
  let worker = null, dead = false, nextId = 0; const waiting = {};
  const src = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  function chooseAsync(game, level) {
    const here = () => new Promise(r => setTimeout(() => r(choose(game, level)), 30));
    if (dead || !src || location.protocol === 'file:' || typeof Worker === 'undefined') return here();
    try { if (!worker) { worker = new Worker(src.replace(/bot\.js.*$/, 'bot-worker.js')); worker.onmessage = e => { const f = waiting[e.data.id]; delete waiting[e.data.id]; if (f) f(e.data.move); }; worker.onerror = () => { dead = true; Object.keys(waiting).forEach(k => { const f = waiting[k]; delete waiting[k]; f(null); }); }; } } catch (e) { dead = true; return here(); }
    // The move list lets the worker see repetitions; a FEN start covers the mate drills.
    const moves = game.history({ verbose: true }).map(m => ({ from: m.from, to: m.to, promotion: m.promotion }));
    let n = moves.length; const played = []; while (n--) played.unshift(game.undo()); const start = game.fen(); played.forEach(m => game.move(m));
    const id = ++nextId;
    return new Promise(r => { waiting[id] = r; worker.postMessage({ id, start, moves, level }); }).then(m => m ? game.moves({ verbose: true }).find(x => x.from === m.from && x.to === m.to && x.promotion === m.promotion) || here() : here());
  }
  BC.bot = { choose, chooseAsync, evaluate, LEVELS };
})(self.BC = self.BC || {});
