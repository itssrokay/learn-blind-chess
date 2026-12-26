/* Level 2 drills: diagonal check, knight hops, follow the moves. Registered into the drill runner. */
(function (BC) {
  const B = BC.board, C = BC.chess;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const sqOf = (f, r) => B.name(f, r);
  const fr = s => B.parse(s);

  /* ---------- shared hands-free helpers (also used by level2b.js) ---------- */
  // Square-list answers: each square heard is added; "check"/"done" submits; "clear" starts over.
  function voiceSquares(text, h) {
    const V = BC.voice, w = ' ' + String(text).toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
    if (/ (clear|reset|start over|scratch that) /.test(w)) { h.clear(); return true; }
    const sqs = V.squares(text); sqs.forEach(h.add);
    if (V.command(text) === 'next' || / (check|done|that s all|thats all|finished|submit) /.test(w)) { h.submit(); return true; }
    return sqs.length > 0;
  }
  // Piece answers: returns a choice key, 'ask' (colour needed), or null.
  function voicePiece(text, choices) {
    const p = BC.voice.piece(text); if (!p) return null;
    if (p === 'empty' || p === 'none') return choices.find(k => k === 'empty' || k === 'none') || p;
    if (p[0] === '?') { const m = choices.filter(k => k[1] === p[1]); return m.length === 1 ? m[0] : m.length ? 'ask' : 'w' + p[1]; }
    return p;
  }
  const PNAME = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
  // A move in words for speech: "White knight to f3", "Black bishop takes e5, check".
  function sayMove(m) {
    const dis = m.san && /^[KQRBN][a-h1-8]x?[a-h][1-8]/.test(m.san) ? ' from ' + m.from : '';
    return B.pieceName(m.piece) + dis + (m.captured ? ' takes ' : ' to ') + m.to + (m.san && m.san.endsWith('+') ? ', check' : '');
  }

  /* ================= Diagonal check ================= */
  function diagonalSquares(sq) {
    const { file: f, rank: r } = fr(sq), out = [];
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([df, dr]) => { let x = f + df, y = r + dr; while (x >= 0 && x < 8 && y >= 0 && y < 8) { out.push(sqOf(x, y)); x += df; y += dr; } });
    return out;
  }
  function makeDiagPair() {
    const a = B.random(), A = fr(a), diag = diagonalSquares(a);
    const roll = Math.random();
    if (roll < .5) {                          // yes: same diagonal, at least two steps apart when possible
      const far = diag.filter(s => Math.abs(fr(s).file - A.file) >= 2);
      return { a, b: pick(far.length ? far : diag), yes: true };
    }
    const same = roll < .85;                  // no: mostly same colour (the hard case), sometimes other colour
    const pool = B.all().filter(s => s !== a && !diag.includes(s) && (B.isLight(s) === B.isLight(a)) === same);
    return { a, b: pick(pool), yes: false };
  }
  function gapText(a, b) {
    const A = fr(a), Bq = fr(b), df = Math.abs(A.file - Bq.file), dr = Math.abs(A.rank - Bq.rank);
    const g = df + (df === 1 ? ' file' : ' files') + ', ' + dr + (dr === 1 ? ' rank' : ' ranks');
    if (B.isLight(a) !== B.isLight(b)) return a + ' and ' + b + ' are different colours, so never on one diagonal (' + g + ').';
    return a + ' → ' + b + ': ' + g + (df === dr ? '. Equal gaps, so same diagonal.' : '. Not equal, so not on one diagonal.');
  }
  const DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function ray(sq, [df, dr]) { const { file: f, rank: r } = fr(sq), out = []; let x = f + df, y = r + dr; while (x >= 0 && x < 8 && y >= 0 && y < 8) { out.push(sqOf(x, y)); x += df; y += dr; } return out; }
  function makeEdgeItem() {
    for (;;) {
      const a = B.random(), d = pick(DIRS), r = ray(a, d);
      if (r.length >= 2) return { kind: 'edge', a, dir: d, ray: r, end: r[r.length - 1] };
    }
  }
  const dirText = ([df, dr]) => 'toward the ' + (df > 0 ? 'h' : 'a') + '-file and rank ' + (dr > 0 ? '8' : '1');
  BC.registerType('diag', {
    level: 2,
    title: 'Diagonal check',
    blurb: 'Are two squares on the same diagonal? Some questions ask where a diagonal reaches the edge. Picture the line, don\'t count.',
    keys: 'Keys: Y or ← for yes, N or → for no. Edge questions: type the square.',
    settings: ['reveal'],
    revealLabel: 'Show the diagonals on a board after answering',
    check: { n: 12, pass: 10, note: 'Twelve questions, including edge squares, no board. Pass with 10.' },
  }, {
    ask(api) {
      const run = api.run;
      if (run.n % 4 === 3) return this.askEdge(api);
      const q = makeDiagPair(); q.kind = 'pair';
      run.dq = q; run.q = q.a + '–' + q.b;
      api.el().innerHTML =
        '<div class="prompt pair">' + q.a + '<span>·</span>' + q.b + '</div>' +
        '<div class="choices"><button type="button" class="choice yes" data-v="yes">Yes <kbd>Y</kbd></button><button type="button" class="choice no" data-v="no">No <kbd>N</kbd></button></div>' +
        '<div class="mini board-wrap" id="dmini"></div>';
      api.el().querySelectorAll('.choice').forEach(b => b.onclick = () => this.pick(api, b.dataset.v === 'yes'));
    },
    askEdge(api) {
      const run = api.run, q = makeEdgeItem();
      run.dq = q; run.q = q.a + '↗' + q.end;
      api.el().innerHTML =
        '<div class="fask">From <b>' + q.a + '</b>, follow the diagonal ' + dirText(q.dir) + '.<br>Which square does it reach at the edge?</div>' +
        '<form class="nameform" id="eform" autocomplete="off"><input id="einput" maxlength="2" placeholder="h6" aria-label="Edge square" spellcheck="false" autocapitalize="off"><button type="submit">Check</button></form>' +
        '<div class="mini board-wrap" id="dmini"></div>';
      api.$('#eform').onsubmit = e => { e.preventDefault(); this.edge(api); };
      api.$('#einput').focus();
    },
    edge(api) {
      if (api.busy) return;
      const q = api.run.dq, i = api.$('#einput'), v = i.value.trim().toLowerCase();
      if (!B.parse(v)) { i.classList.add('shake'); setTimeout(() => i.classList.remove('shake'), 300); return; }
      i.disabled = true;
      const ok = v === q.end, marks = {};
      q.ray.forEach(s => marks[s] = 'line'); marks[q.a] = 'target'; marks[q.end] = 'right';
      if (!ok) marks[v] = 'wrong';
      const m = api.$('#dmini'); B.render(m, { orientation: 'white', coords: true, marks }); m.classList.add('visible');
      const n = q.ray.length;
      api.answer(ok, 'the diagonal from ' + q.a + ' ends on ' + q.end + ' (' + n + ' steps: ' + n + ' files and ' + n + ' ranks)', { okDelay: 1100, badDelay: 2600, missLabel: q.a + '→' + q.end });
    },
    pick(api, said) {
      if (api.busy || api.run.dq.kind !== 'pair') return;
      const q = api.run.dq, ok = said === q.yes;
      api.el().querySelectorAll('.choice').forEach(b => b.classList.toggle('picked', (b.dataset.v === 'yes') === said));
      if (!ok || api.S.reveal) {
        const marks = {}; diagonalSquares(q.a).forEach(s => marks[s] = 'line');
        marks[q.a] = 'target'; marks[q.b] = (marks[q.b] ? 'line ' : '') + (q.yes ? 'right' : 'wrong');
        const m = api.$('#dmini'); B.render(m, { orientation: 'white', coords: true, marks }); m.classList.add('visible');
      }
      const why = gapText(q.a, q.b);
      if (ok) api.$('#feedback').dataset.why = why;
      api.answer(ok, why, { okDelay: 900, badDelay: 2800, okText: 'Right. ' + (api.S.reveal ? why : '') });
    },
    spoken(api) {
      const q = api.run.dq;
      return q.kind === 'edge' ? 'From ' + q.a + ', follow the diagonal ' + dirText(q.dir) + '. Which edge square?' : q.a + ' and ' + q.b + '. Same diagonal?';
    },
    voice(text, api) {
      const q = api.run.dq, V = BC.voice;
      if (q.kind === 'edge') { const sq = V.square(text); if (!sq) return false; api.$('#einput').value = sq; this.edge(api); return true; }
      const yn = V.yesno(text); if (yn === null) return false; this.pick(api, yn); return true;
    },
    onKey(e, api) {
      if (api.run.dq && api.run.dq.kind === 'edge') return;
      const k = e.key.toLowerCase();
      if (k === 'y' || e.key === 'ArrowLeft') this.pick(api, true);
      if (k === 'n' || e.key === 'ArrowRight') this.pick(api, false);
    },
  });

  /* ================= Knight hops ================= */
  function knightTargets(sq) { return C.attacks({ [sq]: 'wN' }, sq).sort(); }
  // Rotate corner → edge → centre so every round covers the squares people slip on.
  const CORNERS = ['a1', 'a8', 'h1', 'h8'];
  const EDGES = B.all().filter(s => (/[ah]/.test(s[0]) || /[18]/.test(s[1])) && !CORNERS.includes(s));
  const CENTRE = B.all().filter(s => /[c-f]/.test(s[0]) && /[3-6]/.test(s[1]));
  const knightStart = n => pick([CORNERS, EDGES, CENTRE][n % 3]);
  BC.registerType('knight', {
    level: 2,
    title: 'Knight hops',
    blurb: 'A knight stands on a square. Mark every square it can jump to, then check.',
    keys: 'Tap squares, then Check (Enter). In "type" mode, type the squares, e.g. e2 f3 h3.',
    settings: ['coords', 'orientation'],
    selects: [{ key: 'knightMode', label: 'How you answer', hint: 'Typing with no board is the blind version',
      options: [['tap', 'Tap squares on the board'], ['type', 'Type squares, no board']] }],
    defaults: { knightMode: 'tap' },
    check: { n: 6, pass: 5, force: { knightMode: 'type' }, note: 'Six knights (corners, edges, centre), typed with no board. Every square right, no extras. Pass with 5.' },
  }, {
    ask(api) {
      const run = api.run, S = api.S;
      run.orient = S.orientation === 'random' ? (Math.random() < .5 ? 'white' : 'black') : S.orientation;
      run.q = knightStart(run.n); run.sel = new Set(); run.kt = knightTargets(run.q);
      const typed = S.knightMode === 'type';
      api.el().innerHTML =
        '<div class="prompt small">Knight on ' + run.q + '</div>' +
        (S.orientation === 'random' && !typed ? '<div class="side-tag">' + (run.orient === 'white' ? 'White' : 'Black') + ' at the bottom</div>' : '') +
        '<div class="board-wrap" id="kbd"' + (typed ? ' hidden' : '') + '></div>' +
        '<form class="nameform wide" id="kform" autocomplete="off">' +
        (typed ? '<input id="kinput" placeholder="e.g. e2 f3 h3" aria-label="Knight squares" spellcheck="false" autocapitalize="off">' : '<span class="muted" id="kcount">0 marked</span>') +
        '<button type="submit" class="primary">Check <kbd>Enter</kbd></button></form>';
      const bd = api.$('#kbd');
      B.render(bd, { orientation: run.orient, coords: S.coords, pieces: { [run.q]: 'wN' }, onClick: sq => this.toggle(api, sq) });
      api.$('#kform').onsubmit = e => { e.preventDefault(); this.check(api); };
      if (typed) api.$('#kinput').focus();
    },
    toggle(api, sq) {
      const run = api.run; if (api.busy || sq === run.q) return;
      run.sel.has(sq) ? run.sel.delete(sq) : run.sel.add(sq);
      api.$('#kbd [data-sq="' + sq + '"]').classList.toggle('sel', run.sel.has(sq));
      api.$('#kcount').textContent = run.sel.size + ' marked';
    },
    check(api) {
      const run = api.run; if (api.busy) return;
      let sel = run.sel;
      if (api.S.knightMode === 'type') {
        const v = api.$('#kinput').value.toLowerCase().match(/[a-h][1-8]/g) || [];
        if (!v.length) { const i = api.$('#kinput'); i.classList.add('shake'); setTimeout(() => i.classList.remove('shake'), 300); return; }
        sel = new Set(v); api.$('#kinput').disabled = true;
      }
      const want = new Set(run.kt);
      const wrong = [...sel].filter(s => !want.has(s)), missed = run.kt.filter(s => !sel.has(s));
      const ok = !wrong.length && !missed.length;
      const marks = {}; run.kt.forEach(s => marks[s] = sel.has(s) ? 'right' : 'missed'); wrong.forEach(s => marks[s] = 'wrong');
      const bd = api.$('#kbd'); bd.hidden = false;
      B.render(bd, { orientation: run.orient, coords: true, pieces: { [run.q]: 'wN' }, marks });
      const parts = [];
      if (missed.length) parts.push('missed ' + missed.join(' '));
      if (wrong.length) parts.push(wrong.join(' ') + (wrong.length > 1 ? ' are' : ' is') + ' not a knight jump');
      api.answer(ok, parts.join('; ') + '. All ' + run.kt.length + ': ' + run.kt.join(' '), { okDelay: 900, manual: !ok });
    },
    onKey(e, api) { if (e.key === 'Enter' && api.S.knightMode !== 'type' && e.target.type !== 'submit') { e.preventDefault(); this.check(api); } },
    spoken(api) { return 'Knight on ' + api.run.q + '. Say every square it reaches, then say check.'; },
    voice(text, api) {
      const run = api.run, typed = api.S.knightMode === 'type';
      return voiceSquares(text, {
        add: sq => {
          if (sq === run.q) return;
          if (typed) { const i = api.$('#kinput'); const have = i.value.toLowerCase().match(/[a-h][1-8]/g) || []; if (!have.includes(sq)) i.value = (i.value.trim() + ' ' + sq).trim(); }
          else if (!run.sel.has(sq)) this.toggle(api, sq);
        },
        clear: () => { if (typed) api.$('#kinput').value = ''; else [...run.sel].forEach(sq => this.toggle(api, sq)); },
        submit: () => this.check(api),
      });
    },
  });

  /* ================= Follow the moves ================= */
  const POOL = ['N', 'B', 'R', 'Q', 'P', 'P', 'N', 'B', 'R'];
  function randomPosition(total) {
    for (let tries = 0; tries < 500; tries++) {
      const pos = {};
      const wk = B.random(); pos[wk] = 'wK';
      let bk; do { bk = B.random(); } while (pos[bk] || Math.max(Math.abs(fr(bk).file - fr(wk).file), Math.abs(fr(bk).rank - fr(wk).rank)) < 2);
      pos[bk] = 'bK';
      for (let i = 2; i < total; i++) {
        const c = i % 2 === 0 ? 'w' : 'b', t = pick(POOL);
        let s, n = 0;
        do { s = B.random(); n++; } while ((pos[s] || (t === 'P' && (c === 'w' ? fr(s).rank < 1 || fr(s).rank > 5 : fr(s).rank < 2 || fr(s).rank > 6))) && n < 100);
        if (!pos[s]) pos[s] = c + t;
      }
      if (!C.inCheck(pos, 'w') && !C.inCheck(pos, 'b')) return pos;
    }
    return { e1: 'wK', e8: 'bK', d4: 'wN', f6: 'bB' };
  }
  function makeSequence(total, plies, want) {
    for (let tries = 0; tries < 200; tries++) {
      const start = randomPosition(total);
      let pos = start, side = 'w'; const moves = [];
      for (let i = 0; i < plies; i++) {
        const legal = C.legalMoves(pos, side).filter(m => m.piece[1] !== 'K' || Math.random() < .3);
        if (!legal.length) break;
        const caps = legal.filter(m => m.captured);
        const m = caps.length && (want === 'capture' ? i === plies - 1 || Math.random() < .5 : want !== 'quiet' && Math.random() < .4) ? pick(caps) : pick(want === 'quiet' ? legal.filter(x => !x.captured).concat(legal.filter(x => !x.captured).length ? [] : legal) : legal);
        m.san = C.san(pos, m); moves.push(m);
        pos = C.apply(pos, m); side = C.other(side);
      }
      if (moves.length !== plies) continue;
      const caps = moves.filter(m => m.captured).length;
      if (want === 'capture' && !caps && tries < 150) continue;
      if (want === 'quiet' && caps && tries < 150) continue;
      return { start, end: pos, moves };
    }
    return makeSequence(total, plies);
  }
  function chooseQuestion(seq) {
    const touched = new Set(); seq.moves.forEach(m => { touched.add(m.from); touched.add(m.to); });
    const still = Object.keys(seq.end).filter(s => !touched.has(s) && seq.end[s][1] !== 'K');
    // Skip the square the last move landed on when there is a choice: the move itself gives that answer away.
    const lastTo = seq.moves[seq.moves.length - 1].to, opts = touched.size > 2 ? [...touched].filter(s => s !== lastTo) : [...touched]; if (still.length && Math.random() < .25) opts.push(pick(still));
    const sq = pick(opts);
    return { sq, answer: seq.end[sq] || 'empty' };
  }
  function moveText(moves) {
    return moves.map((m, i) => (i % 2 === 0 ? '<span class="mn">' + (i / 2 + 1) + '.</span>' : '') + '<span class="mv">' + m.san + '</span>').join(' ');
  }
  BC.registerType('follow', {
    level: 2,
    title: 'Follow the moves',
    blurb: 'Study a few pieces. The board hides, a few moves are played, and you say what is on a square now.',
    keys: 'Space or Enter when ready; then click an answer or press its number.',
    settings: ['coords'],
    selects: [
      { key: 'plies', label: 'Moves to follow', hint: 'Half-moves, White first', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['6', '6']] },
      { key: 'pieces', label: 'Pieces on the board', hint: 'Including both kings', options: [['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['8', '8']] },
      { key: 'study', label: 'Study time', hint: 'Time to see the position', options: [['3', '3 seconds'], ['5', '5 seconds'], ['10', '10 seconds'], ['0', 'Until I press Ready']] },
      { key: 'hidden', label: 'While moves are shown', hint: 'No board is fully blind', options: [['grid', 'Show an empty board'], ['none', 'Show no board']] },
      { key: 'vanish', label: 'Moves while you answer', hint: 'Hidden tests your memory. On screen tests your reading', options: [['on', 'Hidden'], ['off', 'Stay on screen']] },
    ],
    defaults: { plies: '2', pieces: '5', study: '10', hidden: 'grid', vanish: 'on', coords: true },
    check: { n: 10, pass: 8, force: { plies: '3', pieces: '6', study: '10', hidden: 'grid', vanish: 'on' }, note: 'Ten positions of six pieces, three moves each. The moves disappear before the question. Pass with 8.' },
  }, {
    ask(api) {
      const run = api.run, S = api.S;
      const seq = makeSequence(Number(S.pieces), Number(S.plies), run.n % 2 === 0 ? 'capture' : 'quiet');
      const cap = seq.moves.filter(m => m.captured).pop();
      // Capture items ask two things: what stands on the capture square now, and which piece left the board.
      const q = chooseQuestion(seq); if (cap) { q.victim = cap.captured; q.vsq = cap.to; }
      run.seq = seq; run.fq = q; run.q = q.sq; run.phase = 'study';
      api.el().classList.remove('qmode');
      api.el().innerHTML =
        '<div class="phase" id="fphase">Memorise the position · White to move</div>' +
        '<div class="board-wrap" id="fbd"></div>' +
        '<div class="studybar" id="fbar"><i></i></div>' +
        '<button type="button" class="primary" id="fready">Ready <kbd>Space</kbd></button>' +
        '<div id="fq" hidden></div>';
      B.render(api.$('#fbd'), { orientation: 'white', coords: S.coords, pieces: seq.start });
      api.$('#fready').onclick = () => this.hide(api);
      const secs = Number(S.study);
      if (secs > 0) {
        const bar = api.$('#fbar i'); bar.style.transition = 'none'; bar.style.width = '100%';
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = 'width ' + secs + 's linear'; bar.style.width = '0%'; }));
        const r = run; run.studyTimer = setTimeout(() => { if (api.run === r) this.hide(api); }, secs * 1000);
      } else api.$('#fbar').hidden = true;
    },
    hide(api) {
      const run = api.run, S = api.S; if (run.phase !== 'study') return;
      clearTimeout(run.studyTimer); run.phase = 'moves';
      api.$('#fready').hidden = true; api.$('#fbar').hidden = true;
      api.el().classList.add('qmode');
      const bd = api.$('#fbd');
      if (S.hidden === 'grid') B.render(bd, { orientation: 'white', coords: S.coords, }); else bd.hidden = true;
      api.$('#fphase').textContent = 'The board is hidden. These moves are played:';
      const fq = api.$('#fq'); fq.hidden = false;
      const hide = S.vanish !== 'off';
      fq.innerHTML = '<div class="moves" id="fmoves">' + moveText(run.seq.moves) + '</div><div id="fstep">' + (hide ? '<button type="button" class="primary" id="fgot">Ask me <kbd>Space</kbd></button>' : '') + '</div>';
      if (api.voice) BC.voice.say(run.seq.moves.map(sayMove).join('. ') + '.' + (hide ? ' Say ready.' : ''));
      if (hide) { api.$('#fgot').onclick = () => this.question(api); fq.scrollIntoView({ block: 'nearest' }); } else this.question(api);
    },
    question(api) {
      const run = api.run, S = api.S; if (run.phase !== 'moves') return;
      run.phase = 'question'; run.step = 1; run.choices = this.kinds(run.seq.start).concat('empty');
      if (S.vanish !== 'off') { api.$('#fmoves').hidden = true; api.$('#fphase').textContent = 'The board and the moves are hidden:'; }
      if (S.hidden === 'grid') B.render(api.$('#fbd'), { orientation: 'white', coords: S.coords, marks: { [run.fq.sq]: 'target' } });
      this.renderStep(api);
      if (api.voice) BC.voice.say('What is on ' + run.fq.sq + ' now?');
    },
    kinds(pos) {
      return [...new Set(Object.values(pos))].sort((a, b) => (a[0] === b[0] ? 'KQRBNP'.indexOf(a[1]) - 'KQRBNP'.indexOf(b[1]) : a[0] === 'w' ? -1 : 1));
    },
    renderStep(api) {
      const run = api.run, two = !!run.fq.victim;
      if (run.step === 2) run.choices = 'QRBNP'.split('').map(t => run.fq.victim[0] + t);
      const ask = run.step === 1 ? 'What is on <b>' + run.fq.sq + '</b> now?' : 'What was ' + (run.seq.moves.filter(m => m.captured && m.to === run.fq.vsq).length > 1 ? 'last ' : '') + 'taken on <b>' + run.fq.vsq + '</b>?';
      api.$('#fstep').innerHTML = (two ? '<div class="stepno">Question ' + run.step + ' of 2</div>' : '') +
        '<div class="fask">' + ask + '</div>' +
        '<div class="pchoices">' + run.choices.map((k, i) => '<button type="button" data-k="' + k + '"><kbd>' + (i + 1) + '</kbd>' +
          (k === 'empty' ? '<span class="pc-empty">∅</span> Empty' : k === 'none' ? '<span class="pc-empty">∅</span> None' : B.pieceHTML(k) + ' ' + B.pieceName(k)) + '</button>').join('') + '</div>';
      api.$('#fstep').querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.pick(api, b.dataset.k));
    },
    pick(api, k) {
      const run = api.run; if (api.busy || run.phase !== 'question') return;
      if (run.step === 1) {
        run.a1 = k;
        if (run.fq.victim) { run.step = 2; this.renderStep(api); if (api.voice) BC.voice.say('What was taken on ' + run.fq.vsq + '?'); return; }   // hold all feedback until both answers are in
      } else run.a2 = k;
      run.phase = 'feedback';
      const ok1 = run.a1 === run.fq.answer, ok2 = !run.fq.victim || run.a2 === run.fq.victim, ok = ok1 && ok2;
      const marks = {};
      run.seq.moves.forEach(m => { marks[m.from] = 'from'; marks[m.to] = 'to'; });
      marks[run.fq.sq] = (marks[run.fq.sq] ? marks[run.fq.sq] + ' ' : '') + (ok1 ? 'right' : 'wrong');
      const bd = api.$('#fbd'); bd.hidden = false;
      B.render(bd, { orientation: 'white', coords: true, pieces: run.seq.end, marks });
      api.$('#fphase').textContent = 'The position now. Dashed = where a piece left, solid = where it landed.';
      // One summary covers every change: origin emptied, destination filled, piece removed.
      const lines = run.seq.moves.map(m => '<li>' + B.pieceName(m.piece) + ' ' + m.from + ' → ' + m.to + (m.captured ? ', took the ' + B.pieceName(m.captured).toLowerCase() : '') + '</li>').join('');
      const desc = p => p === 'empty' ? 'empty' : p === 'none' ? 'none' : B.pieceName(p).toLowerCase();
      api.$('#fstep').innerHTML = '<ul class="changes">' + lines + '</ul>' +
        '<div class="verdicts"><span class="' + (ok1 ? 'v-ok' : 'v-bad') + '">' + (ok1 ? '✓' : '✕') + ' ' + run.fq.sq + ': ' + desc(run.fq.answer) + (ok1 ? '' : ' (you said ' + desc(run.a1) + ')') + '</span>' +
        (run.fq.victim ? '<span class="' + (ok2 ? 'v-ok' : 'v-bad') + '">' + (ok2 ? '✓' : '✕') + ' Taken on ' + run.fq.vsq + ': ' + desc(run.fq.victim) + (ok2 ? '' : ' (you said ' + desc(run.a2) + ')') + '</span>' : '') + '</div>';
      const ans = run.fq.answer === 'empty' ? 'empty' : 'the ' + B.pieceName(run.fq.answer).toLowerCase();
      api.answer(ok, run.fq.sq + ' has ' + ans + (run.fq.victim ? ', and the ' + desc(run.fq.victim) + ' left the board' : ''), { manual: true, missLabel: run.fq.sq });
    },
    onKey(e, api) {
      const run = api.run;
      if (run.phase === 'study' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.hide(api); return; }
      if (run.phase === 'moves' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.question(api); return; }
      if (run.phase === 'question' && /^[1-9]$/.test(e.key)) { const k = run.choices[Number(e.key) - 1]; if (k) this.pick(api, k); }
    },
    spoken(api) {
      const run = api.run;
      if (run.phase === 'study') return 'Memorise the position. Say ready when you are done.';
      if (run.phase === 'question') return (api.S.vanish === 'off' ? run.seq.moves.map(sayMove).join('. ') + '. ' : '') + (run.step === 2 ? 'What was taken on ' + run.fq.vsq + '?' : 'What is on ' + run.fq.sq + ' now?');
      if (run.phase === 'moves') return run.seq.moves.map(sayMove).join('. ') + '. Say ready.';
      return '';
    },
    voice(text, api) {
      const run = api.run;
      if (run.phase === 'study') { if (BC.voice.command(text) === 'next' || /\bready\b/i.test(text)) { this.hide(api); return true; } return false; }
      if (run.phase === 'moves') { if (BC.voice.command(text) === 'next' || /\bready\b/i.test(text)) { this.question(api); return true; } return false; }
      if (run.phase !== 'question') return false;
      const k = voicePiece(text, run.choices);
      if (!k) return false;
      if (k === 'ask') { BC.voice.say('White or black?'); return true; }
      this.pick(api, k); return true;
    },
  });
  BC.l2 = { randomPosition, makeSequence, moveText, voiceSquares, voicePiece, sayMove };
})(window.BC = window.BC || {});
