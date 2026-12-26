/* Level 4: blind games against the built-in opponent. */
(function (BC) {
  const B = BC.board;
  const $ = s => document.querySelector(s);
  const PRESETS = {
    kq: { title: 'Mate with the queen', blurb: 'You have king and queen against a lone king. Checkmate it without seeing the board. The best first blind game.', defaults: { aid: 'grid', peeks: '5' } },
    kr: { title: 'Mate with the rook', blurb: 'King and rook against a lone king. Harder: you need to box the king in step by step.', defaults: { aid: 'grid', peeks: '5' } },
    full: { title: 'Full blind game', blurb: 'A whole game from the starting position against the computer, with the board hidden as much as you choose.', defaults: { aid: 'discs', peeks: '5' } },
  };
  const SETTINGS = [
    { key: 'colour', label: 'You play', hint: 'Mate drills: you always have the extra piece', options: [['w', 'White'], ['b', 'Black'], ['random', 'Random']] },
    { key: 'level', label: 'Computer strength', hint: '0 is gentle enough for a first blind game, 5 thinks hard', options: [['0', '0 · Very easy'], ['1', '1 · Beginner'], ['2', '2 · Casual'], ['3', '3 · Club'], ['4', '4 · Strong'], ['5', '5 · Strongest']] },
    { key: 'aid', label: 'Board while you play', hint: 'Step down one level at a time', options: [['full', 'Full board with pieces'], ['discs', 'Pieces as plain discs'], ['grid', 'Empty board'], ['none', 'No board (fully blind)']] },
    { key: 'peeks', label: 'Peeks', hint: 'Press and hold the board, the Peek button or the P key to see the real position; let go to hide it', options: [['inf', 'Unlimited'], ['5', '5 per game'], ['3', '3 per game'], ['1', '1 per game'], ['0', 'None']] },
    { key: 'peeklen', label: 'Longest peek', hint: 'A hold ends by itself after this. A quick tap, or saying “peek”, shows the board this long', options: [['2', '2 seconds'], ['1', '1 second'], ['3', '3 seconds'], ['5', '5 seconds']] },
    { key: 'speak', label: 'Speak the computer\'s moves', hint: 'Uses your browser\'s voice', options: [['on', 'On'], ['off', 'Off']] },
    { key: 'confirm', label: 'Hands-free: time to cancel a heard move', hint: 'The move shows with a countdown ring; say “no” or press Esc to cancel', options: [['3', '3 seconds'], ['2', '2 seconds'], ['5', '5 seconds'], ['0', 'None: play at once']] },
  ];
  const PNAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  const base = { colour: 'w', level: '1', aid: 'grid', peeks: '5', peeklen: '2', speak: 'on', confirm: '3' };
  let preset, P, S, game, me, peeksLeft, illegal, peeksUsed, t0, clockH, peekT, thinking = false, ended = true, lastSpoken = '', lists = 0;

  const key = () => 'blindchess.play.' + preset;
  function load() { try { return Object.assign({}, base, P.defaults, JSON.parse(localStorage.getItem(key()))); } catch (e) { return Object.assign({}, base, P.defaults); } }
  function save() { try { localStorage.setItem(key(), JSON.stringify(S)); } catch (e) {} }

  function init() {
    preset = new URLSearchParams(location.search).get('start') || 'kq';
    P = PRESETS[preset] || PRESETS.kq; if (!PRESETS[preset]) preset = 'kq';
    S = load();
    document.title = P.title + ' · Blind Chess';
    $('#ptitle').textContent = P.title; $('#pblurb').textContent = P.blurb;
    const box = $('#psettings'); box.innerHTML = '';
    SETTINGS.forEach(o => {
      if (o.key === 'speak' && !('speechSynthesis' in window)) return;
      if (o.key === 'confirm' && !(BC.voice && BC.voice.supported)) return;
      const l = document.createElement('label'); l.className = 'opt';
      l.innerHTML = '<span><strong>' + o.label + '</strong><small>' + o.hint + '</small></span><select>' + o.options.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select>';
      const sel = l.querySelector('select'); sel.value = S[o.key]; sel.onchange = () => { S[o.key] = sel.value; save(); };
      box.appendChild(l);
    });
    showRecord();
    show('#setup'); $('#pgo').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (V) { V.listen(onVoice); V.mount($('#voicebar'), on => { if (on && !$('#game').hidden && game && game.turn() === me) speak('Your move.'); }); }
  }
  function show(w) { ['#setup', '#game', '#over'].forEach(s => $(s).hidden = s !== w); }
  function showRecord() {
    const r = BC.progress.get('play-' + preset, 'games');
    $('#precord').textContent = r ? r.runs + ' game' + (r.runs > 1 ? 's' : '') + ' played' + (r.blind ? ' · best blind win: ' + fmt(r.blind) : '') : '';
  }
  const fmt = r => r.moves + ' moves, ' + r.peeks + ' peek' + (r.peeks === 1 ? '' : 's');

  /* ---------- positions ---------- */
  function randomMatePosition(piece, mine) {
    const opp = mine === 'w' ? 'b' : 'w';
    for (let i = 0; i < 1000; i++) {
      const sqs = new Set(); const rs = () => { let s; do { s = B.random(); } while (sqs.has(s)); sqs.add(s); return s; };
      const g = new Chess(); g.clear();
      const k1 = rs(), k2 = rs(), x = rs();
      g.put({ type: 'k', color: mine }, k1); g.put({ type: 'k', color: opp }, k2); g.put({ type: piece, color: mine }, x);
      const fen = g.fen().replace(/ [wb] /, ' ' + mine + ' ');
      const t = new Chess();
      if (!t.load(fen)) continue;
      // Legal (opponent not in check while we move), not over, and the lone king not already in a corner net.
      const flip = new Chess(fen.replace(/ [wb] /, ' ' + opp + ' '));
      if (flip.in_check() || t.game_over()) continue;
      const kd = Math.max(Math.abs(k1.charCodeAt(0) - k2.charCodeAt(0)), Math.abs(k1[1] - k2[1]));
      if (kd < 3) continue;
      return fen;
    }
    return mine === 'w' ? '8/8/8/4k3/8/8/8/3QK3 w - - 0 1' : '3qk3/8/8/8/4K3/8/8/8 b - - 0 1';
  }

  /* ---------- game ---------- */
  function start() {
    me = S.colour === 'random' ? (Math.random() < .5 ? 'w' : 'b') : S.colour;
    game = preset === 'full' ? new Chess() : new Chess(randomMatePosition(preset === 'kq' ? 'q' : 'r', me));
    if (preset !== 'full') me = game.turn();     // mate drills: you move first with the extra piece
    peeksLeft = S.peeks === 'inf' ? Infinity : Number(S.peeks); peeksUsed = 0; illegal = 0; lists = 0; ended = false; disarm();
    t0 = performance.now(); clearInterval(clockH); clockH = setInterval(clock, 500); clock();
    $('#movelist').innerHTML = ''; $('#piecelist').hidden = true; $('#gmsg').textContent = ''; $('#lastmove').innerHTML = '';
    show('#game');
    drawBoard();
    if (preset !== 'full') intro();
    if (game.turn() !== me) botMove(); else ready();
  }
  function intro() {
    const pcs = listPieces(true);
    $('#lastmove').innerHTML = '<small>Starting position</small>' + pcs;
    speak('Starting position. ' + spokenList());
  }
  function ready() {
    thinking = false; cancelPending(false); clarify = null; if (peekT) endPeek();
    $('#gturn').textContent = 'Your move · ' + (me === 'w' ? 'White' : 'Black');
    $('#moveinput').disabled = false; $('#moveinput').focus();
    updatePeeks();
  }
  function clock() { const s = Math.floor((performance.now() - t0) / 1000); $('#gclock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function updatePeeks() {
    $('#gpeeks').textContent = peeksLeft === Infinity ? 'Peeks: unlimited' : 'Peeks left: ' + peeksLeft;
    $('#peek').disabled = $('#list').disabled = peeksLeft <= 0;
  }

  function position(g) {
    const pos = {}; const b = g.board();
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p) pos[B.FILES[f] + (8 - r)] = p.color + p.type.toUpperCase(); }
    return pos;
  }
  function drawBoard(reveal) {
    reveal = reveal || !!peekT;   // a move arriving mid-peek keeps the board shown
    const el = $('#gbd'), orient = me === 'w' ? 'white' : 'black';
    const aid = reveal ? 'full' : S.aid;
    el.parentElement.hidden = false;
    if (aid === 'none') { el.hidden = true; return; }
    el.hidden = false;
    const pos = position(game), opts = { orientation: orient, coords: true };
    const h = game.history({ verbose: true }), last = h[h.length - 1];
    if (aid === 'full') { opts.pieces = pos; if (last) opts.marks = { [last.from]: 'from', [last.to]: 'to' }; }
    if (aid === 'discs') opts.discs = pos;
    B.render(el, opts);
    el.classList.toggle('peeking', !!reveal);
  }

  function tryMove(txt) {
    const cmd = txt.trim().toLowerCase();
    if (['peek', 'p', '?'].includes(cmd)) { $('#moveinput').value = ''; peek(); return; }
    if (['list', 'l'].includes(cmd)) { $('#moveinput').value = ''; list(); return; }
    if (['repeat', 'r', 'again'].includes(cmd)) { $('#moveinput').value = ''; speak(lastSpoken || 'No move yet'); return; }
    if (thinking || game.turn() !== me || game.game_over()) return;
    if (!txt.trim()) return;
    const got = BC.moves.parse(game, txt), inp = $('#moveinput'), m = got.move ? game.move(got.move) : null;
    if (!m) {
      const nope = got.illegal; if (nope) illegal++;      // only a move that can't be played counts as an illegal try
      $('#gmsg').className = 'gmsg' + (nope ? ' bad' : '');
      $('#gmsg').textContent = got.ambiguous ? 'More than one ' + PNAME[got.piece] + ' can go to ' + got.to + '. Add where it comes from: ' + got.ambiguous.map(x => (x.piece === 'p' ? '' : x.piece.toUpperCase()) + x.from + x.to).join(' or ') + '.'
        : got.unreadable ? 'Can’t read “' + txt.trim() + '”. Write moves like e4, Nf3, Bxc4 or O-O.'
        : nope === 'castle' ? 'You can’t castle there now.'
        : nope === 'check' ? (game.in_check() ? 'You are in check, and that doesn’t stop it.' : 'That would leave your king in check.')
        : 'No ' + PNAME[got.piece] + ' of yours can go to ' + got.to + '.' + (got.piece === 'p' && /^[a-h][1-8]$/i.test(txt.trim()) ? ' For another piece, add its letter, like N' + got.to + '.' : '');
      inp.select(); inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 300);
      return;
    }
    inp.value = ''; $('#gmsg').textContent = ''; $('#piecelist').hidden = true;
    addToList(m);
    drawBoard();
    if (end()) return;
    botMove();
  }
  function botMove() {
    thinking = true;
    $('#gturn').textContent = 'Computer is thinking…';
    $('#moveinput').disabled = true;
    const g = game, t = performance.now();
    BC.bot.chooseAsync(game, Number(S.level)).then(m => new Promise(r => setTimeout(() => r(m), Math.max(0, 350 - (performance.now() - t))))).then(m => {
      if (g !== game || ended) return;      // resigned or restarted while the computer was thinking
      const done = game.move(m);
      addToList(done);
      const who = done.color === 'w' ? 'White' : 'Black';
      $('#lastmove').innerHTML = '<small>' + who + ' played</small><b>' + done.san + '</b>';
      speak(spoken(done.san));
      drawBoard();
      if (end()) return;
      ready();
    });
  }
  function addToList(m) {
    const ol = $('#movelist');
    if (m.color === 'w' || !ol.lastElementChild) { const li = document.createElement('li'); li.textContent = m.color === 'w' ? m.san : '… ' + m.san; ol.appendChild(li); }
    else ol.lastElementChild.textContent += '  ' + m.san;
  }

  /* ---------- aids ---------- */
  function usePeek() { if (peeksLeft <= 0) return false; peeksLeft--; peeksUsed++; updatePeeks(); return true; }
  /* Peek: hold to see the board, let go to hide it (like covering a card). One hold = one peek.
     A hold ends by itself after the "Longest peek" time; a quick tap, P key tap, or saying "peek" shows it for that time. */
  let peekHeld = false, peekStart = 0;
  function peekMs() { return (Number(S && S.peeklen) || 2) * 1000; }
  function peek(held) {
    if (thinking || peekT || !usePeek()) return false;
    peekHeld = !!held; peekStart = performance.now();
    const ms = peekMs();
    peekT = setTimeout(endPeek, ms);
    drawBoard(true); $('#peek').classList.add('held');
    const bar = $('#peekbar'); bar.hidden = false; const i = bar.querySelector('i');
    i.style.transition = 'none'; i.style.width = '100%';
    requestAnimationFrame(() => requestAnimationFrame(() => { i.style.transition = 'width ' + ms + 'ms linear'; i.style.width = '0%'; }));
    return true;
  }
  // Let go: hide at once, unless it was a quick tap (then the tap gets the full time).
  function releasePeek() {
    if (!peekT || !peekHeld) return;
    peekHeld = false;
    if (performance.now() - peekStart < 250) return;
    endPeek();
  }
  function endPeek() {
    clearTimeout(peekT); peekT = null; peekHeld = false;
    $('#peekbar').hidden = true; $('#peek').classList.remove('held');
    if (game) drawBoard();
    if (!$('#game').hidden && !matchMedia('(pointer: coarse)').matches) $('#moveinput').focus();
  }
  function listPieces(asHtml) {
    const pos = position(game), order = 'KQRBNP', out = { w: [], b: [] };
    Object.keys(pos).sort().forEach(s => out[pos[s][0]].push({ s, p: pos[s] }));
    const line = c => out[c].sort((a, b) => order.indexOf(a.p[1]) - order.indexOf(b.p[1])).map(x => (x.p[1] === 'P' ? '' : x.p[1]) + x.s).join(' ');
    return '<div class="plist"><span>White</span> ' + line('w') + '</div><div class="plist"><span>Black</span> ' + line('b') + '</div>';
  }
  function spokenList() {
    const pos = position(game), parts = [];
    Object.keys(pos).forEach(s => parts.push(B.pieceName(pos[s]) + ' on ' + s));
    return parts.join(', ');
  }
  function list() {
    if (thinking || !$('#piecelist').hidden || !usePeek()) return;
    lists++; const el = $('#piecelist'); el.innerHTML = listPieces(); el.hidden = false;
  }
  const WORDS = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' };
  function spoken(san) {
    if (san.startsWith('O-O-O')) return 'castles queen side' + (san.includes('+') ? ', check' : '');
    if (san.startsWith('O-O')) return 'castles king side' + (san.includes('+') ? ', check' : '');
    let s = san.replace(/[+#]/g, ''), out = [];
    const piece = WORDS[s[0]]; if (piece) { out.push(piece); s = s.slice(1); } else out.push('pawn');
    const promo = s.match(/=([QRBN])/); s = s.replace(/=[QRBN]/, '');
    const dest = s.slice(-2), pre = s.slice(0, -2).replace('x', '');
    if (pre) out.push(pre.split('').join(' '));
    out.push(san.includes('x') ? 'takes ' + dest.split('').join(' ') : dest.split('').join(' '));
    if (promo) out.push('promotes to ' + WORDS[promo[1]]);
    if (san.includes('#')) out.push('checkmate'); else if (san.includes('+')) out.push('check');
    return out.join(' ');
  }
  const V = BC.voice;
  const handsFree = () => V && V.supported && V.enabled();
  function speak(text) {
    lastSpoken = text;
    if ((S.speak !== 'on' && !handsFree()) || !V) return;
    V.speak(text);
  }

  /* ---------- hands-free ---------- */
  let pending = null;            // move waiting for "yes" when confirm is on
  let ambiguous = null, clarify = null, lastComplaint = 0;
  function resolveVoice(alts) {
    ambiguous = null;
    const legal = game.moves({ verbose: true });
    for (const a of alts) {
      for (const c of V.move(a)) {
        let m = null;
        if (/^x[a-h][1-8]$/.test(c)) { const l = legal.filter(x => x.to === c.slice(1) && x.captured); if (l.length === 1) m = l[0]; }
        else if (/^[a-h][1-8](=[QRBN])?$/.test(c)) {
          const to = c.slice(0, 2), pr = c[3] ? c[3].toLowerCase() : 'q';
          let l = legal.filter(x => x.to === to && x.piece === 'p' && (!x.promotion || x.promotion === pr));
          if (!l.length) l = legal.filter(x => x.to === to && (!x.promotion || x.promotion === pr));   // "d four" when only one piece can go there
          if (l.length === 1) m = l[0];
          else if (l.length > 1 && !ambiguous) ambiguous = { to, moves: l, heard: a };
        } else {
          const r = game.move(c, { sloppy: true }); if (r) { game.undo(); m = r; }
        }
        if (m) return { san: m.san, from: m.from, to: m.to, promotion: m.promotion, heard: a };
      }
    }
    if (ambiguous) return { ambiguous };
    return null;
  }
  function onVoice(alts) {
    const heardEl = $('#heard');
    if (!$('#setup').hidden) { if (alts.some(a => V.command(a) === 'next' || /\bstart\b/i.test(a))) start(); return; }
    if (!$('#over').hidden) { if (alts.some(a => V.command(a) === 'next' || /\b(again|play)\b/i.test(a))) start(); return; }
    for (const a of alts) {
      const c = V.command(a);
      if (pending && (V.yesno(a) === false || c === 'cancel' || c === 'stop')) { V.heard(heardEl, a, true); cancelPending(true); return; }
      if (pending && (V.yesno(a) === true || c === 'next')) { V.heard(heardEl, a, true); commitPending(); return; }
      if (c === 'repeat') { V.heard(heardEl, a, true); speak(lastSpoken || 'No move yet'); return; }
      if (c === 'peek') { V.heard(heardEl, a, true); peek(); return; }
      if (c === 'list') { V.heard(heardEl, a, true); list(); V.speak(spokenList()); return; }
      if (c === 'resign') { V.heard(heardEl, a, true); resign(); return; }
    }
    if (thinking || game.turn() !== me || game.game_over()) return;
    // Answer to "which piece?"
    if (clarify) {
      for (const a of alts) {
        if (V.command(a) === 'cancel' || V.yesno(a) === false) { clarify = null; V.heard(heardEl, a, true, alts); speak('Cancelled. Your move.'); $('#gmsg').textContent = ''; return; }
        const pt = V.tokens(a).find(t => t.piece); if (!pt) continue;
        const pick = clarify.moves.filter(x => x.piece === pt.piece.toLowerCase());
        if (pick.length === 1) { const m = pick[0]; clarify = null; V.heard(heardEl, a + ' → ' + m.san, true, alts); return go({ san: m.san, from: m.from, to: m.to, promotion: m.promotion, heard: a }); }
      }
      V.heard(heardEl, alts[0], false, alts); speak('Which piece? ' + clarify.names); return;
    }
    const m = resolveVoice(alts);
    if (m && m.ambiguous) {
      const kinds = [...new Set(m.ambiguous.moves.map(x => x.piece))];
      if (kinds.length === m.ambiguous.moves.length) {
        clarify = { moves: m.ambiguous.moves, names: kinds.map(k => PNAME[k]).join(' or ') };
        V.heard(heardEl, m.ambiguous.heard, true, alts);
        $('#gmsg').className = 'gmsg'; $('#gmsg').textContent = 'Which piece goes to ' + m.ambiguous.to + ': ' + clarify.names + '?';
        speak('Which piece to ' + m.ambiguous.to + '? ' + clarify.names + '?'); return;
      }
    }
    if (!m || m.ambiguous) {
      V.heard(heardEl, alts[0], false, alts);
      // Talk that has nothing chess-like in it (a cough, the TV, the page's own voice) is ignored silently.
      if (!alts.some(V.movey)) return;
      $('#gmsg').className = 'gmsg bad'; $('#gmsg').textContent = '“' + alts[0] + '” is not a legal move here. Say the piece and square, like “queen d four”.';
      // Speak the complaint at most once every 8 seconds, so it can never get into a loop with itself.
      if (Date.now() - lastComplaint > 8000) { lastComplaint = Date.now(); V.speak('Not legal. Try again.'); }
      return;
    }
    V.heard(heardEl, m.heard + ' → ' + m.san, true, alts);
    go(m);
  }
  function go(m) {
    const secs = S.confirm === 'on' ? 3 : Number(S.confirm || 0);   // 'on' = older saved setting
    if (secs > 0) { startPending(m, secs); return; }
    playMove(m);
  }
  /* Heard move waits on a countdown ring (like Lichess's premove cancel): plays unless cancelled. */
  let pendT = null;
  function startPending(m, secs) {
    cancelPending(false);
    pending = m;
    const el = $('#pending');
    el.hidden = false;
    el.innerHTML = '<svg class="ring" viewBox="0 0 36 36"><circle class="bg" cx="18" cy="18" r="16"/><circle class="fg" id="ringfg" cx="18" cy="18" r="16"/></svg>' +
      '<div class="pmove"><b>' + m.san + '</b><small>plays in ' + secs + ' s</small></div>' +
      '<button type="button" class="pbtn" id="pcancel" title="Cancel (Esc or say “no”)">✕</button><button type="button" class="pbtn ok" id="pnow" title="Play now (Enter or say “yes”)">✓</button>';
    $('#pcancel').onclick = () => cancelPending(true);
    $('#pnow').onclick = commitPending;
    $('#gmsg').textContent = '';
    speak(spoken(m.san));
    // The countdown starts once the move has been read out, so you always get the full time to cancel.
    const begin = () => {
      if (pending !== m) return;
      if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending) && S.speak !== 'off') { pendT = setTimeout(begin, 120); return; }
      const fg = $('#ringfg'); fg.style.transition = 'none'; fg.style.strokeDashoffset = '0';
      requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.transition = 'stroke-dashoffset ' + secs + 's linear'; fg.style.strokeDashoffset = '100.5'; }));
      pendT = setTimeout(commitPending, secs * 1000);
    };
    pendT = setTimeout(begin, 60);
  }
  function cancelPending(say) {
    clearTimeout(pendT); pendT = null;
    const had = !!pending; pending = null;
    const el = $('#pending'); if (el) { el.hidden = true; el.innerHTML = ''; }
    if (had && say) { speak('Cancelled. Your move.'); $('#moveinput').focus(); }
  }
  function commitPending() {
    if (!pending) return;
    const m = pending; cancelPending(false); playMove(m);
  }
  function playMove(m) {
    const done = game.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' });
    if (!done) return;
    $('#moveinput').value = ''; $('#gmsg').textContent = ''; $('#piecelist').hidden = true;
    addToList(done); drawBoard();
    if (end()) return;
    botMove();
  }

  /* ---------- end ---------- */
  function end() {
    if (!game.game_over()) return false;
    clearInterval(clockH); thinking = true; $('#moveinput').disabled = true;
    let title, won = false;
    if (game.in_checkmate()) { won = game.turn() !== me; title = won ? { full: 'Checkmate! You won with the pieces showing.', discs: 'Checkmate! You won with discs on the board.', grid: 'Checkmate! You won on an empty board.', none: 'Checkmate! You won with no board at all.' }[S.aid] : 'Checkmate. The computer won.'; }
    else if (game.in_stalemate()) title = 'Stalemate: a draw.' + (preset !== 'full' ? ' Careful: leave the king a square to move.' : '');
    else if (game.in_threefold_repetition()) title = 'Draw by repetition.';
    else if (game.insufficient_material()) title = 'Draw: not enough pieces to mate.';
    else title = 'Draw.';
    finish(title, won);
    return true;
  }
  // Resigning takes a second tap (or a second "resign"), so one slip can't end a long game.
  let armT = null;
  function disarm() { clearTimeout(armT); armT = null; const b = $('#gresign'); if (b) b.textContent = 'Resign'; }
  function resign() {
    if (!game || ended || game.game_over()) return;
    if (!armT) { $('#gresign').textContent = 'Tap again to resign'; if (handsFree()) speak('Say resign again to give up.'); armT = setTimeout(disarm, 5000); return; }
    disarm(); cancelPending(false); clearInterval(clockH); thinking = true; finish('You resigned.', false);
  }
  function finish(title, won) {
    if (ended) return; ended = true;
    const myMoves = game.history({ verbose: true }).filter(m => m.color === me).length;
    const r = { won, score: won ? 1000 - peeksUsed * 50 - myMoves : 0, ms: Math.round(performance.now() - t0), moves: myMoves, peeks: peeksUsed, illegal, lists, aid: S.aid, level: Number(S.level) };
    BC.progress.record('play-' + preset, 'games', r);
    setTimeout(() => {
      show('#over');
      $('#otitle').textContent = title;
      $('#oresult').innerHTML = '<ul class="stats"><li><b>' + myMoves + '</b> moves</li><li><b>' + peeksUsed + '</b> peeks</li><li><b>' + illegal + '</b> illegal tries</li><li><b>' + $('#gclock').textContent + '</b> time</li></ul>' +
        (won && !BC.progress.isBlind(r) ? '<p class="muted">To count as a blind win, play with an empty board or no board and at most 5 peeks.</p>' : '') +
        (won && peeksUsed === 0 && S.aid !== 'none' ? '<p class="newbest">No peeks at all. Try a harder board setting next.</p>' : '');
      B.render($('#obd'), { orientation: me === 'w' ? 'white' : 'black', coords: true, pieces: position(game) });
      $('#opgn').textContent = game.pgn({ max_width: 80 }).replace(/\[.*?\]\s*/g, '');
      $('#oagain').focus();
    }, 700);
    speak(title);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('play-page')) return;
    init();
    $('#pgo').onclick = start; $('#oagain').onclick = start; $('#osetup').onclick = () => { showRecord(); show('#setup'); };
    $('#moveform').onsubmit = e => { e.preventDefault(); tryMove($('#moveinput').value); };
    const pb = $('#peek');
    pb.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); try { pb.setPointerCapture(e.pointerId); } catch (x) {} peek(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pb.addEventListener(t, releasePeek));
    pb.addEventListener('contextmenu', e => e.preventDefault());
    pb.addEventListener('click', e => { if (e.detail === 0) peek(false); });   // keyboard Space/Enter on the button
    // On a phone the button can be below the board: pressing and holding the board itself peeks too.
    const gb = $('#gbd'); gb.classList.add('peekbtn');
    let holdT = null;      // a quick tap on the board does nothing, so it can't spend a peek by accident
    gb.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); try { gb.setPointerCapture(e.pointerId); } catch (x) {} clearTimeout(holdT); holdT = setTimeout(() => peek(true), 250); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => gb.addEventListener(t, () => { clearTimeout(holdT); releasePeek(); }));
    gb.addEventListener('contextmenu', e => e.preventDefault());
    $('#list').onclick = list; $('#say').onclick = () => speak(lastSpoken || 'No move yet');
    $('#gresign').onclick = resign;
    document.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('a,button,select,summary') && !['pnow', 'pcancel'].includes(e.target.id)) return;   // focused controls handle their own keys
      if (e.key === 'Enter' && !$('#setup').hidden && e.target.tagName !== 'SELECT') { e.preventDefault(); start(); return; }
      if (e.key === 'Enter' && !$('#over').hidden && e.target.tagName !== 'A' && e.target.id !== 'osetup') { e.preventDefault(); start(); return; }
      if (!$('#game').hidden && pending) {
        if (e.key === 'Escape') { e.preventDefault(); cancelPending(true); return; }
        if (e.key === 'Enter' && e.target.id !== 'moveinput') { e.preventDefault(); commitPending(); return; }
      }
      if ($('#game').hidden || e.target.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'p' && !e.repeat) peek(true); if (k === 'l') list(); if (k === 'r') speak(lastSpoken);
    });
  });
  document.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'p') releasePeek(); });
  window.addEventListener('blur', releasePeek);
  BC.play = { PRESETS, _game: () => game };
})(window.BC = window.BC || {});
