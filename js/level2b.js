/* Level 2, part two (v08): Piece reach, Flash position, Stale board. Registered into the drill runner.
   Uses the shared helpers from level2.js (BC.l2) and the move generator in chess.js. */
(function (BC) {
  const B = BC.board, C = BC.chess, L = BC.l2;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shake = el => { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 300); };
  const lower = p => p === 'empty' ? 'empty' : p === 'none' ? 'none' : B.pieceName(p).toLowerCase();
  const ORDER = 'KQRBNP';
  const kinds = pos => [...new Set(Object.values(pos))].sort((a, b) => (a[0] === b[0] ? ORDER.indexOf(a[1]) - ORDER.indexOf(b[1]) : a[0] === 'w' ? -1 : 1));
  const posText = pos => Object.keys(pos).sort((a, b) => (pos[a][0] === pos[b][0] ? ORDER.indexOf(pos[a][1]) - ORDER.indexOf(pos[b][1]) : pos[a][0] === 'w' ? -1 : 1))
    .map(s => '<span class="pt">' + B.pieceHTML(pos[s]) + B.pieceName(pos[s]) + ' <b>' + s + '</b></span>').join('');
  const sayPos = pos => Object.keys(pos).map(s => B.pieceName(pos[s]) + ' on ' + s).join(', ');
  function choicesHTML(choices) {
    return '<div class="pchoices">' + choices.map((k, i) => '<button type="button" data-k="' + k + '"><kbd>' + (i + 1) + '</kbd>' +
      (k === 'empty' ? '<span class="pc-empty">∅</span> Empty' : B.pieceHTML(k) + ' ' + B.pieceName(k)) + '</button>').join('') + '</div>';
  }
  // A timer that does nothing if the round has moved on.
  function later(api, fn, ms) { const r = api.run, q = r.n; return setTimeout(() => { if (api.run === r && !r.finished && r.n === q) fn(); }, ms); }
  function studyBar(api, el, secs) {
    const bar = el.querySelector('i'); bar.style.transition = 'none'; bar.style.width = '100%';
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = 'width ' + secs + 's linear'; bar.style.width = '0%'; }));
  }
  // Square-set answers (tap squares on a board, or type them): shared by Piece reach and Stale board.
  function setInput(api, o) {
    const run = api.run;
    run.sel = new Set();
    const typed = o.typed;
    const form = api.$(o.form);
    form.innerHTML = (typed ? '<input id="sinput" placeholder="' + o.placeholder + '" aria-label="Squares" spellcheck="false" autocapitalize="off">' : '<span class="muted" id="scount">0 marked</span>') +
      '<button type="submit" class="primary">Check <kbd>Enter</kbd></button>';
    form.onsubmit = e => { e.preventDefault(); o.check(); };
    if (typed) setTimeout(() => { const i = api.$('#sinput'); if (i) i.focus({ preventScroll: true }); }, 0);
    const h = {
      toggle(sq) {
        if (api.busy || run.locked) return;
        run.sel.has(sq) ? run.sel.delete(sq) : run.sel.add(sq);
        const d = api.$(o.board + ' [data-sq="' + sq + '"]'); if (d) d.classList.toggle('sel', run.sel.has(sq));
        const c = api.$('#scount'); if (c) c.textContent = run.sel.size + ' marked';
      },
      read() {
        if (!typed) return run.sel;
        const i = api.$('#sinput'), v = i.value.toLowerCase().match(/[a-h][1-8]/g) || [];
        if (!v.length && !o.allowEmpty) { shake(i); return null; }
        i.disabled = true; return new Set(v);
      },
      voice(text) {
        return L.voiceSquares(text, {
          add: sq => {
            if (typed) { const i = api.$('#sinput'); const have = i.value.toLowerCase().match(/[a-h][1-8]/g) || []; if (!have.includes(sq)) i.value = (i.value.trim() + ' ' + sq).trim(); }
            else if (!run.sel.has(sq)) h.toggle(sq);
          },
          clear: () => { if (typed) api.$('#sinput').value = ''; else [...run.sel].forEach(sq => h.toggle(sq)); },
          submit: () => o.check(),
        });
      },
    };
    return h;
  }
  function gradeMarks(want, sel) {
    const marks = {}, wrong = [...sel].filter(s => !want.includes(s)), missed = want.filter(s => !sel.has(s));
    want.forEach(s => marks[s] = sel.has(s) ? 'right' : 'missed'); wrong.forEach(s => marks[s] = 'wrong');
    return { marks, wrong, missed, ok: !wrong.length && !missed.length };
  }

  /* ================= Piece reach (with blockers) ================= */
  const SLIDES = { B: [[1, 1], [1, -1], [-1, 1], [-1, -1]], R: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
  SLIDES.Q = SLIDES.B.concat(SLIDES.R);
  const DIRNAME = { '1,1': 'up-right', '1,-1': 'down-right', '-1,1': 'up-left', '-1,-1': 'down-left', '1,0': 'right', '-1,0': 'left', '0,1': 'up', '0,-1': 'down' };
  function makeReach(type, nBlock) {
    for (let tries = 0; tries < 200; tries++) {
      const sq = B.random(), pos = { [sq]: 'w' + type };
      const lines = C.attacks(pos, sq);
      // Blockers: mostly on the piece's lines (so they matter), with a step of gap when possible.
      for (let i = 0; i < nBlock; i++) {
        const onLine = lines.filter(s => !pos[s]);
        const pool = Math.random() < .85 && onLine.length ? onLine : B.all().filter(s => !pos[s]);
        const s = pick(pool);
        pos[s] = (Math.random() < .5 ? 'w' : 'b') + pick(['P', 'P', 'N', 'B', 'R']);
        if (pos[s][1] === 'P' && /[18]/.test(s[1])) pos[s] = pos[s][0] + 'N';   // no pawns on the back ranks
      }
      const reach = C.attacks(pos, sq).filter(s => !pos[s] || pos[s][0] !== 'w').sort();
      if (reach.length >= 2) return { sq, type, pos, reach };
    }
    return makeReach(type, 0);
  }
  // Why each line stops where it does, for the feedback.
  function reachWhy(q) {
    const { file: f, rank: r } = B.parse(q.sq), out = [];
    SLIDES[q.type].forEach(([df, dr]) => {
      let x = f + df, y = r + dr;
      while (x >= 0 && x < 8 && y >= 0 && y < 8) {
        const s = B.name(x, y), p = q.pos[s];
        if (p) { out.push(DIRNAME[df + ',' + dr] + ': ' + (p[0] === 'w' ? 'stops before your ' + B.NAMES[p[1]] + ' on ' + s : 'takes the ' + B.NAMES[p[1]] + ' on ' + s)); break; }
        x += df; y += dr;
      }
    });
    return out;
  }
  BC.registerType('reach', {
    level: 2,
    title: 'Piece reach',
    blurb: 'A bishop, rook or queen with pieces in the way. Mark every square it can move to: stop before your own pieces, take enemy ones.',
    keys: 'Tap squares, then Check (Enter). In "type" mode, type the squares, e.g. d2 e3 f4.',
    settings: ['coords', 'orientation'],
    selects: [
      { key: 'reachPiece', label: 'Piece', hint: 'The white piece you move', options: [['mix', 'Mixed: bishop, rook, queen'], ['BR', 'Bishop or rook'], ['B', 'Bishop'], ['R', 'Rook'], ['Q', 'Queen']] },
      { key: 'blockers', label: 'Pieces in the way', hint: 'White pieces block, black ones can be taken', options: [['0', 'None'], ['2', '1–2'], ['4', '3–4']] },
      { key: 'reachMode', label: 'How you answer', hint: 'Typing with no board is the blind version', options: [['tap', 'Tap squares on the board'], ['type', 'Type squares, no board']] },
    ],
    defaults: { reachPiece: 'mix', blockers: '2', reachMode: 'tap', coords: true },
    check: { n: 8, pass: 6, force: { reachMode: 'type', reachPiece: 'BR', blockers: '2' }, note: 'Eight bishops and rooks with 1–2 pieces in the way, typed with no board. Every square right, no extras. Pass with 6.' },
  }, {
    ask(api) {
      const run = api.run, S = api.S;
      run.orient = S.orientation === 'random' ? (Math.random() < .5 ? 'white' : 'black') : S.orientation;
      const type = S.reachPiece === 'mix' ? pick(['B', 'R', 'Q']) : S.reachPiece === 'BR' ? pick(['B', 'R']) : S.reachPiece;
      const nb = S.blockers === '0' ? 0 : S.blockers === '2' ? 1 + rnd(2) : 3 + rnd(2);
      const q = makeReach(type, nb); run.rq = q; run.q = q.type + q.sq; run.locked = false;
      const typed = S.reachMode === 'type';
      const others = Object.keys(q.pos).filter(s => s !== q.sq);
      api.el().innerHTML =
        '<div class="prompt small">' + B.pieceHTML('w' + type).replace('class="pc"', 'class="pc inl"') + 'White ' + B.NAMES[type] + ' on ' + q.sq + '</div>' +
        (typed ? '<div class="postext">' + (others.length ? posText(Object.fromEntries(others.map(s => [s, q.pos[s]]))) : '<span class="muted">Nothing else on the board.</span>') + '</div>' : '') +
        (S.orientation === 'random' && !typed ? '<div class="side-tag">' + (run.orient === 'white' ? 'White' : 'Black') + ' at the bottom</div>' : '') +
        '<div class="board-wrap" id="rbd"' + (typed ? ' hidden' : '') + '></div>' +
        '<form class="nameform wide" id="rform" autocomplete="off"></form>';
      run.h = setInput(api, { typed, form: '#rform', board: '#rbd', placeholder: 'e.g. d2 e3 f4', check: () => this.check(api) });
      B.render(api.$('#rbd'), { orientation: run.orient, coords: S.coords, pieces: q.pos, onClick: sq => sq !== q.sq && run.h.toggle(sq) });
    },
    check(api) {
      const run = api.run, q = run.rq; if (api.busy) return;
      const sel = run.h.read(); if (!sel) return;
      run.locked = true;
      const g = gradeMarks(q.reach, sel);
      Object.keys(q.pos).forEach(s => { if (s !== q.sq && q.pos[s][0] === 'w') g.marks[s] = (g.marks[s] ? g.marks[s] + ' ' : '') + 'blocker'; });
      const bd = api.$('#rbd'); bd.hidden = false;
      B.render(bd, { orientation: run.orient, coords: true, pieces: q.pos, marks: g.marks });
      const parts = [];
      if (g.missed.length) parts.push('missed ' + g.missed.join(' '));
      if (g.wrong.length) parts.push(g.wrong.join(' ') + (g.wrong.length > 1 ? ' are' : ' is') + ' out of reach');
      const why = reachWhy(q);
      api.answer(g.ok, parts.join('; ') + '. All ' + q.reach.length + ': ' + q.reach.join(' ') + (why.length ? '. ' + why.join('; ') + '.' : ''),
        { okDelay: 1000, manual: !g.ok, okText: 'Right: all ' + q.reach.length + ' squares.' });
    },
    spoken(api) {
      const q = api.run.rq, others = Object.keys(q.pos).filter(s => s !== q.sq);
      return 'White ' + B.NAMES[q.type] + ' on ' + q.sq + '. ' + (others.length ? 'Also: ' + sayPos(Object.fromEntries(others.map(s => [s, q.pos[s]]))) + '. ' : '') + 'Say every square it can move to, then say check.';
    },
    voice(text, api) { return api.run.h.voice(text); },
    onKey(e, api) { if (e.key === 'Enter' && api.S.reachMode !== 'type' && e.target.type !== 'submit') { e.preventDefault(); this.check(api); } },
  });

  /* ================= Flash position ================= */
  BC.registerType('flash', {
    level: 2,
    title: 'Flash position',
    blurb: 'A few pieces flash up for a moment, then vanish. Say what stood on a square, or where a piece was.',
    keys: 'Click an answer or press its number. "Where" questions: tap the square or type it.',
    settings: ['coords'],
    selects: [
      { key: 'pieces', label: 'Pieces on the board', hint: 'Including both kings', options: [['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['8', '8']] },
      { key: 'flash', label: 'Flash time', hint: 'How long the position shows', options: [['1', '1 second'], ['2', '2 seconds'], ['3', '3 seconds'], ['5', '5 seconds']] },
      { key: 'flashAsk', label: 'Questions', hint: 'What is on a square, or where a piece is', options: [['mix', 'Both, mixed'], ['what', 'What is on…?'], ['where', 'Where is…?']] },
      { key: 'hidden', label: 'After the flash', hint: 'No board is fully blind', options: [['grid', 'Show an empty board'], ['none', 'Show no board']] },
    ],
    defaults: { pieces: '4', flash: '3', flashAsk: 'mix', hidden: 'grid', coords: true },
    check: { n: 10, pass: 8, force: { pieces: '5', flash: '3', flashAsk: 'mix', hidden: 'grid' }, note: 'Ten positions of 5 pieces, 3 seconds each, both kinds of question. Pass with 8.' },
  }, {
    ask(api) {
      const run = api.run, S = api.S;
      const pos = L.randomPosition(Number(S.pieces));
      const kind = S.flashAsk === 'mix' ? (run.n % 2 ? 'where' : 'what') : S.flashAsk;
      let q;
      const unique = Object.keys(pos).filter(s => Object.values(pos).filter(p => p === pos[s]).length === 1);
      if (kind === 'where' && unique.length) { const s = pick(unique.filter(x => pos[x][1] !== 'K').length ? unique.filter(x => pos[x][1] !== 'K') : unique); q = { kind, piece: pos[s], answer: s }; }
      else {
        const occ = Object.keys(pos), empty = B.all().filter(s => !pos[s] && occ.some(o => Math.abs(B.parse(o).file - B.parse(s).file) <= 1 && Math.abs(B.parse(o).rank - B.parse(s).rank) <= 1));
        const s = Math.random() < .75 || !empty.length ? pick(occ) : pick(empty);
        q = { kind: 'what', sq: s, answer: pos[s] || 'empty' };
      }
      run.pos = pos; run.fq = q; run.q = q.kind === 'what' ? q.sq : B.pieceName(q.piece); run.phase = 'study';
      api.el().classList.remove('qmode');
      api.el().innerHTML =
        '<div class="phase" id="fphase">Look!</div>' +
        '<div class="board-wrap" id="fbd"></div>' +
        '<div class="studybar" id="fbar"><i></i></div>' +
        '<div id="fq" hidden></div>';
      B.render(api.$('#fbd'), { orientation: 'white', coords: S.coords, pieces: pos });
      const secs = Number(S.flash);
      studyBar(api, api.$('#fbar'), secs);
      later(api, () => this.hide(api), secs * 1000);
    },
    hide(api) {
      const run = api.run, S = api.S, q = run.fq; if (run.phase !== 'study') return;
      run.phase = 'question';
      api.$('#fbar').hidden = true;
      api.el().classList.add('qmode');
      const bd = api.$('#fbd');
      const fq = api.$('#fq'); fq.hidden = false;
      if (q.kind === 'what') {
        run.choices = kinds(run.pos).concat('empty');
        if (S.hidden === 'grid') B.render(bd, { orientation: 'white', coords: S.coords, marks: { [q.sq]: 'target' } }); else bd.hidden = true;
        api.$('#fphase').textContent = 'Gone. From memory:';
        fq.innerHTML = '<div class="fask">What was on <b>' + q.sq + '</b>?</div>' + choicesHTML(run.choices);
        fq.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.pick(api, b.dataset.k));
      } else {
        if (S.hidden === 'grid') B.render(bd, { orientation: 'white', coords: S.coords, onClick: sq => this.pick(api, sq) }); else bd.hidden = true;
        api.$('#fphase').textContent = 'Gone. From memory:';
        fq.innerHTML = '<div class="fask">Where was the <b class="pcname">' + B.pieceHTML(q.piece).replace('class="pc"', 'class="pc inl"') + lower(q.piece) + '</b>?</div>' +
          '<form class="nameform" id="wform" autocomplete="off"><input id="winput" maxlength="2" placeholder="e4" aria-label="Square" spellcheck="false" autocapitalize="off"><button type="submit">Check</button></form>' +
          (S.hidden === 'grid' ? '<div class="muted tiny">Tap the square or type it.</div>' : '');
        api.$('#wform').onsubmit = e => { e.preventDefault(); const i = api.$('#winput'), v = i.value.trim().toLowerCase(); if (!B.parse(v)) return shake(i); this.pick(api, v); };
        api.$('#winput').focus({ preventScroll: true });
      }
      if (api.voice) BC.voice.say(this.question(api));
    },
    question(api) { const q = api.run.fq; return q.kind === 'what' ? 'What was on ' + q.sq + '?' : 'Where was the ' + lower(q.piece) + '?'; },
    pick(api, v) {
      const run = api.run, q = run.fq; if (api.busy || run.phase !== 'question') return;
      run.phase = 'feedback';
      const ok = v === q.answer, marks = {};
      if (q.kind === 'what') {
        marks[q.sq] = ok ? 'right' : 'wrong';
        api.$('#fq').querySelectorAll('[data-k]').forEach(b => { b.disabled = true; if (b.dataset.k === q.answer) b.classList.add('right'); else if (b.dataset.k === v) b.classList.add('wrong'); });
      } else {
        marks[q.answer] = 'right'; if (!ok) marks[v] = 'wrong';
        const i = api.$('#winput'); if (i) { i.value = v; i.disabled = true; }
      }
      const bd = api.$('#fbd'); bd.hidden = false;
      B.render(bd, { orientation: 'white', coords: true, pieces: run.pos, marks });
      api.$('#fphase').textContent = 'The position was:';
      const truth = q.kind === 'what' ? q.sq + ' had ' + (q.answer === 'empty' ? 'nothing on it' : 'the ' + lower(q.answer)) + (ok ? '' : ' (you said ' + lower(v) + ')')
        : 'the ' + lower(q.piece) + ' was on ' + q.answer + (ok ? '' : ' (you said ' + v + ')');
      api.answer(ok, truth, { okDelay: 1300, manual: !ok, okText: 'Right: ' + truth + '.', missLabel: q.kind === 'what' ? q.sq : q.answer });
    },
    spoken(api) { const run = api.run; return run.phase === 'question' ? this.question(api) : ''; },
    voice(text, api) {
      const run = api.run, q = run.fq;
      if (run.phase !== 'question') return false;
      if (q.kind === 'where') { const sq = BC.voice.square(text); if (!sq) return false; this.pick(api, sq); return true; }
      const k = L.voicePiece(text, run.choices); if (!k) return false;
      if (k === 'ask') { BC.voice.say('White or black?'); return true; }
      this.pick(api, k); return true;
    },
    onKey(e, api) {
      const run = api.run;
      if (run.phase === 'question' && run.fq.kind === 'what' && /^[1-9]$/.test(e.key)) { const k = run.choices[Number(e.key) - 1]; if (k) this.pick(api, k); }
    },
  });

  /* ================= Stale board ================= */
  BC.registerType('stale', {
    level: 2,
    title: 'Stale board',
    blurb: 'The board freezes on the start position while the moves carry on. Ignore what you see and track the real position in your head.',
    keys: 'Click an answer or press its number. "What changed" questions: tap the squares (or type them), then Check.',
    settings: ['coords'],
    selects: [
      { key: 'plies', label: 'Moves played', hint: 'Half-moves, White first', options: [['2', '2'], ['3', '3'], ['4', '4'], ['6', '6']] },
      { key: 'pieces', label: 'Pieces on the board', hint: 'Including both kings', options: [['4', '4'], ['5', '5'], ['6', '6'], ['8', '8']] },
      { key: 'pace', label: 'Move pace', hint: 'A new move appears every…', options: [['2', '2 seconds'], ['3', '3 seconds'], ['5', '5 seconds'], ['0', 'All at once']] },
      { key: 'staleAsk', label: 'Questions', hint: 'What is on a square now, or which squares changed', options: [['mix', 'Both, mixed'], ['what', 'What is on… now?'], ['changed', 'Which squares changed?']] },
      { key: 'vanish', label: 'Moves while you answer', hint: 'Hidden tests your memory. On screen tests your reading', options: [['on', 'Hidden'], ['off', 'Stay on screen']] },
    ],
    defaults: { plies: '3', pieces: '5', pace: '3', staleAsk: 'mix', vanish: 'on', coords: true },
    check: { n: 8, pass: 6, force: { plies: '3', pieces: '5', pace: '3', staleAsk: 'mix', vanish: 'on' }, note: 'Eight positions, 3 moves each on a frozen board. The moves disappear before the question. Pass with 6.' },
  }, {
    ask(api) {
      const run = api.run, S = api.S;
      let seq, changed;
      do { seq = L.makeSequence(Number(S.pieces), Number(S.plies), Math.random() < .6 ? 'capture' : 'quiet'); changed = B.all().filter(s => (seq.start[s] || '') !== (seq.end[s] || '')).sort(); } while (!changed.length);
      const kind = S.staleAsk === 'mix' ? (run.n % 2 ? 'changed' : 'what') : S.staleAsk;
      let q;
      if (kind === 'changed') q = { kind, answer: changed };
      else {
        // Ask about a square where the frozen board is wrong most of the time: that is the trap.
        const s = Math.random() < .8 ? pick(changed) : pick(Object.keys(seq.end).filter(x => !changed.includes(x)).concat(changed));
        q = { kind: 'what', sq: s, answer: seq.end[s] || 'empty' };
      }
      run.seq = seq; run.fq = q; run.q = q.kind === 'what' ? q.sq : 'changed'; run.phase = 'moves'; run.shown = 0; run.locked = false;
      api.el().classList.remove('qmode');
      api.el().innerHTML =
        '<div class="phase" id="fphase">❄ The board is frozen here. White to move. Watch the moves:</div>' +
        '<div class="moves live" id="smoves"></div>' +
        '<div id="fq" hidden></div>' +
        '<div class="frozen-tag" id="stag">❄ Frozen at the start position</div>' +
        '<div class="board-wrap frozen" id="sbd"></div>';
      B.render(api.$('#sbd'), { orientation: 'white', coords: S.coords, pieces: seq.start });
      this.step(api);
    },
    step(api) {
      const run = api.run, S = api.S, pace = Number(S.pace);
      if (pace === 0) run.shown = run.seq.moves.length; else run.shown++;
      const ms = run.seq.moves.slice(0, run.shown);
      api.$('#smoves').innerHTML = L.moveText(ms).replace(/<span class="mv">([^<]*)<\/span>$/, '<span class="mv new">$1</span>');
      if (api.voice) BC.voice.say(pace === 0 ? ms.map(L.sayMove).join('. ') : L.sayMove(ms[ms.length - 1]));
      if (run.shown < run.seq.moves.length) later(api, () => this.step(api), pace * 1000);
      else later(api, () => this.askQ(api), pace === 0 ? 300 : Math.min(pace, 3) * 700);
    },
    askQ(api) {
      const run = api.run, q = run.fq; if (run.phase !== 'moves') return;
      run.phase = 'question';
      if (api.S.vanish !== 'off') api.$('#smoves').hidden = true;
      const fq = api.$('#fq'); fq.hidden = false;
      api.$('#fphase').textContent = '❄ Still frozen. Answer for the position now:';
      if (q.kind === 'what') {
        run.choices = kinds(run.seq.start).concat('empty');
        fq.innerHTML = '<div class="fask">What is on <b>' + q.sq + '</b> now?</div>' + choicesHTML(run.choices);
        fq.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.pick(api, b.dataset.k));
        B.mark(api.$('#sbd'), q.sq, 'target');
      } else {
        fq.innerHTML = '<div class="fask">Which squares are <b>different</b> from the frozen board now?</div>' +
          '<div class="muted tiny center">Only squares that look different now. If a piece just passed through, leave that square out. Tap them, or type them.</div>' +
          '<form class="nameform wide" id="sform" autocomplete="off"></form>';
        run.h = setInput(api, { typed: false, form: '#sform', board: '#sbd', check: () => this.pick(api, null), allowEmpty: true });
        // The typed box sits next to tapping here, since the frozen board is always visible.
        api.$('#sform').insertAdjacentHTML('afterbegin', '<input id="sinput2" placeholder="or type: e4 f3" aria-label="Squares" spellcheck="false" autocapitalize="off">');
        B.render(api.$('#sbd'), { orientation: 'white', coords: api.S.coords, pieces: run.seq.start, onClick: sq => run.h.toggle(sq) });
      }
      fq.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (api.voice) BC.voice.say(this.question(api));
    },
    question(api) { const q = api.run.fq; return q.kind === 'what' ? 'What is on ' + q.sq + ' now?' : 'Which squares changed? Say them, then say check.'; },
    pick(api, v) {
      const run = api.run, q = run.fq; if (api.busy || run.phase !== 'question') return;
      let ok, truth, marks = {};
      run.seq.moves.forEach(m => { marks[m.from] = 'from'; marks[m.to] = 'to'; });
      if (q.kind === 'what') {
        ok = v === q.answer;
        marks[q.sq] = (marks[q.sq] ? marks[q.sq] + ' ' : '') + (ok ? 'right' : 'wrong');
        api.$('#fq').querySelectorAll('[data-k]').forEach(b => { b.disabled = true; if (b.dataset.k === q.answer) b.classList.add('right'); else if (b.dataset.k === v) b.classList.add('wrong'); });
        const was = run.seq.start[q.sq] || 'empty';
        truth = q.sq + ' has ' + (q.answer === 'empty' ? 'nothing on it' : 'the ' + lower(q.answer)) + (was !== q.answer ? ' (the frozen board showed ' + (was === 'empty' ? 'it empty' : 'the ' + lower(was)) + ')' : '') + (ok ? '' : '; you said ' + lower(v));
      } else {
        const typed = (api.$('#sinput2').value.toLowerCase().match(/[a-h][1-8]/g) || []);
        const sel = new Set([...run.sel, ...typed]);
        if (!sel.size) { shake(api.$('#sinput2')); return; }
        run.locked = true; api.$('#sinput2').disabled = true;
        const g = gradeMarks(q.answer, sel);
        Object.keys(g.marks).forEach(s => marks[s] = (marks[s] ? marks[s] + ' ' : '') + g.marks[s]);
        ok = g.ok;
        truth = (g.missed.length ? 'missed ' + g.missed.join(' ') + '; ' : '') + (g.wrong.length ? g.wrong.join(' ') + ' did not change; ' : '') + 'changed: ' + q.answer.join(' ');
      }
      run.phase = 'feedback';
      const bd = api.$('#sbd'); bd.classList.remove('frozen');
      const tag = api.$('#stag'); tag.textContent = '✓ Unfrozen: the position now'; tag.classList.add('live');
      B.render(bd, { orientation: 'white', coords: true, pieces: run.seq.end, marks });
      api.$('#fphase').textContent = 'Unfrozen: the real position now. Dashed = a piece left, solid = a piece landed.';
      const lines = run.seq.moves.map(m => '<li>' + B.pieceName(m.piece) + ' ' + m.from + ' → ' + m.to + (m.captured ? ', took the ' + lower(m.captured) : '') + '</li>').join('');
      api.$('#fq').insertAdjacentHTML('beforeend', '<ul class="changes">' + lines + '</ul>');
      api.answer(ok, truth, { manual: true, okText: 'Right. ' + (q.kind === 'changed' ? 'Changed: ' + q.answer.join(' ') : truth) + '.', missLabel: q.kind === 'what' ? q.sq : 'changed' });
    },
    spoken(api) { const run = api.run; return run.phase === 'question' ? this.question(api) : run.phase === 'moves' ? 'The board is frozen. Listen to the moves.' : ''; },
    voice(text, api) {
      const run = api.run, q = run.fq;
      if (run.phase !== 'question') return false;
      if (q.kind === 'changed') return run.h.voice(text);
      const k = L.voicePiece(text, run.choices); if (!k) return false;
      if (k === 'ask') { BC.voice.say('White or black?'); return true; }
      this.pick(api, k); return true;
    },
    onKey(e, api) {
      const run = api.run;
      if (run.phase === 'question' && run.fq.kind === 'what' && /^[1-9]$/.test(e.key)) { const k = run.choices[Number(e.key) - 1]; if (k) this.pick(api, k); }
      if (run.phase === 'question' && run.fq.kind === 'changed' && e.key === 'Enter' && e.target.tagName !== 'INPUT' && e.target.type !== 'submit') { e.preventDefault(); this.pick(api, null); }
    },
  });
})(window.BC = window.BC || {});
