/* "Play it back": a short real game is played for you, then you play the same moves on the board from the start.
   Games come from games.js. The length grows on its own, or stays where you set it. */
(function (BC) {
  const B = BC.board, X = BC.l3;
  const STEPS = [2, 3, 5, 8, 10, 15, 20], KEY = 'blindchess.replay.level';
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const allowed = moves => Math.floor(moves / 5);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const num = ply => Math.floor(ply / 2) + 1 + (ply % 2 ? '…' : '.');
  const side = ply => ply % 2 ? 'Black' : 'White';

  function level() { let n = NaN; try { n = parseInt(localStorage.getItem(KEY), 10); } catch (e) {} return n >= 0 && n < STEPS.length ? n : 0; }
  function setLevel(n) { try { localStorage.setItem(KEY, String(n)); } catch (e) {} }
  // Clean game: one step longer. Fewer than half right first time: one step shorter.
  function nextLevel(n, ok, first, total) { return ok ? Math.min(STEPS.length - 1, n + 1) : first * 2 < total ? Math.max(0, n - 1) : n; }

  function pickGame(used) {
    const d = new Date(), today = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % GAMES.length;   // today's shared game stays unseen
    if (used.size >= GAMES.length - 1) used.clear();
    let i; do { i = Math.floor(Math.random() * GAMES.length); } while (i === today || used.has(i));
    used.add(i); return i;
  }

  BC.registerType('replay', {
    level: 2,
    title: 'Play it back',
    blurb: 'Watch a short game, move by move. Then play the same moves on the board, for both sides, from the start.',
    keys: 'Tap a piece, then its square, or drag it, or type the move. Space shows the next move sooner while you watch.',
    settings: ['coords', 'orientation'],
    counts: [1, 3, 5, 10], unit: 'games', noSprint: true, openSettings: true,
    modeKey: S => 'm' + S.length,
    selects: [
      { key: 'length', label: 'Length of the game', hint: 'One move means White and Black both play', options: [['auto', 'Grows with you']].concat(STEPS.map(n => [String(n), n + ' moves'])) },
      { key: 'view', label: 'While you watch', hint: 'Pieces on the board is the easiest', options: [['pieces', 'Pieces move on the board'], ['grid', 'Empty board, moves in writing'], ['none', 'No board, moves in writing']] },
      { key: 'pace', label: 'How the moves come', hint: 'Slower gives you time to say each move to yourself', options: [['2', 'One every 2 seconds'], ['3', 'One every 3 seconds'], ['5', 'One every 5 seconds'], ['me', 'When I press Next']] },
      { key: 'back', label: 'While you play it back', hint: 'An empty board is much harder', options: [['pieces', 'Pieces on the board'], ['grid', 'Empty board']] },
    ],
    defaults: { count: 3, coords: true, length: 'auto', view: 'pieces', pace: '2', back: 'pieces' },
    check: { n: 3, pass: 2, force: { length: '5', view: 'pieces', pace: '3', back: 'pieces' }, note: 'Three games of 5 moves. A game counts if at most 1 of its 10 moves needs a second try. Pass with 2.' },
  }, {
    start(api) { api.run.usedGames = new Set(); },
    ask(api) {
      const run = api.run, S = api.S, moves = S.length === 'auto' ? STEPS[level()] : Number(S.length), g = new Chess();
      const sans = GAMES[pickGame(run.usedGames)].split(' ').slice(0, moves * 2);
      run.rp = { moves, line: sans.map(s => g.move(s)), first: 0, tries: 0, slips: [], again: false };
      run.q = moves + ' moves';
      this.watch(api);
    },
    draw(api, o) {
      const p = api.run.rp, bd = api.$('#rbd'), hadFocus = bd.contains(document.activeElement);
      const m = o.last, marks = {}; if (m) { marks[m.from] = 'from'; marks[m.to] = 'to'; } if (o.sel) marks[o.sel] = 'to'; Object.assign(marks, o.marks);
      B.render(bd, { orientation: api.run.orient, coords: api.S.coords, pieces: o.pieces ? X.posOf(p.g) : null, marks, onClick: o.onClick });
      if (hadFocus && m && o.onClick) { const b = bd.querySelector('[data-sq="' + m.to + '"]'); if (b) b.focus({ preventScroll: true }); }
      if (m && o.pieces && !still()) {
        const a = bd.querySelector('[data-sq="' + m.from + '"]').getBoundingClientRect(), el = bd.querySelector('[data-sq="' + m.to + '"]'), z = el.getBoundingClientRect(), pc = el.querySelector('.pc');
        if (pc && pc.animate && !o.dropped) { el.style.zIndex = 3; bd.style.overflow = 'visible'; const an = pc.animate([{ transform: 'translate(' + (a.left - z.left) + 'px,' + (a.top - z.top) + 'px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); an.onfinish = () => { el.style.zIndex = ''; if (el.isConnected) bd.style.overflow = ''; }; }
      }
    },

    /* ---------- watch ---------- */
    watch(api) {
      const run = api.run, p = run.rp, S = api.S; clearTimeout(run.paceT);
      p.phase = 'watch'; p.at = 0; p.g = new Chess();
      api.el().className = 'custom replay';
      api.el().innerHTML = '<div class="phase" id="rphase">Watch ' + plural(p.moves, 'move') + '. You will play them back.</div><div class="moves live" id="rnow" aria-live="polite">Get ready</div>' +
        '<div class="board-wrap" id="rbd"></div><div class="row center-row"><button type="button" id="rnext">' + (S.pace === 'me' ? 'Next move' : 'Next move now') + ' <kbd>Space</kbd></button></div>';
      api.$('#rnext').onclick = () => this.step(api);
      if (S.view === 'none') api.$('#rbd').hidden = true; else this.draw(api, { pieces: S.view === 'pieces' });
      if (S.pace !== 'me') this.wait(api, () => this.step(api), 1200);
    },
    wait(api, fn, ms) { const run = api.run, p = run.rp, ph = p.phase; clearTimeout(run.paceT); run.paceT = setTimeout(() => { if (api.run === run && !run.finished && run.rp === p && p.phase === ph) fn(); }, ms); },
    step(api) {
      const run = api.run, p = run.rp, S = api.S; if (p.phase !== 'watch') return;
      if (p.at >= p.line.length) { this.playBack(api); return; }
      const m = p.line[p.at]; p.g.move(m.san); p.at++;
      api.$('#rnow').innerHTML = '<span class="mn">' + num(p.at - 1) + '</span> <span class="mv new">' + m.san + '</span>';
      if (S.view === 'pieces') this.draw(api, { pieces: true, last: m });
      if (api.voice) BC.voice.say(X.sayMove(m));
      const end = p.at >= p.line.length; if (end) api.$('#rnext').textContent = 'Play it back';
      if (S.pace !== 'me') this.wait(api, () => this.step(api), end ? 1800 : Number(S.pace) * 1000);
    },

    /* ---------- play it back ---------- */
    playBack(api) {
      const run = api.run, p = run.rp; clearTimeout(run.paceT);
      p.phase = 'back'; p.at = 0; p.first = 0; p.tries = 0; p.slips = []; p.sel = null; p.last = null; p.g = new Chess();
      api.el().innerHTML = '<div class="phase" id="rphase"></div><div class="board-wrap" id="rbd"></div><div class="rmsg" id="rmsg" role="status">Your turn. Play the game from the first move.</div>' +
        '<form class="nameform moveans" id="rform" autocomplete="off"><input id="rin" maxlength="8" placeholder="or type it: e4" aria-label="Type the move" spellcheck="false" autocapitalize="off"><button type="submit">Play</button></form>' +
        '<div class="row center-row"><button type="button" class="ghost" id="rhelp">Show me this move</button><button type="button" class="ghost" id="ragain">Watch again</button></div>';
      api.$('#rform').onsubmit = e => { e.preventDefault(); const i = api.$('#rin'), v = i.value; if (!v.trim()) return; i.value = ''; this.typed(api, v); };
      api.$('#rhelp').onclick = () => this.miss(api, null, true);
      api.$('#ragain').onclick = () => { p.again = true; this.watch(api); };
      this.drag(api); this.turn(api);
      if (api.voice) { BC.voice.forget(); BC.voice.say('Your turn. Play it back from the first move.'); }
    },
    turn(api, dropped) {
      const p = api.run.rp;
      api.$('#rphase').textContent = 'Move ' + (Math.floor(p.at / 2) + 1) + ' of ' + p.moves + ', ' + side(p.at) + ' to play';
      this.draw(api, { pieces: api.S.back === 'pieces', last: p.last, sel: p.sel, dropped, onClick: sq => this.tap(api, sq) });
    },
    tap(api, sq) {
      const p = api.run.rp; if (p.phase !== 'back' || p.skipClick) return;
      const pc = p.g.get(sq), mine = pc && pc.color === p.g.turn(), castle = p.sel && mine && pc.type === 'r' && (p.g.get(p.sel) || {}).type === 'k';
      if (!p.sel || (mine && !castle)) {
        // With an empty board every first tap is taken: saying "nothing there" would give the position away.
        if (!mine && api.S.back === 'pieces') { this.msg(api, pc ? 'It is ' + side(p.at) + '’s move.' : 'Tap the piece first.', true); return; }
        p.sel = p.sel === sq ? null : sq; this.turn(api, true); return;
      }
      const from = p.sel; p.sel = null; this.go(api, from, castle ? (sq[0] === 'h' ? 'g' : 'c') + sq[1] : sq);
    },
    // Mouse and pen can drag a piece. On touch the board stays tap-tap, so the page can still scroll.
    drag(api) {
      const bd = api.$('#rbd'), p = api.run.rp; let from = null, img = null, x = 0, y = 0;
      const end = () => { if (img) { img.style.transform = ''; img.closest('.sq').style.zIndex = ''; } bd.style.overflow = ''; from = img = null; };
      bd.addEventListener('pointerdown', e => {
        p.skipClick = false; const s = e.target.closest('.sq'); if (e.pointerType === 'touch' || e.button || !s || p.phase !== 'back') return;
        const pc = p.g.get(s.dataset.sq); if (!pc || pc.color !== p.g.turn() || api.S.back !== 'pieces') return;
        from = s.dataset.sq; img = s.querySelector('.pc'); x = e.clientX; y = e.clientY;
      });
      bd.addEventListener('pointermove', e => { if (!img) return; if (!e.buttons) { end(); return; } const dx = e.clientX - x, dy = e.clientY - y; if (Math.abs(dx) + Math.abs(dy) < 5) return; bd.style.overflow = 'visible'; img.closest('.sq').style.zIndex = 4; img.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; });
      bd.addEventListener('pointerup', e => {
        const f = from; end(); if (!f) return; const t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest('#rbd .sq');
        if (!s || s.dataset.sq === f) return; p.skipClick = true; setTimeout(() => { p.skipClick = false; }, 0); p.sel = null; this.go(api, f, s.dataset.sq, true);
      });
      bd.addEventListener('pointerleave', e => { if (img && e.pointerType === 'mouse') end(); });
    },
    typed(api, text) {
      const p = api.run.rp, got = BC.moves.parse(p.g, text);
      if (got.move) return this.go(api, got.move.from, got.move.to, false, got.move.promotion);
      this.msg(api, got.ambiguous ? 'Two pieces can go there. Add where it comes from, like ' + got.piece.toUpperCase() + got.ambiguous[0].from + got.to + '.' : got.illegal ? 'That move isn’t possible here.' : 'Can’t read that. Write moves like e4, Nf3 or O-O.', true);
    },
    go(api, from, to, dropped, promo) {
      const p = api.run.rp, want = p.line[p.at]; if (p.phase !== 'back') return;
      if (from === want.from && to === want.to && (!promo || promo === want.promotion)) return this.right(api, dropped);
      const m = p.g.moves({ verbose: true }).find(m => m.from === from && m.to === to);
      if (!m && api.S.back === 'pieces') { this.msg(api, 'That move isn’t possible here.', true); this.turn(api, true); return; }   // a slip of the hand, not of memory
      this.miss(api, m ? m.san : from + ' to ' + to);
    },
    right(api, dropped) {
      const p = api.run.rp, m = p.line[p.at]; if (!p.tries) p.first++;
      p.g.move(m.san); p.at++; p.tries = 0; p.last = m; p.sel = null;
      this.msg(api, num(p.at - 1) + ' ' + m.san + ' is right.');
      if (p.at >= p.line.length) return this.done(api);
      this.turn(api, dropped); if (api.voice) BC.voice.say('Yes.');
    },
    // First miss: one more try. Second miss, or "Show me": the move is played for you and the game goes on.
    miss(api, said, asked) {
      const p = api.run.rp, m = p.line[p.at]; if (p.phase !== 'back') return;
      p.sel = null; if (!p.tries) p.slips.push({ ply: p.at, san: m.san, said }); p.tries++;
      if (!asked && p.tries < 2) { this.msg(api, said + ' wasn’t played here. One more try.', true); this.turn(api, true); if (api.voice) BC.voice.say('Not that one. Try again.'); return; }
      const t = num(p.at) + ' ' + m.san + ' was the move.'; p.g.move(m.san); p.at++; p.tries = 0; p.last = m;
      this.msg(api, t + (p.at < p.line.length ? ' Go on from here.' : ''), true); if (api.voice) BC.voice.say('It was ' + X.sayMove(m) + '.');
      if (p.at >= p.line.length) return this.done(api);
      this.turn(api);
    },
    msg(api, t, bad) { const e = api.$('#rmsg'); if (e) { e.textContent = t; e.className = 'rmsg' + (bad ? ' bad' : ''); } },
    done(api) {
      const p = api.run.rp, S = api.S, total = p.line.length, ok = p.slips.length <= allowed(p.moves) && !p.again;
      p.phase = 'done'; api.run.phase = 'feedback'; this.draw(api, { pieces: true, last: p.last });
      let grow = '';
      if (S.length === 'auto') { const a = level(), b = nextLevel(a, ok, p.first, total); setLevel(b); grow = b > a ? ' Next game: ' + STEPS[b] + ' moves.' : b < a ? ' Next game is shorter: ' + STEPS[b] + ' moves.' : ' Next game: ' + STEPS[b] + ' moves again.'; }
      api.$('#rphase').textContent = p.first + ' of ' + total + ' moves right first time';
      api.$('#rform').remove(); api.$('#rhelp').parentNode.remove();
      api.$('#rmsg').className = 'rmsg'; api.$('#rmsg').innerHTML = p.slips.length ? '<ul class="changes">' + p.slips.map(s => '<li><b>' + num(s.ply) + ' ' + s.san + '</b>' + (s.said ? ', you tried ' + s.said : '') + '</li>').join('') + '</ul>' : 'Every move was right first time.';
      const why = p.again ? 'you watched it again, so this one doesn’t count.' : plural(p.slips.length, 'move') + ' slipped.';
      api.answer(ok, why + grow, { manual: true, okText: (p.slips.length ? 'Good. That counts.' : 'The whole game, from memory.') + grow, missLabel: p.slips.length ? p.slips[0].san : p.moves + ' moves' });
    },

    onKey(e, api) {
      const p = api.run.rp;
      if (p.phase === 'watch' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); this.step(api); }
      else if (p.phase === 'back' && /^[a-hNBRQKO]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) api.$('#rin').focus();   // start typing anywhere
    },
    spoken() { return ''; },
    voice(text, api) {
      const p = api.run.rp, V = BC.voice, cmd = V.command(text);
      if (p.phase === 'watch') { if (cmd === 'next') { this.step(api); return true; } return false; }
      if (p.phase !== 'back') return false;
      if (/\b(show me|help)\b/i.test(text)) { this.miss(api, null, true); return true; }
      const m = X.fromVoice(p.g, [text]); if (!m) return false;
      this.go(api, m.from, m.to, false, m.promotion); return true;
    },
  });
  BC.replay = { STEPS, nextLevel, allowed };
})(window.BC = window.BC || {});
