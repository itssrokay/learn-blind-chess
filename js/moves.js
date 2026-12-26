/* One reader for every typed move on the site.
   BC.moves.parse(game, text) → { move } | { ambiguous: [moves], piece, to } | { illegal: 'check'|'blocked', piece, to } | { unreadable: true }
   Accepts e4, E4, Nf3, nf3, N f3, Ngf3, N1f3, exd5, ed5, e2e4, e2-e4, bc4 (pawn first, then bishop), O-O, 0-0, Kg1 for castling, a8=Q, a8Q, a8(Q). */
(function (BC) {
  const uniqFrom = l => [...new Set(l.map(m => m.from))];
  function read(text) {
    const raw = String(text).trim().replace(/e\.?\s*p\.?\s*$/i, '').replace(/[\s.,;!?+#()=:-]/g, '');
    if (/^[o0]{3}$/i.test(raw)) return [{ castle: 'O-O-O' }];
    if (/^[o0]{2}$/i.test(raw)) return [{ castle: 'O-O' }];
    const out = [];
    const add = (piece, rest) => { const m = /^([a-h])?([1-8])?x?([a-h][1-8])([qrbn])?$/.exec(rest); if (m) out.push({ piece, file: m[1], rank: m[2], to: m[3], promo: m[4] }); };
    const low = raw.toLowerCase(), c = low[0];
    if ('kqrnp'.includes(c)) add(c, low.slice(1));
    else if (c === 'b') { if (raw[0] === 'B') { add('b', low.slice(1)); add('p', low); } else { add('p', low); add('b', low.slice(1)); } }
    else add('p', low);
    const sq = /^([a-h][1-8])x?([a-h][1-8])([qrbn])?$/.exec(low); if (sq) out.unshift({ piece: null, file: sq[1][0], rank: sq[1][1], to: sq[2], promo: sq[3] });
    return out;
  }
  const fits = r => m => (!r.piece || m.piece === r.piece) && m.to === r.to && (!r.file || m.from[0] === r.file) && (!r.rank || m.from[1] === r.rank) && (!m.promotion || m.promotion === (r.promo || 'q')) &&
    !(r.piece === 'k' && /[kq]/.test(m.flags)) &&
    !(r.piece === 'p' && r.file && !r.rank && r.file === r.to[0]) && !(r.promo && m.piece !== 'p');   // "bb5" is a bishop, not a pawn push
  const bare = m => m.san.replace(/[+#]/g, '');
  function parse(game, text) {
    const all = game.moves({ verbose: true }), reads = read(text);
    if (!reads.length) return { unreadable: true };
    if (reads[0].castle) { const m = all.find(x => bare(x) === reads[0].castle); return m ? { move: m } : { illegal: 'castle' }; }
    for (const r of reads) {
      const l = all.filter(fits(r));
      if (l.length === 1) return { move: l[0] };
      if (l.length > 1) return uniqFrom(l).length > 1 ? { ambiguous: l, piece: l[0].piece, to: r.to } : { move: l[0] };
      if (r.piece === 'k' && /^[gc][18]$/.test(r.to)) { const m = all.find(x => bare(x) === (r.to[0] === 'g' ? 'O-O' : 'O-O-O')); if (m) return { move: m }; }
    }
    const pseudo = game.moves({ verbose: true, legal: false }), r = reads.find(x => pseudo.some(fits(x)));
    return { illegal: r ? 'check' : 'blocked', piece: (r || reads[0]).piece || 'p', to: (r || reads[0]).to };
  }
  BC.moves = { parse, read };
})(window.BC = window.BC || {});
