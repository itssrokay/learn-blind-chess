/* Tiny move generator for sparse drill positions. pos = { e4: 'wN', ... }.
   No castling, en passant or promotion (drills keep pawns away from the last rank). */
(function (BC) {
  const B = BC.board;
  const STEP = {
    N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]],
    K: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]],
  };
  const SLIDE = { B: [[1, 1], [1, -1], [-1, 1], [-1, -1]], R: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
  SLIDE.Q = SLIDE.B.concat(SLIDE.R);
  const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;

  // Squares a piece on sq attacks (a slide stops at the first piece, which is included).
  function attacks(pos, sq) {
    const p = pos[sq], { file: f, rank: r } = B.parse(sq), out = [];
    const t = p[1];
    if (t === 'P') { const d = p[0] === 'w' ? 1 : -1; [-1, 1].forEach(df => on(f + df, r + d) && out.push(B.name(f + df, r + d))); }
    else if (STEP[t]) STEP[t].forEach(([df, dr]) => on(f + df, r + dr) && out.push(B.name(f + df, r + dr)));
    else SLIDE[t].forEach(([df, dr]) => {
      let x = f + df, y = r + dr;
      while (on(x, y)) { const s = B.name(x, y); out.push(s); if (pos[s]) break; x += df; y += dr; }
    });
    return out;
  }
  function kingSq(pos, c) { return Object.keys(pos).find(s => pos[s] === c + 'K'); }
  function attacked(pos, sq, by) { return Object.keys(pos).some(s => pos[s][0] === by && attacks(pos, s).includes(sq)); }
  const other = c => (c === 'w' ? 'b' : 'w');
  function inCheck(pos, c) { const k = kingSq(pos, c); return !!k && attacked(pos, k, other(c)); }

  function pseudo(pos, sq) {
    const p = pos[sq], c = p[0], { file: f, rank: r } = B.parse(sq), out = [];
    if (p[1] === 'P') {
      const d = c === 'w' ? 1 : -1, start = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0;
      if (r + d !== last) {
        const one = on(f, r + d) && B.name(f, r + d);
        if (one && !pos[one]) { out.push(one); const two = B.name(f, r + 2 * d); if (r === start && !pos[two]) out.push(two); }
        [-1, 1].forEach(df => { if (on(f + df, r + d)) { const s = B.name(f + df, r + d); if (pos[s] && pos[s][0] !== c) out.push(s); } });
      }
    } else attacks(pos, sq).forEach(s => { if (!pos[s] || pos[s][0] !== c) out.push(s); });
    return out.filter(s => !pos[s] || pos[s][1] !== 'K');
  }
  function apply(pos, m) { const n = Object.assign({}, pos); delete n[m.from]; n[m.to] = pos[m.from]; return n; }
  function legalMoves(pos, c) {
    const out = [];
    Object.keys(pos).forEach(sq => {
      if (pos[sq][0] !== c) return;
      pseudo(pos, sq).forEach(to => {
        const m = { from: sq, to, piece: pos[sq], captured: pos[to] || null };
        if (!inCheck(apply(pos, m), c)) out.push(m);
      });
    });
    return out;
  }
  // Short algebraic notation, with + for check. Disambiguates by file, then rank.
  function san(pos, m) {
    const t = m.piece[1], x = m.captured ? 'x' : '';
    let s;
    if (t === 'P') s = (x ? m.from[0] : '') + x + m.to;
    else {
      const rivals = legalMoves(pos, m.piece[0]).filter(o => o.to === m.to && o.piece === m.piece && o.from !== m.from);
      let dis = '';
      if (rivals.length) dis = rivals.some(o => o.from[0] === m.from[0]) ? (rivals.some(o => o.from[1] === m.from[1]) ? m.from : m.from[1]) : m.from[0];
      s = t + dis + x + m.to;
    }
    const after = apply(pos, m);
    return s + (inCheck(after, other(m.piece[0])) ? '+' : '');
  }
  BC.chess = { attacks, attacked, inCheck, legalMoves, apply, san, other, kingSq };
})(window.BC = window.BC || {});
