/* Level 3 (v11): the bridge from drills to full blind games. Blind openings and Blind puzzles.
   Uses chess.js 0.10.3 (global Chess) for full rules, and the data in level3-data.js. */
(function (BC) {
  const B = BC.board, L = BC.l2, D = BC.L3DATA;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const shake = el => { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 300); };
  const later = (api, fn, ms) => { const r = api.run, q = r.n; return setTimeout(() => { if (api.run === r && !r.finished && r.n === q) fn(); }, ms); };
  const ORDER = 'KQRBNP';
  const kindSort = (a, b) => (a[0] === b[0] ? ORDER.indexOf(a[1]) - ORDER.indexOf(b[1]) : a[0] === 'w' ? -1 : 1);
  const lower = p => p === 'empty' ? 'empty' : B.pieceName(p).toLowerCase();
  const NAMES = B.NAMES;

  // chess.js board → { sq: 'wN' }
  function posOf(g) {
    const out = {}, b = g.board();
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p) out[B.name(f, 7 - r)] = p.color + p.type.toUpperCase(); }
    return out;
  }
  const pieceOf = m => m.color + m.piece.toUpperCase();
  // Move list as text with move numbers. firstBlack: the first move is Black's ("1... Bc7").
  function moveText(sans, firstBlack, startNo) {
    let no = startNo || 1, out = [];
    sans.forEach((s, i) => {
      const black = firstBlack ? i % 2 === 0 : i % 2 === 1;
      if (!black) out.push('<span class="mn">' + no + '.</span>');
      else if (i === 0) out.push('<span class="mn">' + no + '…</span>');
      out.push('<span class="mv">' + s + '</span>');
      if (black) no++;
    });
    return out.join(' ');
  }
  // A move in words: "White knight to f3", "Black pawn takes d4", "White castles kingside".
  function sayMove(m) {
    if (m.flags.indexOf('k') >= 0) return (m.color === 'w' ? 'White' : 'Black') + ' castles kingside';
    if (m.flags.indexOf('q') >= 0) return (m.color === 'w' ? 'White' : 'Black') + ' castles queenside';
    return B.pieceName(pieceOf(m)) + (m.captured ? ' takes ' : ' to ') + m.to + (/#$/.test(m.san) ? ', checkmate' : /\+$/.test(m.san) ? ', check' : '');
  }
  function sayFromSan(fen, sans) { const g = new Chess(fen); return sans.map(s => sayMove(g.move(s))).join('. '); }

  // Spoken move text → a legal chess.js move, or null.
  function readMove(g, text) {
    return BC.moves.parse(g, text).move || null;
  }
  function fromVoice(g, alts) {
    const legal = g.moves({ verbose: true });
    for (const a of alts) {
      for (const c of BC.voice.move(a)) {
        let l = [];
        if (/^x[a-h][1-8]$/.test(c)) l = legal.filter(x => x.to === c.slice(1) && x.captured);
        else if (/^[a-h][1-8](=[QRBN])?$/.test(c)) { l = legal.filter(x => x.to === c.slice(0, 2) && x.piece === 'p'); if (!l.length) l = legal.filter(x => x.to === c.slice(0, 2)); }
        else { const m = readMove(g, c); if (m) l = [m]; }
        if (l.length === 1) return l[0];
      }
    }
    return null;
  }

  /* ================= Blind openings ================= */
  // Plays an opening line and tracks every piece by the square it started on.
  function playLine(line, plies) {
    const g = new Chess(), sans = line.split(' ').slice(0, plies), moves = [];
    const origin = {}; Object.keys(posOf(g)).forEach(s => origin[s] = s);
    const gone = {};                               // start square → square where it was captured
    sans.forEach(s => {
      const m = g.move(s); moves.push(m);
      if (m.captured) { const vsq = m.flags.indexOf('e') >= 0 ? m.to[0] + m.from[1] : m.to; gone[origin[vsq]] = vsq; delete origin[vsq]; }
      origin[m.to] = origin[m.from]; delete origin[m.from];
      if (m.flags.indexOf('k') >= 0 || m.flags.indexOf('q') >= 0) {
        const r = m.color === 'w' ? '1' : '8', [rf, rt] = m.flags.indexOf('k') >= 0 ? ['h', 'f'] : ['a', 'd'];
        origin[rt + r] = origin[rf + r]; delete origin[rf + r];
      }
    });
    const where = {}; Object.keys(origin).forEach(s => where[origin[s]] = s);   // start square → square now
    return { g, sans, moves, end: posOf(g), start: posOf(new Chess()), where, gone };
  }
  function openingQuestion(seq, kind) {
    const touched = []; seq.moves.forEach(m => { touched.push(m.from, m.to); });
    if (kind === 'where') {
      // A piece that moved, named by where it started: "Where is White's g1 knight now?"
      const starts = Object.keys(seq.start).filter(s => seq.start[s][1] !== 'K' && (seq.where[s] ? seq.where[s] !== s : seq.gone[s]));
      const minors = starts.filter(s => seq.start[s][1] !== 'P');
      const s = pick(minors.length && Math.random() < .8 ? minors : starts.length ? starts : Object.keys(seq.where));
      return { kind: 'where', from: s, piece: seq.start[s], answer: seq.where[s] || 'captured' };
    }
    const pool = touched.concat(Math.random() < .3 ? Object.keys(seq.end).filter(s => !touched.includes(s)) : []);
    const sq = pick(pool);
    return { kind: 'what', sq, answer: seq.end[sq] || 'empty' };
  }
  function whatChoices(seq, q) {
    const set = new Set([q.answer, 'empty']);
    if (seq.start[q.sq]) set.add(seq.start[q.sq]);
    shuffle(seq.moves).forEach(m => { if (set.size < 6) set.add(pieceOf(m)); if (m.captured && set.size < 6) set.add((m.color === 'w' ? 'b' : 'w') + m.captured.toUpperCase()); });
    const all = ['wQ', 'wR', 'wB', 'wN', 'wP', 'bQ', 'bR', 'bB', 'bN', 'bP', 'wK', 'bK'];
    shuffle(all).forEach(k => { if (set.size < 6) set.add(k); });
    return [...set].filter(k => k !== 'empty').sort(kindSort).concat('empty');
  }
  const pieceLabel = (p, from) => (p[0] === 'w' ? 'White' : 'Black') + '’s ' + from + ' ' + NAMES[p[1]];

  BC.registerType('opening', {
    level: 3,
    title: 'Blind openings',
    blurb: 'A famous opening is played from the starting position while the board stays hidden. Then say what stands on a square, or where a piece went.',
    keys: 'Space shows the next move sooner. Answer with the buttons, their number keys, or type a square.',
    settings: ['coords'],
    selects: [
      { key: 'plies', label: 'Moves to follow', hint: 'Half-moves from the start', options: [['4', '4'], ['6', '6'], ['8', '8'], ['10', '10'], ['12', '12']] },
      { key: 'pace', label: 'How the moves come', hint: 'One at a time is closer to a real game', options: [['all', 'All at once'], ['3', 'One every 3 seconds'], ['2', 'One every 2 seconds']] },
      { key: 'hidden', label: 'While moves are shown', hint: 'No board is fully blind', options: [['grid', 'Show an empty board'], ['none', 'Show no board']] },
      { key: 'ask', label: 'Questions', hint: 'What is on a square, or where a piece went', options: [['mix', 'Both kinds'], ['what', 'What is on a square?'], ['where', 'Where is a piece?']] },
      { key: 'vanish', label: 'Moves while you answer', hint: 'Hidden tests your memory. On screen tests your reading', options: [['on', 'Hidden'], ['off', 'Stay on screen']] },
    ],
    defaults: { plies: '6', pace: '3', hidden: 'grid', ask: 'mix', vanish: 'on', coords: true },
    check: { n: 8, pass: 6, force: { plies: '8', pace: '3', hidden: 'grid', ask: 'mix', vanish: 'on' }, note: 'Eight openings, 8 half-moves each, one every 3 seconds, on an empty board. The moves disappear before the question. Pass with 6.' },
  }, {
    start(api) { api.run.usedOpen = new Set(); },
    ask(api) {
      const run = api.run, S = api.S;
      let i; do { i = rnd(D.openings.length); } while (run.usedOpen.has(i) && run.usedOpen.size < D.openings.length);
      run.usedOpen.add(i);
      const [name, line] = D.openings[i];
      const seq = playLine(line, Number(S.plies));
      const kind = S.ask === 'mix' ? (run.n % 2 ? 'where' : 'what') : S.ask;
      const q = openingQuestion(seq, kind);
      run.seq = seq; run.oq = q; run.oname = name; run.shown = 0; run.phase = 'moves';
      run.q = q.kind === 'what' ? q.sq : q.from + '→';
      api.el().classList.add('qmode');
      api.el().innerHTML =
        '<div class="phase" id="ophase">From the starting position, the board hidden:</div>' +
        '<div id="fq"><div class="moves" id="omoves"></div><div id="ostep"></div></div>' +
        '<div class="board-wrap" id="obd"></div>';
      const bd = api.$('#obd');
      if (S.hidden === 'grid') B.render(bd, { orientation: 'white', coords: S.coords, onClick: sq => this.tap(api, sq) }); else bd.hidden = true;
      if (S.pace === 'all') {
        run.shown = seq.sans.length; this.showMoves(api); if (api.voice) BC.voice.say(seq.moves.map(sayMove).join('. ') + '.' + (S.vanish === 'off' ? '' : ' Say ready.'));
        if (S.vanish === 'off') { this.question(api); if (api.voice) BC.voice.say(this.askText(api)); }
        else { api.$('#ostep').innerHTML = '<button type="button" class="primary" id="ogot">Ask me <kbd>Space</kbd></button>'; api.$('#ogot').onclick = () => { this.question(api); if (api.voice) BC.voice.say(this.askText(api)); }; }
      }
      else this.step(api);
    },
    showMoves(api) {
      const run = api.run, html = moveText(run.seq.sans.slice(0, run.shown));
      // In paced mode the newest move is highlighted; "all at once" shows a plain score.
      api.$('#omoves').innerHTML = api.S.pace === 'all' ? html : html.replace(/<span class="mv">([^<]*)<\/span>$/, '<span class="mv new">$1</span>');
    },
    step(api) {
      const run = api.run; if (run.phase !== 'moves') return;
      clearTimeout(run.paceT);
      run.shown++; this.showMoves(api);
      if (api.voice) BC.voice.say(sayMove(run.seq.moves[run.shown - 1]));
      if (run.shown >= run.seq.sans.length) { run.paceT = later(api, () => { this.question(api); if (api.voice) BC.voice.say(this.askText(api)); }, 700); return; }
      run.paceT = later(api, () => this.step(api), Number(api.S.pace) * 1000);
    },
    askText(api) { const q = api.run.oq; return q.kind === 'what' ? 'What is on ' + q.sq + ' now?' : 'Where is ' + pieceLabel(q.piece, q.from).replace('’s', 's') + ' now?'; },
    question(api) {
      const run = api.run, q = run.oq; if (run.phase !== 'moves') return;
      clearTimeout(run.paceT); run.phase = 'question';
      run.shown = run.seq.sans.length; this.showMoves(api);
      if (api.S.vanish !== 'off') api.$('#omoves').hidden = true;
      const st = api.$('#ostep');
      if (q.kind === 'what') {
        run.choices = whatChoices(run.seq, q);
        if (!api.$('#obd').hidden) B.render(api.$('#obd'), { orientation: 'white', coords: api.S.coords, marks: { [q.sq]: 'target' } });
        st.innerHTML = '<div class="fask">What is on <b>' + q.sq + '</b> now?</div>' +
          '<div class="pchoices">' + run.choices.map((k, i) => '<button type="button" data-k="' + k + '"><kbd>' + (i + 1) + '</kbd>' +
            (k === 'empty' ? '<span class="pc-empty">∅</span> Empty' : B.pieceHTML(k) + ' ' + B.pieceName(k)) + '</button>').join('') + '</div>';
        st.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.grade(api, b.dataset.k));
      } else {
        st.innerHTML = '<div class="fask">Where is <b class="pcname">' + B.pieceHTML(q.piece).replace('class="pc"', 'class="pc inl"') + pieceLabel(q.piece, q.from) + '</b> now?</div>' +
          '<form class="nameform" id="oform" autocomplete="off"><input id="oinput" maxlength="2" placeholder="f3" aria-label="Square" spellcheck="false" autocapitalize="off"><button type="submit" class="primary">Check</button>' +
          '<button type="button" id="ocap">It was captured</button></form>' +
          (api.$('#obd').hidden ? '' : '<p class="muted tiny center">Or tap the square on the board.</p>');
        api.$('#oform').onsubmit = e => { e.preventDefault(); const i = api.$('#oinput'), v = i.value.trim().toLowerCase(); if (!B.parse(v)) { shake(i); return; } this.grade(api, v); };
        api.$('#ocap').onclick = () => this.grade(api, 'captured');
        setTimeout(() => { const i = api.$('#oinput'); if (i) i.focus({ preventScroll: true }); }, 0);
      }
    },
    tap(api, sq) {
      const run = api.run;
      if (run.phase === 'moves') { if (api.S.pace === 'all') this.question(api); return; }
      if (run.phase === 'question' && run.oq.kind === 'where') this.grade(api, sq);
    },
    grade(api, said) {
      const run = api.run, q = run.oq; if (api.busy || run.phase !== 'question') return;
      run.phase = 'feedback';
      const ok = said === q.answer, marks = {};
      run.seq.moves.forEach(m => { marks[m.from] = 'from'; marks[m.to] = 'to'; });
      const tgt = q.kind === 'what' ? q.sq : q.answer !== 'captured' ? q.answer : null;
      if (tgt) marks[tgt] = (marks[tgt] ? marks[tgt] + ' ' : '') + 'right';
      if (!ok && q.kind === 'where' && B.parse(said)) marks[said] = (marks[said] ? marks[said] + ' ' : '') + 'wrong';
      if (!ok && q.kind === 'what') marks[q.sq] = (marks[q.sq] || '').replace('right', '') + ' wrong';
      const bd = api.$('#obd'); bd.hidden = false;
      B.render(bd, { orientation: 'white', coords: true, pieces: run.seq.end, marks });
      api.$('#ophase').textContent = 'The position now. Dashed = where a piece left, solid = where it landed.';
      let truth, you;
      if (q.kind === 'what') { truth = q.sq + ': ' + lower(q.answer); you = lower(said); }
      else { truth = pieceLabel(q.piece, q.from) + ': ' + (q.answer === 'captured' ? 'captured on ' + run.seq.gone[q.from] : 'now on ' + q.answer); you = said === 'captured' ? 'captured' : said; }
      api.$('#ostep').innerHTML = '<div class="oname">That was the <b>' + run.oname + '</b>.</div>' +
        '<div class="verdicts"><span class="' + (ok ? 'v-ok' : 'v-bad') + '">' + (ok ? '✓ ' : '✕ ') + truth + (ok ? '' : ' (you said ' + you + ')') + '</span></div>';
      api.answer(ok, truth + '. That was the ' + run.oname, { manual: true, okText: 'Right. ' + truth + '. ' + run.oname + '.', missLabel: run.oname.split(' ')[0] + ' ' + (q.kind === 'what' ? q.sq : q.from) });
    },
    onKey(e, api) {
      const run = api.run;
      if (run.phase === 'moves' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (api.S.pace === 'all') this.question(api); else this.step(api); return; }
      if (run.phase === 'question' && run.oq.kind === 'what' && /^[1-9]$/.test(e.key)) { const k = run.choices[Number(e.key) - 1]; if (k) this.grade(api, k); }
    },
    spoken(api) {
      const run = api.run;
      if (run.phase === 'question') return (api.S.vanish === 'off' ? run.seq.moves.map(sayMove).join('. ') + '. ' : '') + this.askText(api);
      return '';
    },
    voice(text, api) {
      const run = api.run, V = BC.voice;
      if (run.phase === 'moves') { if (V.command(text) === 'next') { api.S.pace === 'all' ? this.question(api) : this.step(api); return true; } return false; }
      if (run.phase !== 'question') return false;
      if (run.oq.kind === 'what') {
        const k = L.voicePiece(text, run.choices); if (!k) return false;
        if (k === 'ask') { V.say('White or black?'); return true; }
        this.grade(api, k); return true;
      }
      if (/captured|taken|gone|off the board/i.test(text)) { this.grade(api, 'captured'); return true; }
      const sq = V.square(text); if (!sq) return false;
      this.grade(api, sq); return true;
    },
  });

  /* ================= Blind puzzles ================= */
  function pickPuzzle(S, used) {
    const type = S.ptype === 'mix' ? (Math.random() < .5 ? 'm1' : 'pre') : S.ptype;
    const size = fen => Object.keys(posOf(new Chess(fen))).length;
    let list = D[type].map((p, i) => ({ p, i })).filter(x => !used.has(type + x.i));
    const fits = list.filter(x => { const n = size(x.p[0] + ' - - 0 1'); return S.size === 'any' || (S.size === 'few' ? n <= 5 : n >= 6); });
    if (fits.length) list = fits;
    if (!list.length) { used.clear(); list = D[type].map((p, i) => ({ p, i })); }
    const x = pick(list); used.add(type + x.i);
    const fen = x.p[0] + ' - - 0 1';
    return type === 'pre' ? { type, fen, pre: x.p[1].split(' '), sol: x.p[2] } : { type, fen, pre: [], sol: x.p[1] };
  }
  const sideName = c => c === 'w' ? 'White' : 'Black';
  function posList(pos) {
    return '<div class="postext">' + Object.keys(pos).sort((a, b) => kindSort(pos[a], pos[b])).map(s => '<span class="pt">' + B.pieceHTML(pos[s]) + B.pieceName(pos[s]) + ' <b>' + s + '</b></span>').join('') + '</div>';
  }
  // Why a wrong move fails, in one line.
  function whyNot(g, m) {
    g.move(m);
    let out;
    if (!g.in_check()) out = m.san + ' is not even check.';
    else {
      const rep = g.moves({ verbose: true }), k = rep.find(x => x.piece === 'k'), c = rep.find(x => x.captured);
      const r = k || c || rep[0];
      out = m.san + ' is check, but ' + sideName(g.turn()) + ' answers ' + r.san + (r.piece === 'k' ? ': the king escapes.' : r.captured ? ': the checking piece is taken.' : ': the check is blocked.');
    }
    g.undo(); return out;
  }

  BC.registerType('puzzle', {
    level: 3,
    title: 'Blind puzzles',
    blurb: 'See a position, then it disappears. Find the checkmate in one move in your head and type it. Harder: two moves are played first, then you mate.',
    keys: 'Space when ready. Type the move like Qh7 or Rxa8 and press Enter.',
    settings: ['coords'],
    selects: [
      { key: 'ptype', label: 'Puzzle type', hint: '“Moves first” is how a real blind game feels', options: [['m1', 'Mate in one'], ['pre', 'Two moves first, then mate'], ['mix', 'Both']] },
      { key: 'size', label: 'Pieces on the board', hint: 'Including both kings', options: [['few', '4–5 pieces'], ['more', '6–8 pieces'], ['any', 'Any']] },
      { key: 'study', label: 'Study time', hint: 'Time to see the position', options: [['10', '10 seconds'], ['5', '5 seconds'], ['20', '20 seconds'], ['0', 'Until I press Ready']] },
      { key: 'showAs', label: 'Show the position as', hint: 'A list is how it feels when it is read out', options: [['board', 'A board'], ['list', 'A list of pieces'], ['both', 'Both']] },
      { key: 'hidden', label: 'While you solve', hint: 'No board is fully blind', options: [['grid', 'Show an empty board'], ['none', 'Show no board']] },
    ],
    defaults: { ptype: 'm1', size: 'few', study: '10', showAs: 'board', hidden: 'grid', coords: true },
    check: { n: 8, pass: 6, force: { ptype: 'm1', size: 'any', study: '10', showAs: 'board', hidden: 'grid' }, note: 'Eight mate-in-one puzzles of 4–8 pieces, 10 seconds to look, then an empty board. Pass with 6.' },
  }, {
    start(api) { api.run.usedPz = new Set(); },
    ask(api) {
      const run = api.run, S = api.S;
      const pz = pickPuzzle(S, run.usedPz);
      const g = new Chess(pz.fen), me = g.turn();
      run.pz = pz; run.g0 = g; run.me = me; run.phase = 'study'; run.q = pz.sol;
      run.orient = me === 'w' ? 'white' : 'black';
      const pos = posOf(g);
      api.el().classList.remove('qmode');
      api.el().innerHTML =
        '<div class="phase" id="pphase">Memorise the position · <b>' + sideName(g.turn()) + ' to move</b>' + (pz.pre.length ? ', but two moves come first' : '') + '</div>' +
        '<div class="board-wrap" id="pbd"></div>' + (S.showAs !== 'board' ? posList(pos) : '') +
        '<div class="studybar" id="pbar"><i></i></div>' +
        '<button type="button" class="primary" id="pready">Ready <kbd>Space</kbd></button>' +
        '<div id="pq" hidden></div>';
      const bd = api.$('#pbd');
      if (S.showAs === 'list') bd.hidden = true; else B.render(bd, { orientation: run.orient, coords: S.coords, pieces: pos });
      api.$('#pready').onclick = () => this.hide(api);
      const secs = Number(S.study);
      if (secs > 0) {
        const bar = api.$('#pbar i'); bar.style.transition = 'none'; bar.style.width = '100%';
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = 'width ' + secs + 's linear'; bar.style.width = '0%'; }));
        run.studyT = later(api, () => this.hide(api), secs * 1000);
      } else api.$('#pbar').hidden = true;
      if (api.voice && S.showAs !== 'board') BC.voice.say(sideName(g.turn()) + ' to move. ' + Object.keys(pos).map(s => B.pieceName(pos[s]) + ' on ' + s).join(', '));
    },
    hide(api) {
      const run = api.run, S = api.S; if (run.phase !== 'study') return;
      clearTimeout(run.studyT); run.phase = 'solve';
      api.$('#pready').hidden = true; api.$('#pbar').hidden = true;
      const pt = api.el().querySelector('.postext'); if (pt) pt.remove();
      api.el().classList.add('qmode');
      const bd = api.$('#pbd');
      if (S.hidden === 'grid') { bd.hidden = false; B.render(bd, { orientation: run.orient, coords: S.coords }); } else bd.hidden = true;
      // Play the moves that come first.
      const g = new Chess(run.pz.fen); run.pz.pre.forEach(s => g.move(s)); run.g = g;
      const pre = run.pz.pre.length ? '<div class="moves">' + moveText(run.pz.pre, run.me === 'b') + '</div>' : '';
      api.$('#pphase').innerHTML = pre ? 'The board is hidden. These moves are played:' : 'The board is hidden.';
      const q = api.$('#pq'); q.hidden = false;
      q.innerHTML = pre + '<div class="fask"><b>' + sideName(g.turn()) + '</b> to move. Find the checkmate.</div>' +
        '<form class="nameform moveans" id="pform" autocomplete="off"><input id="pinput" maxlength="8" placeholder="Qh7" aria-label="Your move" spellcheck="false" autocapitalize="off">' +
        '<button type="submit" class="primary">Check</button><button type="button" id="pgive">Show me</button></form>';
      api.$('#pform').onsubmit = e => { e.preventDefault(); this.submit(api); };
      api.$('#pgive').onclick = () => this.grade(api, null);
      setTimeout(() => { const i = api.$('#pinput'); if (i) i.focus({ preventScroll: true }); }, 0);
      if (api.voice) BC.voice.say(this.solveText(api));
    },
    solveText(api) {
      const run = api.run, g0 = new Chess(run.pz.fen);
      return (run.pz.pre.length ? sayFromSan(run.pz.fen, run.pz.pre) + '. ' : '') + sideName(run.g ? run.g.turn() : g0.turn()) + ' to move. Find the checkmate.';
    },
    submit(api) {
      const run = api.run; if (api.busy || run.phase !== 'solve') return;
      const i = api.$('#pinput'), v = i.value.trim();
      if (!v) { shake(i); return; }
      const got = BC.moves.parse(run.g, v), m = got.move;
      if (got.ambiguous) { shake(i); api.$('#feedback').className = 'feedback'; api.$('#feedback').textContent = 'More than one piece can go to ' + got.to + '. Add where it comes from: ' + got.ambiguous.map(x => x.from).join(' or ') + '.'; return; }
      if (!m) { shake(i); api.$('#feedback').className = 'feedback bad'; api.$('#feedback').textContent = '“' + v + '” is not a legal move here. Write it like Qh7, Rxa8 or exd6.'; run.illegal = (run.illegal || 0) + 1; if (run.illegal < 2) return; this.grade(api, null, v); return; }
      this.grade(api, m);
    },
    grade(api, m, raw) {
      const run = api.run; if (api.busy || run.phase !== 'solve') return;
      run.phase = 'feedback'; run.illegal = 0;
      const g = run.g, sol = g.move(run.pz.sol); g.undo();
      let ok = false, why = '';
      if (m) { g.move(m); ok = g.in_checkmate(); g.undo(); if (!ok) why = whyNot(g, m); }
      else why = raw ? '“' + raw + '” is not a legal move here.' : '';
      const marks = { [sol.from]: 'from', [sol.to]: 'to right' };
      if (m && !ok) { marks[m.to] = (marks[m.to] ? marks[m.to] + ' ' : '') + 'wrong'; }
      const bd = api.$('#pbd'); bd.hidden = false;
      B.render(bd, { orientation: run.orient, coords: true, pieces: posOf(g), marks });
      api.$('#pphase').textContent = 'The position before the mate. Dashed = from, solid = the mating square.';
      const f = api.$('#pform'); if (f) f.querySelectorAll('input,button').forEach(x => x.disabled = true);
      const truth = sol.san + ' (' + sayMove(sol).toLowerCase() + ')';
      api.answer(ok, (why ? why + ' ' : '') + 'The mate is ' + truth + '.', { manual: true, okText: 'Right: ' + sol.san + ' is mate.', missLabel: sol.san });
    },
    onKey(e, api) {
      const run = api.run;
      if (run.phase === 'study' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.hide(api); }
    },
    spoken(api) { const run = api.run; return run.phase === 'solve' ? this.solveText(api) : run.phase === 'study' ? 'Memorise the position. Say ready when you are done.' : ''; },
    voice(text, api) {
      const run = api.run, V = BC.voice;
      if (run.phase === 'study') { if (V.command(text) === 'next' || /\bready\b/i.test(text)) { this.hide(api); return true; } return false; }
      if (run.phase !== 'solve') return false;
      if (/show me|give up|solution/i.test(text)) { this.grade(api, null); return true; }
      const m = fromVoice(run.g, [text]); if (!m) return false;
      api.$('#pinput').value = m.san; this.grade(api, m); return true;
    },
  });

  BC.l3 = { playLine, posOf, readMove, moveText, sayMove, fromVoice };
})(window.BC = window.BC || {});
