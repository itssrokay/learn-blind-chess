/* The home page: today's game, the replay, and blind play in stretches. Sight = moves followed with nothing on screen. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), app = $('#app');
  const FILES = 'abcdefgh', NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  const SQUARES = []; for (let r = 8; r > 0; r--) for (const f of FILES) SQUARES.push(f + r);
  const CHECKS = [2, 4, 6, 8, 10, 13, 16, 20, 25, 30, 35, 40];
  const say = t => { $('#live').textContent = t; };
  const pic = p => '<svg aria-hidden="true"><use href="#' + p + '"/></svg>';
  const label = p => p ? (p[0] === 'w' ? 'white ' : 'black ') + NAME[p[1].toLowerCase()] : 'nothing';
  const a = p => p ? 'a ' + label(p) : 'nothing';
  const moveNo = ply => Math.ceil(ply / 2);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const rnd = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- drills as repairs: what broke picks the drill ---------- */
  const REPAIRS = {
    follow: ['A capture slipped past you', 'Follow the moves', 'short bursts of moves, then what was taken and what stands there now'],
    knight: ['You lost track of a knight', 'Knight hops', 'every square a knight can reach'],
    stale: ['A quiet move slipped past you', 'Stale board', 'the board freezes while the moves go on'],
    reach: ['A long-range piece was in the wrong place', 'Piece reach', 'how far rooks, bishops and queens can go'],
    diag: ['A bishop was on the wrong colour', 'Diagonal check', 'which squares share a diagonal'],
    flash: ['You mixed up a piece that never moved', 'Flash position', 'see a position for a moment, then rebuild it'],
  };
  const lightSq = s => (FILES.indexOf(s[0]) + +s[1]) % 2 === 0;
  function repairFor(x) {
    const m = x.ply ? R.moves[x.ply - 1] : null, t = (x.q.kind === 'where' ? x.q.p : x.v || x.q.truth || '')[1];
    if (t === 'B' && x.q.kind === 'where' && x.v !== 'captured' && lightSq(x.v) !== lightSq(x.q.home)) return 'diag';
    if (!m) return 'flash';
    if (m.captured) return 'follow';
    if (m.piece === 'n') return 'knight';
    if (x.stale) return 'stale';
    return 'rbq'.includes(m.piece) ? 'reach' : 'stale';
  }

  /* ---------- saved in this browser ---------- */
  const KEY = 'blindchess.sight.v1', AID_IDS = ['none', 'grid', 'frozen'];
  const LEVELS = [[0, 'Very easy'], [1, 'Easy'], [3, 'Medium'], [5, 'Hard']];
  const esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  let db = { runs: [], voice: false, aid: 'none', level: 1, game: null, repair: null };
  // A run: { day, aid, sight, asked }. The day is used up when the lights go out, whatever happens next.
  const good = r => r && typeof r.day === 'string' && Number.isInteger(r.sight) && r.sight >= 0 && r.sight <= 40 && AID_IDS.includes(r.aid);
  function read() { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.runs) ? d : null; } catch (e) { return null; } }
  { const d = read(); if (d) db = { runs: d.runs.filter(good), voice: d.voice === true, aid: AID_IDS.includes(d.aid) ? d.aid : 'none', level: LEVELS.some(x => x[0] === d.level) ? d.level : 1, game: goodGame(d.game), repair: Object.keys(REPAIRS).includes(d.repair) ? d.repair : null }; }
  // An unfinished game against the computer: only moves chess.js accepts are taken back in.
  function goodGame(g) {
    if (!g || !Array.isArray(g.moves) || !g.moves.length || g.moves.length % 2 || g.moves.length > 600) return null;
    const c = new Chess(); if (!g.moves.every(x => typeof x === 'string' && c.move(x)) || c.game_over()) return null;
    const int = (v, lo, hi, d) => Number.isInteger(v) && v >= lo && v <= hi ? v : d;
    return { moves: g.moves, len: int(g.len, 1, 20, 3), slips: int(g.slips, 0, 9999, 0), strip: Array.isArray(g.strip) ? g.strip.map(x => x ? 1 : 0) : [], aid: AID_IDS.includes(g.aid) ? g.aid : 'none', level: LEVELS.some(x => x[0] === g.level) ? g.level : 1,
      tries: (Array.isArray(g.tries) ? g.tries : []).filter(t => t && Number.isInteger(t.ply) && t.ply >= 0 && t.ply < g.moves.length && ['dark', 'back'].includes(t.kind) && typeof t.name === 'string' && t.name.length < 12 && typeof t.why === 'string' && t.why.length < 200).slice(0, 500).map(t => ({ ply: t.ply, kind: t.kind, name: t.name, why: t.why, from: SQUARES.includes(t.from) ? t.from : null, to: SQUARES.includes(t.to) ? t.to : null })) };
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } };
  // Another tab may have saved since: take its runs before changing ours.
  const refresh = () => { const d = read(); if (d) db.runs = d.runs.filter(good); };
  const today = () => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
  const dayNo = () => { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5); };
  const counted = () => db.runs.filter(r => r.aid === 'none' && r.asked);
  // Sight = median of the last three counted runs, played with nothing on screen.
  function sight() { const s = counted().slice(-3).map(r => r.sight).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; }

  /* ---------- voice out ---------- */
  const V = BC.voice, canSpeak = 'speechSynthesis' in window, free = () => V.supported && V.enabled();
  let lastSaid = '';
  function speak(t) { lastSaid = t; if (db.voice || free()) V.speak(cap(t)); }
  function words(m) {
    if (m.flags.includes('k')) return 'castles king side' + tail(m); if (m.flags.includes('q')) return 'castles queen side' + tail(m);
    const from = /^[NBRQ]([a-h]?[1-8]?)x?[a-h][1-8]/.exec(m.san), dis = from && from[1] ? ' from ' + m.from : '';
    return NAME[m.piece] + dis + (m.captured ? ' takes ' : ' to ') + m.to + (m.promotion ? ', becomes a ' + NAME[m.promotion] : '') + tail(m);
  }
  const tail = m => /#/.test(m.san) ? ', checkmate' : /\+/.test(m.san) ? ', check' : '';
  const cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- tracker: every piece keeps the id of its starting square ---------- */
  function first() { const b = {}, c = new Chess(); SQUARES.forEach(s => { const p = c.get(s); if (p) b[s] = { id: s, p: p.color + p.type.toUpperCase() }; }); return b; }
  function advance(b, m) {
    const n = Object.assign({}, b), pc = n[m.from]; delete n[m.from];
    if (m.flags.includes('e')) delete n[m.to[0] + m.from[1]];
    n[m.to] = m.promotion ? { id: pc.id, p: m.color + m.promotion.toUpperCase() } : pc;
    if (/[kq]/.test(m.flags)) { const r = m.from[1], k = m.flags.includes('k'), x = (k ? 'h' : 'a') + r; n[(k ? 'f' : 'd') + r] = n[x]; delete n[x]; }
    return n;
  }
  const find = (b, id) => Object.keys(b).find(s => b[s].id === id) || null;

  /* ---------- the current run ---------- */
  let R = null;
  function newRun(o) { R = Object.assign({ moves: [], boards: [first()], ply: 0, start: 0, cleared: 0, wrongAll: [], tries: [], strip: [], over: false }, o); return R; }
  function push(m) { R.moves.push(m); R.boards.push(advance(R.boards[R.boards.length - 1], m)); }

  /* Four questions in random order: something new, something new or old, something old, and one "where is it now".
     Old = settled before the last check, so remembering only the latest moves isn't enough. */
  function questions(from, to) {
    const A = R.boards[from], B = R.boards[to], S = R.boards[R.start], out = [], used = new Set();
    const id = (b, s) => b[s] ? b[s].id : '', free = s => !used.has(s);
    const add = list => { const s = rnd(list.filter(free)); if (!s) return false; used.add(s); out.push({ kind: 'what', sq: s, truth: B[s] ? B[s].p : '' }); return true; };
    const touched = new Set(); R.moves.slice(R.start, to).forEach(m => { touched.add(m.from); touched.add(m.to); });
    const fresh = SQUARES.filter(s => id(A, s) !== id(B, s)), old = SQUARES.filter(s => id(A, s) === id(B, s) && touched.has(s)), home = SQUARES.filter(s => id(A, s) === id(B, s) && B[s] && !touched.has(s));
    const all = Object.keys(S).map(s => ({ home: s, id: S[s].id, p: S[s].p, now: find(B, S[s].id), was: find(A, S[s].id) }));
    const kinds = [all.filter(x => x.now !== x.was), all.filter(x => x.now === x.was && x.now !== x.home), all.filter(x => x.now === x.home)].filter(k => k.length);
    const x = rnd(rnd(kinds)); used.add(x.home); if (x.now) used.add(x.now);
    out.push({ kind: 'where', id: x.id, p: x.p, home: x.home, truth: x.now || 'captured', end: x.now ? B[x.now].p : x.p });
    add(rnd([fresh.filter(s => B[s]), fresh.filter(s => !B[s])])) || add(fresh) || add(home);
    add(rnd([fresh, old, home])) || add(home);
    add(old) || add(home);
    while (out.length < 4 && add(SQUARES));
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  // Two more about a moment earlier in the stretch: "What was on g4 after move 6?"
  function pastQuestions(from, to) {
    if (to - from < 6) return [];
    const at = from + 2 * (1 + Math.floor(Math.random() * ((to - from) / 2 - 2))), l = questions(from, at);
    return [l.find(q => q.kind === 'where' && q.truth !== q.home) || l.find(q => q.kind === 'what' && q.truth), l.find(q => q.kind === 'what' && R.boards[to][q.sq] !== R.boards[at][q.sq]) || l.filter(q => q.kind === 'what').pop()].filter((q, i, a) => q && a.indexOf(q) === i).map(q => Object.assign({ at: at }, q));
  }

  /* When did the answer stop being true? That is the change the learner missed. */
  function diagnose(q, ans, ply) {
    const B = R.boards, is = k => q.kind === 'what' ? (B[k][q.sq] ? B[k][q.sq].p : '') === ans : (find(B[k], q.id) || 'captured') === ans;
    let k = ply; while (k >= 0 && !is(k)) k--;
    const saw = q.kind === 'what' ? 'You saw ' + a(ans) + ' on ' + q.sq : ans === 'captured' ? 'You thought the ' + label(q.p) + ' from ' + q.home + ' was gone' : 'You saw the ' + label(q.p) + ' from ' + q.home + (ans === q.home ? ' still at home' : ' on ' + ans);
    const mv = p => 'move ' + moveNo(p) + ', ' + (R.moves[p - 1].color === 'w' ? 'White’s ' : 'Black’s ') + R.moves[p - 1].san;
    if (k >= 0) return { ply: k + 1, stale: true, why: 'That was true until ' + mv(k + 1) + '.', text: saw + '. That was true until ' + mv(k + 1) + (k < R.start ? ', before the lights went out' : '') + '. ' + fact(q, ply) };
    // Never true: point at the move that put the square or piece as it is now, if any.
    const key = i => q.kind === 'what' ? (B[i][q.sq] ? B[i][q.sq].id : '') : (find(B[i], q.id) || 'captured');
    let j = ply; while (j > 0 && key(j - 1) === key(ply)) j--;
    if (j > 0) return { ply: j, stale: false, why: 'The last change there was ' + mv(j) + '.', text: saw + '. That was never true here. The last change there was ' + mv(j) + '. ' + fact(q, ply) };
    return { ply: null, stale: false, why: 'Nothing had changed there all game.', text: saw + '. Nothing has changed there all game. ' + fact(q, ply) };
  }
  function fact(q, ply) {
    if (q.at) return 'After move ' + moveNo(q.at) + ', ' + (q.kind === 'what' ? q.sq + (q.truth ? ' held ' + a(q.truth) : ' was empty') : 'the ' + label(q.p) + ' from ' + q.home + (q.truth === 'captured' ? ' was captured' : q.truth === q.home ? ' was still at home' : ' was on ' + q.truth)) + '.';
    if (q.kind === 'what') return 'Now ' + q.sq + (q.truth ? ' holds ' + a(q.truth) : ' is empty') + '.';
    return cap('the ' + label(q.p) + ' from ' + q.home) + (q.end && q.end !== q.p ? ', now a ' + NAME[q.end[1].toLowerCase()] + ',' : '') + (q.truth === 'captured' ? ' was captured' : q.truth === q.home ? ' is still at home' : ' is on ' + q.truth) + '.';
  }

  /* ---------- drawing ---------- */
  const pieces = b => ['w', 'b'].map(c => (c === 'w' ? 'White: ' : 'Black: ') + Object.keys(b).filter(s => b[s].p[0] === c).map(s => NAME[b[s].p[1].toLowerCase()] + ' ' + s).join(', ')).join('. ');
  function board(b, o) {
    o = o || {}; const T = o.click ? 'button' : 'div';
    return '<div class="bdw"><div class="bd ' + (o.cls || '') + '" ' + (o.click ? 'role="group" aria-label="Board: choose a square. Arrow keys move around it."' : 'role="img" aria-label="' + (o.alt || 'Chess board') + (b ? '. ' + pieces(b) : '') + '"') + '>' + SQUARES.map((s, i) => {
      const p = b && b[s] && b[s].p, d = (FILES.indexOf(s[0]) + +s[1]) % 2 === 1;
      return '<' + T + (o.click ? ' type="button" data-sq="' + s + '" aria-label="' + s + '" tabindex="' + (s === 'a1' ? 0 : -1) + '"' : '') + ' class="sq' + (d ? ' d' : '') + (o.mark && o.mark.includes(s) ? ' m' : '') + (o.ring && o.ring.includes(s) ? ' x' : '') + (o.bad && o.bad.includes(s) ? ' bad' : '') + '" style="--o:' + (o.fade ? Math.max(0, (Math.floor(i / 8) - 1) / 6).toFixed(2) : 1) + '">' + (p ? pic(p) : '') +
        (s[0] === 'a' ? '<i class="r">' + s[1] + '</i>' : '') + (s[1] === '1' ? '<i class="f">' + s[0] + '</i>' : '') + '</' + T + '>';
    }).join('') + '</div></div>';
  }
  let keys = null, shownAt = 0, hear = null;
  const vbar = document.createElement('div'); vbar.className = 'voicebar'; let mounted = false;
  const settled = () => performance.now() - shownAt > 300; // a double tap must not reach the next screen
  function view(html, dark, onKey, onHear) {
    stopCount(); hear = onHear || null;
    app.innerHTML = html; shownAt = performance.now(); document.body.classList.toggle('dark', !!dark); keys = onKey || null; window.scrollTo(0, 0);
    const slot = $('#vslot'); if (slot) { if (!mounted) { mounted = true; V.mount(vbar, () => { if (free() && lastSaid && hear) V.speak(lastSaid); }); } else if (free()) V.start(); slot.appendChild(vbar); } else if (mounted) { const keep = free(); V.stop(); if (keep) lastSaid = ''; }
    const h = app.querySelector('[data-focus]'); if (h) { if (!/^(BUTTON|A|INPUT)$/.test(h.tagName)) h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  /* Hands-free: every screen says what it listens for. h = { next, answer(text) → true when understood }. */
  V.listen(alts => {
    const h = hear; if (!h || !settled()) return;
    const el = $('#heard'), cmds = alts.map(V.command).filter(Boolean), cmd = cmds[0];
    if (h.answer && alts.some(t => h.answer(t, cmd))) return;
    if (cmd === 'repeat') { V.speak(lastSaid || 'Nothing to repeat yet.'); return; }
    if (cmd === 'next' && h.next) { h.next(); return; }
    if (el && alts.some(V.chessy)) V.heard(el, alts[0], false, alts);
  });
  const on = (sel, fn) => app.querySelectorAll(sel).forEach(e => e.addEventListener('click', () => { if (settled()) fn(e); }));
  document.addEventListener('keydown', e => { if (keys && !e.ctrlKey && !e.metaKey && !e.altKey) keys(e); });
  // Space or Enter moves on, unless a control has the focus and handles it itself.
  const forward = fn => e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !(document.activeElement && document.activeElement.closest('button,a,input'))) { e.preventDefault(); if (settled()) fn(); } };
  function seg(name, legend, opts, val) {
    return '<fieldset class="seg"><legend>' + legend + '</legend>' + opts.map(x => '<label><input type="radio" name="' + name + '" value="' + x[0] + '"' + (String(val) === String(x[0]) ? ' checked' : '') + '>' + x[1] + '</label>').join('') + '</fieldset>';
  }
  const AIDS = [['none', 'Nothing'], ['grid', 'Empty board'], ['frozen', 'Frozen board']];
  const setup = () => seg('aid', 'What stays on screen', AIDS, db.aid) + (canSpeak ? seg('voice', 'Say the moves aloud', [['off', 'Off'], ['on', 'On']], db.voice ? 'on' : 'off') : '');
  function wire() { app.querySelectorAll('input[type=radio]').forEach(i => i.addEventListener('change', () => { if (i.name === 'aid') db.aid = i.value; if (i.name === 'voice') db.voice = i.value === 'on'; save(); const n = $('#aidnote'); if (n) n.innerHTML = aidNote(); })); }
  const aidNote = () => { const open = R && R.daily && !db.runs.some(r => r.day === today()); return (db.aid === 'none' ? (open ? 'This is your one counted try today. It starts when the lights go out.' : 'Practice, with nothing on screen.') : (db.aid === 'grid' ? 'An empty board to think on.' : 'The board freezes and stops updating. The gentlest way in.') + (open ? ' Today’s game then won’t count towards your Sight.' : '')); };

  /* ---------- home ---------- */
  const STAGES = [['First dark', 1, 5, 'Follow or play five moves without the board.'], ['Both ends', 6, 10, 'Your own openings blind, then mate with the queen.'], ['The middle', 11, 20, 'Captures, trades and castling in strange positions.'], ['Long game', 21, 30, 'Whole games. They are saved at every check, so you can finish one tomorrow.'], ['Blindfold player', 31, 40, 'Two full games on different days. No board, no peeks.']];
  function home() {
    stopSpeech(); R = null; refresh(); const s = sight(), done = db.runs.some(r => r.day === today()), nc = Math.min(3, counted().length);
    const c = new Chess(); let b = first(); GAMES[(dayNo() - 1) % GAMES.length].split(' ').slice(0, 14).forEach(x => { b = advance(b, c.move(x)); });
    view('<div class="w"><header class="top"><a href="#top">Blind Chess</a><nav><a href="#road">Your road</a><a href="drills.html">Drills</a><a href="tips.html">Tips</a></nav></header>' +
      '<section class="hero" id="top"><div><h1 data-focus>How far can you see?</h1><p>A real game is read to you, one move at a time, with the board hidden. Go as far as you can. Then see the exact move where your picture broke.</p>' +
      '<button class="go big" id="daily">' + (done ? 'Play today’s game again' : 'Play today’s game') + '</button></div>' + board(b, { cls: 'fade', fade: true, alt: 'A chess position whose far side fades away' }) + '</section></div>' +
      '<section class="today"><div class="w"><h2>Two ways to go dark</h2><ul class="plan"><li><h3>Follow today’s game</h3><p>The same game for everyone, every day. Four quick questions at each check. ' + (done ? 'You’ve used today’s counted try, so this one is practice.' : 'About five minutes.') + '</p><button id="daily2">' + (done ? 'Practise it again' : 'Follow the game') + '</button></li>' +
      '<li><h3>Play the computer blind</h3><p>You play White. After each stretch you play the moves back on a board, answer a few questions, then walk through the game with every wrong try marked.</p>' + seg('len', 'First stretch', [[2, '2 moves'], [3, '3 moves'], [5, '5 moves'], [8, '8 moves']], 3) + seg('level', 'Computer strength', LEVELS, db.level) + '<div class="row">' + (db.game ? '<button class="go" id="resume">Go on from move ' + (db.game.moves.length / 2 + 1) + '</button>' : '') + '<button id="blind">' + (db.game ? 'Start a new game' : 'Play the computer') + '</button></div></li>' +
      '<li class="warm"><div><h3>Something easier first: play it back</h3><p>Watch a short game with the pieces showing, then play the same moves on the board yourself. It starts at 2 moves and grows to 20.</p></div><a class="btn" href="drill.html?d=replay">Watch a short game</a></li></ul>' +
      '<p class="more">Rather practise a clean finish? Mate blind <a href="play.html?start=kq">with the queen</a> or <a href="play.html?start=kr">with the rook</a>. For a clock, peeks and the black pieces, set up a <a href="play.html?start=full">full blind game</a>. If you don’t yet know where f6 is, <a href="drill.html?d=find">learn the squares first</a>.</p></div></section>' +
      '<section class="road" id="road"><div class="w"><h2>Your road is 40 moves long</h2><div class="sight">' + (s === null ? '<span>Play today’s game with nothing on screen and your first number appears here. It is called Sight: how many moves you can follow before your picture breaks.</span>' : '<b>' + s + '</b><span>Your Sight: how many moves you can follow with nothing on screen. ' + (nc === 3 ? 'It is the middle of your last three counted games, so one lucky or bad day barely moves it.' : 'So far it comes from ' + plural(nc, 'game') + '. After three it settles down.') + '</span>') + '</div><ol class="stages">' +
      STAGES.map(x => { let o = ''; for (let i = x[1]; i <= x[2]; i++) o += '<span class="' + (s !== null && i <= s ? 'on' : '') + '">' + (i === x[2] ? i : '') + '</span>'; return '<li><div><h3>' + x[0] + '</h3><p class="soft">' + x[3] + '</p></div><div class="cells" role="img" aria-label="Moves ' + x[1] + ' to ' + x[2] + '">' + o + '</div></li>'; }).join('') + '</ol></div></section>' +
      '<section class="fix" id="fix"><div class="w"><h2>Drills are for repairs</h2><p style="margin-top:14px;max-width:38em">You don’t work through them in order. When your picture breaks, the way it broke picks the drill.</p>' + (db.repair ? repairCard(db.repair, 'From your last game: ') : '') + '<dl>' +
      Object.keys(REPAIRS).map(k => '<div><dt>' + REPAIRS[k][0] + '</dt><dd><a href="drill.html?d=' + k + '">' + REPAIRS[k][1] + '</a>: ' + REPAIRS[k][2] + '.</dd></div>').join('') + '</dl><p class="more">There are more in <a href="drills.html">all drills</a>, and <a href="tips.html">tips and tricks</a> shows the shortcuts strong players use.</p></div></section>' +
      '<footer><div class="w row" style="justify-content:space-between"><span>Progress is saved in this browser only. Games from <a href="https://lichess.org">lichess.org</a>. Pieces by Colin M.L. Burnett (<a href="https://www.gnu.org/licenses/gpl-2.0.txt">GPLv2+</a>). Rules by <a href="https://github.com/jhlywa/chess.js">chess.js</a>. Font: Atkinson Hyperlegible Next.</span>' + (db.runs.length ? '<button class="plain" id="reset">Clear my Sight</button>' : '') + '</div></footer>');
    on('#daily,#daily2', daily); on('#blind', () => blindIntro(+app.querySelector('[name=len]:checked').value));
    if (db.game) on('#resume', resume);
    app.querySelectorAll('[name=level]').forEach(i => i.addEventListener('change', () => { db.level = +i.value; save(); }));
    on('#reset', e => { if (e.dataset.sure) { db.runs = []; db.repair = null; save(); home(); } else { e.dataset.sure = 1; e.textContent = 'Tap again to clear it'; } });
  }
  const repairCard = (k, pre) => '<div class="repair"><p><b>' + (pre || '') + (pre ? REPAIRS[k][0][0].toLowerCase() + REPAIRS[k][0].slice(1) : REPAIRS[k][0]) + '.</b> ' + REPAIRS[k][1] + ' trains this: ' + REPAIRS[k][2] + '.</p><a class="btn go" href="drill.html?d=' + k + '">Open ' + REPAIRS[k][1] + '</a></div>';
  function stopSpeech() { if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} }

  /* ---------- follow a game ---------- */
  function daily() { follow(dayNo() % GAMES.length, 0, true); }
  function follow(gi, start, isDaily) {
    newRun({ mode: 'follow', gi: gi, daily: isDaily, start: start, ply: start });
    const c = new Chess(); GAMES[gi].split(' ').forEach(x => push(c.move(x)));
    R.checks = CHECKS.map(n => start + n * 2).filter(p => p <= R.moves.length);
    if (R.checks[R.checks.length - 1] !== R.moves.length) R.checks.push(R.moves.length);
    R.last = start;
    intro(isDaily ? 'Today’s game' : 'Start again from move ' + (moveNo(start) + 1), 'Look at the position. When you’re ready, turn the lights out and the moves begin.', R.boards[start], () => step());
  }
  function intro(title, text, b, begin) {
    view('<div class="stage"><div class="bar"><span></span><span class="right"><span id="vslot"></span><button class="plain" id="quit">Back</button></span></div><div class="duo intro">' + board(b, { alt: 'The position when the lights go out' }) + '<div><h2 data-focus>' + title + '</h2><p style="margin:12px 0 18px">' + text + '</p>' + setup() + '<p id="aidnote" style="min-height:3em;margin-bottom:14px">' + aidNote() + '</p><button class="go big" id="out">Turn the lights out</button></div></div></div>', false, null, { next: () => $('#out').click() });
    speak(title + '. Say ready when you want the lights out.'); wire(); on('#quit', home);
    on('#out', () => { R.aid = db.aid; try { history.pushState(null, ''); } catch (e) {} if (R.daily) claim(); lightsOut(begin); });
  }
  // The first try of the day is claimed as the lights go out and updated after every check, so stopping or reloading can't hide it.
  function claim() { refresh(); const d = today(); if (db.runs.some(r => r.day === d)) return; R.entry = { day: d, aid: R.aid, sight: 0, asked: false }; db.runs.push(R.entry); R.saved = save(); }
  function record(asked) { if (!R.entry) return; refresh(); let e = db.runs.find(r => r.day === R.entry.day); if (!e) db.runs.push(e = R.entry); e.sight = R.cleared; e.asked = e.asked || asked; R.entry = e; R.saved = save(); }
  function lightsOut(then) {
    const run = R, bd = app.querySelector('.bd'); if (R.aid !== 'frozen') bd.classList.add('going');
    document.body.classList.add('dark'); app.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); say('Lights out');
    setTimeout(() => { if (R === run) then(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 50 : 1300);
  }
  const shown = () => R.aid === 'grid' ? board(null, { alt: 'Empty board' }) : R.aid === 'frozen' ? board(R.boards[R.frozen === undefined ? R.start : R.frozen], { cls: 'frz', alt: 'The board as it was when the lights went out' }) : '';
  const bar = (t, pct) => '<div class="bar"><span>' + t + '</span><span class="right"><span id="vslot"></span><button class="plain" id="quit">' + (R.mode === 'play' ? 'Stop' : 'Stop here') + '</button></span></div><div class="meter"><i style="width:' + pct + '%"></i></div>';

  function step() {
    if (R.checks.includes(R.ply) && R.ply > R.last) return check(R.last, R.ply);
    const m = R.moves[R.ply]; R.ply++;
    const next = R.checks.find(p => p >= R.ply), sh = shown(), who = m.color === 'w' ? 'White' : 'Black', n = moveNo(R.ply);
    view('<div class="stage">' + bar('Move ' + n, 100 * (R.ply - R.last) / (next - R.last)) + '<div class="duo' + (sh ? '' : ' solo') + '">' + sh + '<div><p class="soft">' + who + ' plays</p><div class="said" role="heading" aria-level="1" data-focus>' + m.san + '</div><p class="words">' + cap(words(m)) + '</p><button class="go big" id="nx">' + (R.ply === next ? 'Check my picture' : 'Next move') + '</button></div></div></div>', true, forward(step), { next: step });
    say(who + ', ' + words(m)); speak(words(m)); on('#nx', step); on('#quit', () => finish(false));
  }

  /* ---------- a check ---------- */
  function check(from, to) { R.qs = questions(from, to).concat(R.mode === 'play' ? pastQuestions(from, to) : []); R.qi = 0; R.ans = []; R.checkAt = to; record(true); ask(); }
  function ask() {
    const leave = () => R.fixing ? fixed() : finish(false);
    const q = R.qs[R.qi], what = q.kind === 'what', when = q.at ? ' after move ' + moveNo(q.at) + '?' : '', text = what ? (q.at ? 'What was on ' + q.sq + when : 'What is on ' + q.sq + ' now?') : q.at ? 'Where was the ' + label(q.p) + ' that ' + (R.start ? 'stood on ' + q.home + ' when the lights went out,' : 'started on ' + q.home + ',') + when : 'Where is the ' + label(q.p) + (R.start ? ' that was on ' + q.home + ' when the lights went out?' : ' that started on ' + q.home + '?');
    view('<div class="stage">' + bar('Question ' + (R.qi + 1) + ' of ' + R.qs.length + ', move ' + moveNo(q.at || R.checkAt), 100 * R.qi / R.qs.length) + '<div class="duo solo ans"><div><div class="ask" role="heading" aria-level="1" data-focus>' + text + '</div>' +
      (what ? '<div class="pick">' + 'wb'.split('').map(c => 'KQRBNP'.split('').map(p => '<button type="button" data-a="' + c + p + '" aria-label="' + cap(label(c + p)) + '">' + pic(c + p) + '</button>').join('')).join('') + '<button type="button" class="wide" data-a="">It’s empty</button></div>'
        : board(null, { click: true }) + '<div class="row" style="margin-top:14px"><button type="button" data-sq="captured">It was captured</button></div>') + '<p class="heard" id="heard"></p></div></div></div>', true, what ? null : gridKeys, { answer: t => heardAnswer(t, what) });
    speak(text); on('[data-a]', e => answer(e.dataset.a)); on('[data-sq]', e => answer(e.dataset.sq)); on('#quit', leave); q.text = what && !q.at ? 'What was on ' + q.sq + ' after move ' + moveNo(R.checkAt) + '?' : text;
  }
  function heardAnswer(t, what) {
    if (what) { const p = V.piece(t); if (!p || p === 'none') return false; if (p[0] === '?') { $('#heard').textContent = 'White or black ' + NAME[p[1].toLowerCase()] + '?'; V.speak('White or black?'); return true; } answer(p === 'empty' ? '' : p); return true; }
    if (/\b(captured|gone|taken|off the board)\b/i.test(t)) { answer('captured'); return true; }
    const s = V.square(t); if (!s) return false; answer(s); return true;
  }
  // Arrow keys walk the answer board, so it doesn't take dozens of Tabs.
  function gridKeys(e) {
    const d = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault();
    const sq = [...app.querySelectorAll('button.sq')], i = sq.indexOf(document.activeElement);
    if (i < 0) return sq[56].focus(); const j = i + d; if (j < 0 || j > 63 || Math.abs(d) === 1 && (j >> 3) !== (i >> 3)) return; sq[j].focus();
  }
  function answer(v) {
    const q = R.qs[R.qi], ok = v === q.truth; R.ans.push({ q: q, v: v, ok: ok });
    if (R.fixing) { if (ok) R.fixing[R.qi].fixed = true; else R.fixing[R.qi].again = v; if (++R.qi < R.qs.length) return ask(); return fixed(); }
    if (!ok) R.wrongAll.push(Object.assign({ q: q, v: v, at: R.checkAt }, diagnose(q, v, q.at || R.checkAt)));
    if (++R.qi < R.qs.length) return ask();
    checked();
  }
  // Ask the missed questions again. The score stays as it was; this is for learning.
  function fixMisses(l) { R.hold = { qs: R.qs, ans: R.ans }; R.fixing = l; R.qs = l.map(x => x.q); R.qi = 0; R.ans = []; ask(); }
  function fixed() { R.fixing = null; R.qs = R.hold.qs; R.ans = R.hold.ans; stretchDone(true); }
  const said = (q, v) => q.kind === 'what' ? (v ? label(v) : 'empty') : v === 'captured' ? 'captured' : v === q.home ? v + ', where it started' : v;
  function missCard(x, i) {
    return '<li class="card' + (x.fixed ? ' ok' : '') + '"><p><b>' + (x.fixed ? '✓ ' : '✕ ') + (x.q.text || '') + '</b></p><dl><div><dt>You said</dt><dd>' + said(x.q, x.v) + '</dd></div><div><dt>Right answer</dt><dd>' + said(x.q, x.q.truth) + '</dd></div></dl><p>' + (x.fixed ? 'You got it this time.' : x.why) + '</p><button data-j="' + i + '">' + (x.ply ? 'Show me move ' + moveNo(x.ply) : 'Show me on the board') + '</button></li>';
  }
  function checked() {
    const bad = R.ans.filter(x => !x.ok), good = R.ans.length - bad.length, pass = bad.length <= 1;
    R.strip.push(pass ? 1 : 0);
    if (pass && R.mode === 'follow') { R.cleared = (R.checkAt - R.start) / 2; record(true); }
    if (R.mode === 'play') { const b = R.back; R.passed = pass && (!b || b.first >= .7 * b.total); return R.outcome || R.stopping ? finish(false) : stretchDone(); }
    if (!pass) return finish(true);
    if (R.checkAt >= R.moves.length) return finish(false);
    const go = () => { R.last = R.checkAt; step(); };
    view('<div class="stage">' + bar('Move ' + moveNo(R.checkAt), 100) + '<div class="duo solo"><div><div class="said" role="heading" aria-level="1" data-focus>' + good + ' of ' + R.ans.length + '</div><p class="words">' + (bad.length ? 'Fix this in your picture and go on: ' + fact(bad[0].q) : 'Your picture is clean at move ' + moveNo(R.checkAt) + '.') + '</p><button class="go big" id="nx">Go on</button></div></div></div>', true, forward(go), { next: go });
    speak(bad.length ? fact(bad[0].q) + ' Say next to go on.' : 'Clean. Say next to go on.'); on('#nx', go); on('#quit', () => finish(false));
  }

  /* ---------- play it back: the moves of the stretch, on a board, for both sides ---------- */
  function rebuild(from, to, o) {
    const g = new Chess(R.fen0); R.moves.slice(0, from).forEach(m => g.move(m.san));
    const run = R, B = { first: 0, total: to - from }; let p = from, miss = 0, sel = null, last = null, drag = null, skip = false, over = false;
    view('<div class="stage"><div class="bar"><span>' + o.bar + '</span><span class="right"><span id="vslot"></span><button class="plain" id="quit">' + o.skip + '</button></span></div><div class="duo review"><div id="rb"></div><div><h2 data-focus>' + o.title + '</h2><p style="margin:10px 0 14px">You play both sides. Tap a piece and then its square, drag it, or type the move.</p><p class="turn" id="rt"></p><p class="msg" id="msg" role="status"></p>' +
      '<div id="rc"><form class="row" id="rf" autocomplete="off"><input class="typed" id="ri" maxlength="8" placeholder="Nf3" aria-label="Type the move" spellcheck="false" autocapitalize="off"><button type="submit">Play</button><button type="button" class="plain" id="rs">Show me this move</button></form></div><p class="heard" id="heard"></p></div></div></div>', false, e => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (/^Arrow/.test(e.key)) gridKeys(e); else if (/^[a-hNBRQKO]$/.test(e.key) && $('#ri')) $('#ri').focus();
    }, { answer: t => { if (over) return false; if (/\b(show me|help)\b/i.test(t)) { wrong(null, null, null, true); return true; } const hit = V.move(t).map(x => BC.moves.parse(g, x)).find(x => x.move); if (!hit) return false; go(hit.move.from, hit.move.to); return true; }, next: () => { if (over) o.then(B); } });
    const box = $('#rb'), msg = (t, bad) => { $('#msg').textContent = t; $('#msg').classList.toggle('bad', !!bad); };
    const draw = () => {
      const had = box.contains(document.activeElement);
      box.innerHTML = board(R.boards[p], { click: !over, mark: sel ? [sel] : last ? [last.from, last.to] : [], alt: 'The position' });
      if (had && last && !over) { const b = box.querySelector('[data-sq="' + last.to + '"]'); if (b) b.focus({ preventScroll: true }); }
      $('#rt').textContent = over ? '' : 'Move ' + moveNo(p + 1) + ', ' + (p % 2 ? 'Black' : 'White') + ' to play';
    };
    const next = () => { last = R.moves[p]; g.move(last.san); p++; miss = 0; sel = null; if (p >= to) end(); draw(); };
    const go = (f, t, pr) => {
      const m = R.moves[p]; sel = null;
      if (f === m.from && t === m.to && (!pr || pr === m.promotion)) { if (!miss) B.first++; msg(m.san + ' is right.'); next(); return; }
      const x = g.moves({ verbose: true }).find(y => y.from === f && y.to === t);
      if (!x) { msg('That move isn’t possible here.', true); draw(); return; }
      wrong(x.san, f, t);
    };
    // One second chance, then the move is shown and the game goes on.
    const wrong = (san, f, t, asked) => {
      const m = R.moves[p]; if (san) R.tries.push({ ply: p, kind: 'back', name: san, from: f, to: t, why: 'The game went ' + m.san + '.' });
      miss++; if (!asked && miss < 2) { msg(san + ' wasn’t played here. One more try.', true); draw(); if (free()) V.speak('Not that one. Try again.'); return; }
      msg((p % 2 ? 'Black' : 'White') + ' played ' + m.san + '.' + (p + 1 < to ? ' Go on from here.' : ''), true); if (free()) V.speak('It was ' + words(m)); next();
    };
    const end = () => { over = true; $('#rc').innerHTML = '<p class="words">' + B.first + ' of ' + plural(B.total, 'move') + ' right first time.</p><button class="go big" id="nx">' + o.go + '</button>'; $('#nx').onclick = () => o.then(B); $('#nx').focus({ preventScroll: true }); speak(B.first + ' of ' + B.total + ' right first time. Say next.'); };
    const mine = s => R.boards[p][s] && R.boards[p][s].p[0] === g.turn();
    box.addEventListener('click', e => {
      const el = e.target.closest('[data-sq]'); if (!el || over || skip) return; const s = el.dataset.sq, castle = sel && mine(s) && R.boards[p][s].p[1] === 'R' && R.boards[p][sel].p[1] === 'K';
      if (!sel || (mine(s) && !castle)) { if (!mine(s)) return msg(R.boards[p][s] ? 'It is ' + (p % 2 ? 'Black' : 'White') + '’s move.' : 'Tap the piece first.', true); sel = sel === s ? null : s; draw(); const b = box.querySelector('[data-sq="' + s + '"]'); if (b) b.focus({ preventScroll: true }); return; }
      go(sel, castle ? (s[0] === 'h' ? 'g' : 'c') + s[1] : s);
    });
    const drop = () => { if (drag) { drag.svg.style.transform = ''; drag.el.style.zIndex = ''; box.classList.remove('dragging'); } drag = null; };
    box.addEventListener('pointerdown', e => { skip = false; const el = e.target.closest('[data-sq]'); if (e.pointerType === 'touch' || e.button || over || !el || !mine(el.dataset.sq)) return; drag = { el: el, svg: el.querySelector('svg'), x: e.clientX, y: e.clientY }; });
    box.addEventListener('pointermove', e => { if (!drag) return; if (!e.buttons) return drop(); const x = e.clientX - drag.x, y = e.clientY - drag.y; if (Math.abs(x) + Math.abs(y) < 5) return; box.classList.add('dragging'); drag.el.style.zIndex = 4; drag.svg.style.transform = 'translate(' + x + 'px,' + y + 'px)'; });
    box.addEventListener('pointerup', e => { const d = drag; drop(); if (!d) return; const at = document.elementFromPoint(e.clientX, e.clientY), t = at && at.closest('#rb [data-sq]'); if (!t || t === d.el) return; skip = true; setTimeout(() => { skip = false; }, 0); go(d.el.dataset.sq, t.dataset.sq); });
    box.addEventListener('pointerleave', drop);
    $('#rf').onsubmit = e => { e.preventDefault(); const i = $('#ri'), v = i.value; if (!v.trim()) return; i.value = ''; const x = BC.moves.parse(g, v); if (x.move) go(x.move.from, x.move.to, x.move.promotion); else msg(x.ambiguous ? 'Two pieces can go to ' + x.to + '. Add where it comes from, like ' + x.piece.toUpperCase() + x.ambiguous[0].from + x.to + '.' : x.illegal ? 'That move isn’t possible here.' : 'Can’t read that. Write moves like e4, Nf3 or O-O.', true); };
    $('#rs').onclick = () => wrong(null, null, null, true); on('#quit', () => { if (R === run) o.quit(); });
    V.forget(); draw(); speak(o.title + '. You play both sides.');
  }

  /* ---------- walk through the game: board, slider, arrow keys and the move list with every wrong try ---------- */
  const walkBar = (min, max) => max > min ? '<div class="walk"><button id="bk" aria-label="One move back">Back</button><input type="range" id="sl" min="' + min + '" max="' + max + '" value="' + max + '" aria-label="Walk through the moves"><button id="fw" aria-label="One move on">Next</button></div>' : '';
  function moveList(min, max) {
    const t = R.tries || [], tried = p => t.map((x, i) => x.ply === p ? '<button class="try" data-t="' + i + '">✕ ' + (x.kind === 'dark' ? 'You tried ' : 'Played back as ') + esc(x.name) + '</button>' : '').join(''); let out = '';
    const no = (p, dots) => '<b>' + moveNo(p + 1) + (dots ? '…' : '.') + '</b>', mv = p => p < min || p >= max ? '<span></span>' : '<button class="mv" data-p="' + (p + 1) + '">' + R.moves[p].san + '</button>', row = h => { if (h) out += '<li>' + h + '</li>'; };
    // In the order things happened: a wrong try stands just before the move that was played.
    for (let p = min - min % 2; p < max; p += 2) {
      const w = tried(p), b = tried(p + 1); if (w) row(no(p) + w);
      if (b) { row(no(p) + mv(p)); row(no(p, true) + b); row(no(p, true) + '<span></span>' + mv(p + 1)); } else row(no(p) + mv(p) + mv(p + 1));
    }
    if (max % 2 === 0) { const e = tried(max); if (e) row(no(max) + e); }
    return '<h3 class="mlh">Moves' + (t.length ? ', with your wrong tries' : '') + '</h3><ol class="ml" id="ml" tabindex="0" aria-label="Moves of the game">' + out + '</ol>';
  }
  // Every stop in order: { p: ply } for a position, { p, t } for a wrong try made in that position.
  function walker(o) {
    const tr = R.tries || [], stops = []; for (let p = o.min; p <= o.at; p++) { stops.push({ p: p }); tr.forEach((x, i) => { if (x.ply === p) stops.push({ p: p, t: i }); }); }
    let n = stops.findIndex(s => s.p === o.at), note = null;
    const draw = () => {
      const s = stops[n], cur = s.p, m = R.moves[cur - 1], t = s.t === undefined ? null : tr[s.t];
      $('#wt').textContent = t ? 'Move ' + moveNo(t.ply + 1) + ': ' + (t.kind === 'dark' ? 'you tried ' : 'you played it back as ') + t.name : cur > o.min ? (cur === o.at ? (o.now || 'The board now') + ', after ' : 'Move ' + moveNo(cur) + ', ' + (m.color === 'w' ? 'White: ' : 'Black: ')) + m.san : o.min ? 'Before the lights went out' : 'The start of the game';
      $('#wn').textContent = t ? t.why : note ? note.text : '';
      $('#wb').innerHTML = board(R.boards[cur], { bad: t && t.to ? [t.to] : [], ring: note && note.sq ? [note.sq] : [], mark: t ? (t.from ? [t.from] : []) : cur === o.at && o.diff.length && !note ? o.diff : cur > o.min ? [m.from, m.to] : [], alt: 'The real board' });
      const sl = $('#sl'); if (sl) { sl.value = cur; sl.setAttribute('aria-valuetext', $('#wt').textContent); $('#bk').disabled = n === 0; $('#fw').disabled = n === stops.length - 1; }
      const l = $('#ml'); if (!l) return; let on_ = null;
      l.querySelectorAll('button').forEach(b => { const hit = t ? +b.dataset.t === s.t : b.dataset.p && +b.dataset.p === cur; if (hit) { b.setAttribute('aria-current', 'true'); on_ = b; } else b.removeAttribute('aria-current'); });
      if (!on_) { l.scrollTop = 0; if (l.contains(document.activeElement)) l.focus({ preventScroll: true }); return; }
      if (on_.offsetTop < l.scrollTop + 8 || on_.offsetTop + on_.offsetHeight > l.scrollTop + l.clientHeight - 8) l.scrollTop = on_.offsetTop - (l.clientHeight - on_.offsetHeight) / 2;
      if (l.contains(document.activeElement)) on_.focus({ preventScroll: true });      // the focus ring moves along with the highlight
    };
    const to = (k, w) => { n = Math.max(0, Math.min(stops.length - 1, k)); note = w || null; draw(); }, ply = (p, w) => to(stops.findIndex(s => s.p === Math.max(o.min, Math.min(o.at, p)) && s.t === undefined), w);
    if ($('#sl')) { $('#sl').addEventListener('input', e => ply(+e.target.value)); $('#bk').onclick = () => to(n - 1); $('#fw').onclick = () => to(n + 1); }
    app.querySelectorAll('#ml [data-p]').forEach(b => { b.onclick = () => ply(+b.dataset.p); });
    app.querySelectorAll('#ml [data-t]').forEach(b => { b.onclick = () => { to(stops.findIndex(s => s.t === +b.dataset.t)); say($('#wt').textContent + '. ' + $('#wn').textContent); if (innerWidth < 800) $('#wt').scrollIntoView({ block: 'nearest' }); }; });
    keys = e => { const el = document.activeElement, inList = $('#ml') && $('#ml').contains(el), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: inList ? -1 : 0, ArrowDown: inList ? 1 : 0 }[e.key]; if (!d) return; e.preventDefault(); to(n + d); };
    draw();
    // Jump to a missed question: the move that changed it, or the position it was about, with its square ringed.
    return x => ply(x.ply || x.q.at || x.at, { text: fact(x.q), sq: x.q.kind === 'what' ? x.q.sq : x.ply && x.stale ? null : x.q.truth === 'captured' ? null : x.q.truth });
  }

  /* ---------- result: the break ---------- */
  function finish(broke) {
    if (!R || R.over) return; stopSpeech(); R.over = true; if (R.mode === 'play') R.start = 0;
    const at = R.mode === 'follow' ? Math.max(R.start, broke ? R.checkAt : R.ply) : R.boards.length - 1;
    result(at, broke);
  }
  function result(at, broke) {
    const W = R.wrongAll, now_ = W.filter(x => x.at === at), miss = R.mode === 'play' ? W : now_, br = miss.filter(x => x.ply !== null).sort((x, y) => x.ply - y.ply)[0];
    const play = R.mode === 'play', n = R.cleared, full = R.moves.length > 0 && R.cleared * 2 >= R.moves.length - R.start && R.mode === 'follow';
    const strip = R.strip.map(x => x ? '●' : '○').join('');
    const h = play ? 'moves played in the dark' : R.start ? 'moves held from move ' + (moveNo(R.start) + 1) : 'moves held in the dark';
    const lead = R.outcome ? R.outcome + (W.length ? ' Below is what you lost track of on the way.' : ' Your picture was clean at every check.').replace(/^ Your.*/, x => R.strip.length ? x : '') : br ? (play ? 'The first change you missed was ' : 'Your picture broke here. The first change you missed was ') + (R.moves[br.ply - 1].color === 'w' ? 'White’s ' : 'Black’s ') + R.moves[br.ply - 1].san + ' on move ' + moveNo(br.ply) + '.' : now_.length ? 'You mixed up something that hadn’t changed.' : R.qs && R.ans.length && R.ans.length < R.qs.length ? 'You stopped in the middle of a check, so that check doesn’t count.' : full ? 'You held the whole game. There was nothing left to ask.' : R.strip.length ? 'You passed every check you reached.' : 'You stopped before the first check, so there is nothing to score.';
    const big = play ? Math.ceil(R.moves.length / 2) : n;
    // "Your picture": the real position with the learner's wrong answers put back in.
    const mine = {}; Object.assign(mine, R.boards[at]);
    now_.filter(x => !x.q.at).forEach(x => { if (x.q.kind === 'what') { if (x.v) mine[x.q.sq] = { id: '?', p: x.v }; else delete mine[x.q.sq]; } else { if (x.q.truth !== 'captured') delete mine[x.q.truth]; if (x.v !== 'captured') mine[x.v] = { id: '?', p: x.q.p }; } });
    const diff = SQUARES.filter(s => (mine[s] ? mine[s].p : '') !== (R.boards[at][s] ? R.boards[at][s].p : ''));
    const worst = br || now_[0] || (play && W[W.length - 1]), fix = worst && repairFor(worst);
    if (fix) { refresh(); db.repair = fix; save(); }
    view('<div class="w res"><div class="bar"><span></span><button class="plain" id="hm">Home</button></div><div class="score"><b>' + big + '</b><div><h2 data-focus>' + cap(big === 1 ? h.replace('moves', 'move') : h) + '</h2><p>' + lead + '</p>' + (play && R.slips ? '<p>' + (R.slips === 1 ? '1 try' : R.slips + ' tries') + ' at a move that wasn’t possible.</p>' : '') + (R.rebuilt ? '<p>You played back ' + R.rebuilt.first + ' of ' + plural(R.rebuilt.total, 'move') + ' right first time.</p>' : '') + (strip ? '<p class="share" aria-label="' + R.strip.filter(Boolean).length + ' checks cleared of ' + R.strip.length + '">' + strip + '</p>' : '') +
      '<p>' + (play ? '' : R.entry && R.aid === 'none' ? (!R.entry.asked ? 'You stopped before any question, so nothing was counted. Today’s try is used.' : R.saved ? 'Saved. Your Sight is now ' + sight() + '.' : 'This browser won’t let the page save, so your Sight will be gone when you leave.') : R.aid !== 'none' ? 'You had ' + (R.aid === 'grid' ? 'an empty' : 'a frozen') + ' board, so this doesn’t count towards your Sight.' : 'Practice run, so your Sight stays the same.') + '</p></div></div></div>' +
      '<section class="cmp"><div class="w"><h2>' + (diff.length ? 'What you saw and what was there' : 'Walk back through the game') + '</h2><div class="two"' + (diff.length ? '' : ' style="grid-template-columns:minmax(0,480px)"') + '>' +
      (diff.length ? '<div><h3>Your picture at move ' + moveNo(at) + '</h3>' + board(mine, { mark: diff, alt: 'Your picture. It differs on ' + diff.join(', ') }) + '</div>' : '') +
      '<div><h3 id="wt"></h3><div id="wb"></div></div></div><p class="wn" id="wn" role="status"></p>' + walkBar(R.start, at) + (at > R.start ? moveList(R.start, at) : '') +
      (W.length ? '<h3 class="mlh">Questions you missed</h3><ol class="miss">' + W.map(missCard).join('') + '</ol>' : '') + '</div></section>' +
      '<section class="next w"><h2>What now?</h2>' + (fix ? repairCard(fix) : '') + '<div class="row">' + (at > R.start && !R.rebuilt ? '<button class="go" id="pb">Play the whole game back on the board</button>' : '') + (!play && br ? '<button class="go" id="re">Try again from just before the break</button>' : '') + (play && db.game && !R.outcome ? '<button class="go" id="rs">Go on with this game</button>' : '') + (play ? '<button id="pl">Play another</button>' : '<button' + (br ? '' : ' class="go"') + ' id="pl">Now play the computer blind</button>') + (R.daily && R.strip.length ? '<button id="cp">Copy my result</button>' : '') + '<button class="plain" id="hm2">Home</button></div></section>');
    const go = walker({ min: R.start, at: at, diff: diff, now: 'The real board at move ' + moveNo(at) });
    if (db.voice || free()) { lastSaid = big + ' ' + h + '. ' + lead; V.speak(lastSaid); } on('#hm,#hm2', home);
    on('[data-j]', e => { go(W[+e.dataset.j]); say($('#wt').textContent); $('#wt').scrollIntoView({ block: 'center' }); });
    const gi = R.gi, from = R.start; on('#re', () => follow(gi, Math.max(0, from, 2 * Math.floor((br.ply - 1) / 2) - 2), false)); on('#pb', () => rebuild(R.start, at, { bar: 'The whole game', title: 'Play the game back', skip: 'Skip', go: 'Back to the result', quit: () => result(at, broke), then: b => { R.rebuilt = b; result(at, broke); } })); on('#rs', resume); on('#pl', () => blindIntro(3));
    on('#cp', e => { const t = 'Blind Chess, ' + today() + ': I held ' + plural(n, 'move') + (R.aid === 'none' ? ' with nothing on screen' : R.aid === 'grid' ? ' with an empty board' : ' with a frozen board') + (R.entry ? '. ' : ', in practice. ') + strip; const ok = () => { e.textContent = 'Copied'; }, no = () => { const p = document.createElement('p'); p.textContent = t; e.replaceWith(p); }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (x) { no(); } });
  }

  /* ---------- play the computer blind ---------- */
  function blindIntro(len) {
    newRun({ mode: 'play', len: len, slips: 0, last: 0, frozen: 0, level: db.level }); R.game = new Chess();
    intro('Play White, blind', 'The board disappears for ' + plural(len, 'move') + '. Then you play it back on a board and answer a few questions.', R.boards[0], myTurn); playNote();
  }
  function playNote() {
    $('#aidnote').textContent = 'You enter moves on a pad, or say them with Hands-free on.'; app.querySelectorAll('[name=aid]').forEach(i => i.addEventListener('change', () => { $('#aidnote').textContent = i.value === 'none' ? 'Nothing on screen: the real thing.' : i.value === 'grid' ? 'An empty board to think on.' : 'The board freezes and stops updating. The gentlest way in.'; }));
  }
  let P = {}, busy = false;
  function myTurn(note) {
    busy = false; P = { piece: 'p', file: '', rank: '' }; const sh = shown(), last = R.moves[R.moves.length - 1], left = R.len - (R.moves.length - R.last) / 2;
    view('<div class="stage">' + bar(plural(left, 'move') + ' to go in the dark', 100 * (1 - left / R.len)) + '<div class="duo play' + (sh ? '' : ' solo') + '">' + sh + '<div>' +
      (last ? '<p class="soft">Black played</p><div class="said" role="heading" aria-level="1" data-focus>' + last.san + '</div><p class="words">' + cap(words(last)) + '</p>' : '<div class="said" role="heading" aria-level="1" data-focus>Your move</div><p class="words">Pick a piece, then the square it lands on.</p>') +
      '<div class="msg" id="msg" role="status"></div><div class="pad" id="pad"><div class="pcs">' + 'pnbrqk'.split('').map(p => '<button data-p="' + p + '" aria-label="' + cap(NAME[p]) + '" aria-pressed="false">' + pic('w' + p.toUpperCase()) + '</button>').join('') + '</div><div>' + [...FILES].map(f => '<button data-f="' + f + '" aria-pressed="false">' + f + '</button>').join('') + '</div><div>' + [1, 2, 3, 4, 5, 6, 7, 8].map(r => '<button data-r="' + r + '" aria-pressed="false">' + r + '</button>').join('') + '</div><div class="act"><button data-c="O-O" aria-label="Castle king side">O-O</button><button data-c="O-O-O" aria-label="Castle queen side">O-O-O</button><button id="tk" aria-pressed="false" aria-label="Takes">x</button><button class="go" id="mv">Play</button></div></div><p class="heard" id="heard"></p></div></div></div>', true, padKeys, { answer: heardMove });
    if (note || !R.moves.some(m => m.color === 'w' && m.captured)) $('#msg').textContent = note || 'To take with a pawn, tap its file, x, then the square: e x f 4.';
    if (last) { say('Black, ' + words(last)); speak(words(last)); }
    on('[data-p]', e => set('piece', e.dataset.p)); on('[data-f]', e => set('file', e.dataset.f)); on('[data-r]', e => set('rank', e.dataset.r)); on('[data-c]', e => tryMove(e.dataset.c)); $('#tk').onclick = takes; on('#mv', () => tryMove()); on('#quit', stopGame); pad();
  }
  /* A spoken move waits three seconds, so a misheard one can be called off. */
  let countT = null, waiting = null;
  function stopCount() { clearInterval(countT); countT = null; waiting = null; }
  function heardMove(t, cmd) {
    if (busy) return false;
    if (waiting) {
      if (cmd === 'cancel' || !V.movey(t) && V.yesno(t) === false) { stopCount(); $('#msg').textContent = 'Not played.'; V.speak('Cancelled.'); return true; }
      if (cmd === 'next' || !V.movey(t) && V.yesno(t) === true) { const m = waiting; stopCount(); played(m); return true; }
    }
    const cand = V.move(t), got = cand.map(x => BC.moves.parse(R.game, x)), hit = got.find(g => g.move), two = got.find(g => g.ambiguous);
    if (hit) { stopCount(); waiting = hit.move; let n = 3; const m = hit.move;
      const paint = () => { $('#msg').innerHTML = 'Heard ' + m.san + '. Playing in <span class="count">' + n + '</span><span class="row" style="margin-top:6px"><button id="cno">Cancel</button><button id="cyes">Play now</button></span>'; $('#cno').onclick = () => { stopCount(); $('#msg').textContent = 'Not played.'; }; $('#cyes').onclick = () => { stopCount(); played(m); }; };
      paint(); V.speak(words(m)); countT = setInterval(() => { if (--n) $('.count').textContent = n; else { stopCount(); played(m); } }, 1000); return true; }
    if (two) { const q = 'More than one ' + NAME[two.piece] + ' can go to ' + two.to + '. Say where it comes from.'; $('#msg').textContent = q; V.speak(q); return true; }
    if (cmd || !V.movey(t)) return false;
    V.heard($('#heard'), t, false); const no = got.find(g => g.illegal); if (no) { R.slips++; if (no.illegal === 'castle') logTry('k', /long|queen/i.test(t) ? 'O-O-O' : 'O-O', 'castle'); else { const c = cand[got.indexOf(no)]; logTry(no.piece, no.to, no.illegal === 'check' ? 'check' : 'cant', { x: /x/.test(c), from: /^[a-h]x/.test(c) ? c[0] : '' }); } V.speak('Not possible here.'); $('#msg').textContent = 'That move isn’t possible here.'; return true; }
    return false;
  }
  function set(k, v) { stopCount(); P[k] = v; $('#msg').textContent = ''; pad(); }
  // e, x, f, 4: with a pawn, the file tapped before x is the one it comes from.
  function takes() { stopCount(); if (busy) return; if (P.x) { P.x = false; P.from = ''; } else { P.x = true; if (P.piece === 'p' && P.file && !P.rank) { P.from = P.file; P.file = ''; } } $('#msg').textContent = ''; pad(); }
  function pad() {
    app.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === P.piece)); app.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === P.file)); app.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === P.rank));
    if ($('#mv')) $('#mv').textContent = 'Play ' + (P.file || P.rank || P.x ? (P.piece === 'p' ? '' : P.piece.toUpperCase()) + (P.from || '') + (P.x ? 'x' : '') + (P.file || '·') + (P.rank || '·') : '');
    if ($('#tk')) $('#tk').setAttribute('aria-pressed', !!P.x);
  }
  function padKeys(e) {
    const k = e.key; if (!$('#mv') || busy || e.repeat) return;
    const el = document.activeElement, own = el && el.closest('#mv,#quit,[data-c],[data-from],[data-pr]');
    if (P.eq && /^[nbrq]$/i.test(k)) { P.eq = false; P.promo = k.toLowerCase(); }
    else if (k === '=') P.eq = true;
    else if (/^[1-8]$/.test(k)) set('rank', k); else if (/^[a-h]$/.test(k)) set('file', k); else if (/^[nrqkNBRQKP]$/.test(k)) set('piece', k.toLowerCase());
    else if (k === 'x' || k === 'X') takes(); else if (k === 'Backspace') clearPad();
    else if (k === 'Enter' && P.file && P.rank && !own) { if (settled()) tryMove(); } else return;
    e.preventDefault();
  }
  function clearPad() { P = { piece: 'p', file: '', rank: '' }; pad(); }
  const choose = (text, list) => { $('#msg').innerHTML = text + '<span class="row" style="margin-top:6px">' + list.map((x, i) => '<button data-pr="' + i + '">' + x[0] + '</button>').join('') + '</span>'; on('[data-pr]', e => list[+e.dataset.pr][1]()); const f = $('[data-pr]'); if (f) f.focus(); };
  function tryMove(castle) {
    if (busy || R.game.turn() !== 'w') return;
    const all = R.game.moves({ verbose: true }), to = P.file + P.rank;
    if (!castle && P.piece === 'k' && (to === 'g1' || to === 'c1')) { const w = to === 'g1' ? 'O-O' : 'O-O-O'; if (!all.some(m => m.piece === 'k' && m.to === to && !/[kq]/.test(m.flags)) && all.some(m => m.san.replace(/[+#]/, '') === w)) castle = w; }
    if (castle) { const m = all.find(x => x.san.replace(/[+#]/, '') === castle); return m ? played(m) : slip('You can’t castle ' + (castle === 'O-O' ? 'king side' : 'queen side') + ' here.', 'k', castle, 'castle'); }
    if (!P.file || !P.rank) { $('#msg').textContent = 'Choose a file (a to h) and a rank (1 to 8).'; return; }
    const fits = m => m.piece === P.piece && m.to === to && (!P.x || m.captured) && (!P.from || m.from[0] === P.from) && !(P.piece === 'k' && /[kq]/.test(m.flags)), ms = all.filter(fits);
    if (!ms.length) { const chk = R.game.moves({ verbose: true, legal: false }).some(fits); return slip(chk ? 'That would leave your king in check.' : P.x ? 'You can’t take on ' + to + ' with ' + (P.from ? 'the ' + P.from + ' pawn' : 'a ' + NAME[P.piece]) + '. Look again at your picture.' : P.piece === 'p' ? 'No pawn can move to ' + to + '. To take with a pawn, tap its file, x, then the square: e x f 4.' : 'A ' + NAME[P.piece] + ' can’t go to ' + to + '. Look again at your picture.', P.piece, to, chk ? 'check' : 'cant', { x: P.x, from: P.from }); }
    const pick = m => { const pr = ms.filter(x => x.from === m.from && x.promotion); if (!pr.length) return played(m); const want = pr.find(x => x.promotion === P.promo); if (want) return played(want); choose('Your pawn becomes a', 'qrbn'.split('').map(t => [cap(NAME[t]), () => played(pr.find(x => x.promotion === t))])); };
    const froms = [...new Set(ms.map(m => m.from))];
    if (froms.length === 1) return pick(ms[0]);
    choose('More than one ' + NAME[P.piece] + ' can go to ' + to + '. Which?', froms.map(f => ['From ' + f, () => pick(ms.find(m => m.from === f))]));
  }
  function slip(t, piece, to, why, o) { R.slips++; logTry(piece, to, why, o); clearPad(); $('#msg').textContent = t; }
  function logTry(piece, to, why, o) {
    o = o || {};
    const b = R.boards[R.moves.length], c = why === 'castle', sq = c ? (to === 'O-O' ? 'g1' : 'c1') : to;
    R.tries.push({ ply: R.moves.length, kind: 'dark', name: c ? to : (piece === 'p' ? '' : piece.toUpperCase()) + (o.from || '') + (o.x ? 'x' : '') + to, from: c ? find(b, 'e1') : null, to: sq, why: c ? 'Castling wasn’t possible here.' : why === 'check' ? 'It would have left your king in check.' : whyNot(b, piece, to, o) });
  }
  // Say what was really in the way, from the true board.
  // A black piece that stood on a square and has gone: the usual reason for a capture that can't be played.
  function goneFrom(sq) {
    const p = R.moves.length; let k = p; if (R.boards[p][sq]) return ''; while (k > 0 && !(R.boards[k][sq] && R.boards[k][sq].p[0] === 'b')) k--;
    if (k <= R.start) if (!(R.boards[k][sq] && R.boards[k][sq].p[0] === 'b')) return '';
    const m = R.moves[k]; return 'There was nothing on ' + sq + ' to take: the ' + label(R.boards[k][sq].p) + (m.color === 'b' ? ' left on move ' + moveNo(k + 1) + ' with ' + m.san + '.' : ' was taken there on move ' + moveNo(k + 1) + '.');
  }
  function whyNot(b, piece, to, o) {
    if (o.x && !b[to]) return goneFrom(to) || 'There was nothing on ' + to + ' to take.';
    if (b[to] && b[to].p[0] === 'w') return 'Your own ' + NAME[b[to].p[1].toLowerCase()] + ' stood on ' + to + '.';
    const x = s => FILES.indexOf(s[0]), y = s => +s[1], all = Object.keys(b).filter(s => b[s].p === 'w' + piece.toUpperCase());
    if (!all.length) return 'You had no ' + NAME[piece] + ' left.';
    if ('bqr'.includes(piece)) for (const s of all) {
      const dx = x(to) - x(s), dy = y(to) - y(s), line = !dx || !dy, diag = Math.abs(dx) === Math.abs(dy);
      if (!(line && piece !== 'b' || diag && piece !== 'r')) continue;
      for (let i = 1, n = Math.max(Math.abs(dx), Math.abs(dy)); i < n; i++) { const q = FILES[x(s) + i * Math.sign(dx)] + (y(s) + i * Math.sign(dy)); if (b[q]) return 'The ' + label(b[q].p) + ' on ' + q + ' was in the way of your ' + NAME[piece] + ' on ' + s + '.'; }
    }
    if (piece === 'p') {
      if (b[to]) { const near = all.filter(s => Math.abs(x(s) - x(to)) === 1); return 'The ' + label(b[to].p) + ' stood on ' + to + '. ' + (near.length ? 'Only a pawn one step diagonally behind it could take, and yours were on ' + near.join(' and ') + '.' : 'You had no pawn next to that file to take it.'); }
      if (o.x) return 'No pawn could take there.';
      const file = all.filter(s => s[0] === to[0] && y(s) < y(to)).sort((p, q) => y(q) - y(p)), up = file[0], could = all.some(s => Math.abs(x(s) - x(to)) === 1 && y(s) === y(to) - 1), then = could && goneFrom(to) ? ' ' + goneFrom(to) : '';
      if (!up) return 'You had no pawn on the ' + to[0] + ' file behind ' + to + '.' + then;
      const front = up[0] + (y(up) + 1);
      return (b[front] ? 'Your pawn on ' + up + ' was blocked by ' + (b[front].p[0] === 'w' ? 'your own ' + NAME[b[front].p[1].toLowerCase()] : 'the ' + label(b[front].p)) + ' on ' + front + '.' : 'Your pawn on ' + up + ' was too far away.') + then;
    }
    return 'Your ' + NAME[piece] + (all.length > 1 ? 's were on ' + all.join(' and ') : ' was on ' + all[0]) + '.';
  }
  function played(m) {
    if (busy) return; busy = true; stopCount();
    const run = R; push(R.game.move(m)); if (R.game.game_over()) return gameEnd();
    app.querySelectorAll('#pad button,#quit').forEach(b => { b.disabled = b.id !== 'quit'; }); $('#msg').textContent = 'You played ' + m.san + '. Black is thinking.';
    const t0 = performance.now(), g = R.game;
    BC.bot.chooseAsync(g, R.level).then(b => new Promise(r => setTimeout(() => r(b), Math.max(0, 500 - (performance.now() - t0))))).then(b => { if (R !== run || R.over || R.stopping) return; push(g.move(b)); if (R.game.game_over()) return gameEnd(); (R.moves.length - R.last) / 2 >= R.len ? lastCall() : myTurn(); });
  }
  function lastCall() {
    const m = R.moves[R.moves.length - 1], go = () => rebuild(R.last, R.moves.length, playBack());
    view('<div class="stage">' + bar('Before the lights come on', 100) + '<div class="duo solo"><div><p class="soft">Black played</p><div class="said" role="heading" aria-level="1" data-focus>' + m.san + '</div><p class="words">' + cap(words(m)) + '</p><button class="go big" id="nx">Play it back on the board</button></div></div></div>', true, forward(go), { next: go });
    say('Black, ' + words(m)); speak(words(m)); on('#nx', go); on('#quit', stopGame);
  }
  // First task when the lights come on: play the stretch back. Then the questions, from memory again.
  const playBack = () => { const ask = b => { R.back = b || null; check(R.last, R.moves.length); }; return { bar: 'Play it back', title: 'Play what was just played', skip: 'Skip', go: 'Now the questions', quit: () => ask(null), then: ask }; };
  // Stopping in the dark still ends with the board and the questions, for the moves played so far.
  function stopGame() { if (R.moves.length === R.last) return finish(false); R.stopping = true; stopCount(); rebuild(R.last, R.moves.length, playBack()); }
  function stretchDone(again) {
    const at = R.checkAt, W = R.wrongAll.filter(x => x.at === at), good = R.ans.length - W.length, open_ = W.filter(x => !x.fixed); if (!again) R.oldLen = R.len; const old = R.oldLen;
    if (!again) R.len = R.passed ? Math.min(20, old + (W.length ? 0 : old < 5 ? 1 : 2)) : Math.max(1, old - 1);
    const go = () => { R.start = R.last = R.frozen = at; lightsOut(myTurn); };
    const b = R.back, say_ = (R.len > old ? 'Next stretch is longer: ' : R.len < old ? 'Next stretch is shorter: ' : 'Next stretch: ') + plural(R.len, 'move') + '.';
    view('<div class="stage"><div class="bar"><span>After move ' + moveNo(at) + '</span><span class="right"><span id="vslot"></span><button class="plain" id="quit">See the result</button></span></div><div class="duo review top sync"><div class="side"><h3 id="wt"></h3><div id="wb"></div>' + walkBar(0, at) + '<p class="wn" id="wn" role="status"></p></div><div><h2 data-focus>' + good + ' of ' + R.ans.length + ' right</h2>' + (b ? '<p style="margin-top:8px">You played back ' + b.first + ' of ' + plural(b.total, 'move') + ' right first time.</p>' : '') +
      (W.length ? '<h3 class="mlh">' + (W.length === 1 ? 'The one you missed' : 'The ' + W.length + ' you missed') + '</h3><ul class="miss">' + W.map(missCard).join('') + '</ul>' + (open_.length ? '<button id="fx" style="margin-top:12px">Ask me ' + (open_.length === 1 ? 'that one' : 'those') + ' again</button>' : '') : '<p style="margin-top:8px">Your picture matched the board.</p>') +
      (good ? '<details class="okans"><summary>' + (good === 1 ? 'The one you got right' : 'The ' + good + ' you got right') + '</summary><ul>' + R.ans.filter(x => x.ok).map(x => '<li>✓ ' + x.q.text + ' <b>' + (x.q.kind === 'what' ? cap(said(x.q, x.v)) : said(x.q, x.v)) + '</b></li>').join('') + '</ul></details>' : '') +
      '<div class="row" style="margin:18px 0"><button class="go big" id="out">Turn the lights out</button><p style="flex:1 1 200px">' + say_ + ' Take a good look first.</p></div>' + moveList(0, at) + '</div></div></div>', false, null, { next: go });
    const jump = walker({ min: 0, at: at, diff: W.filter(x => !x.q.at).map(x => x.q.kind === 'what' ? x.q.sq : x.q.truth).filter(x => x !== 'captured') }); on('#fx', () => fixMisses(open_)); on('[data-j]', e => { jump(W[+e.dataset.j]); if (innerWidth < 800) $('#wt').scrollIntoView({ block: 'start' }); });
    if (!again) speak(good + ' of ' + R.ans.length + ' right. ' + W.map(x => fact(x.q)).join(' ') + ' Say ready for the next stretch.'); keep(at); on('#out', go); on('#quit', () => finish(false));
  }
  // The game is saved each time the lights come on, so it can be finished another day.
  function keep(at) { refresh(); db.game = { moves: R.moves.slice(0, at).map(m => m.san), len: R.len, slips: R.slips, strip: R.strip, tries: R.tries, aid: R.aid, level: R.level }; R.kept = save(); }
  function drop() { if (db.game) { refresh(); db.game = null; save(); } }
  function resume() {
    const g = db.game; newRun({ mode: 'play', len: g.len, slips: g.slips, strip: g.strip.slice(), tries: g.tries.slice(), aid: g.aid, level: g.level, last: 0, frozen: 0 }); R.game = new Chess();
    g.moves.forEach(x => push(R.game.move(x))); const at = R.moves.length; R.start = R.last = R.frozen = at; db.aid = g.aid;
    intro('Your game, move ' + (moveNo(at) + 1), 'You left it here. The next stretch is ' + plural(g.len, 'move') + '.', R.boards[at], myTurn); playNote();
    try { history.replaceState(null, ''); } catch (e) {}
  }
  function gameEnd() {
    drop(); const back = () => rebuild(R.last, R.moves.length, playBack());
    const g = R.game, m = R.moves[R.moves.length - 1], t = g.in_checkmate() ? (g.turn() === 'b' ? 'Checkmate. You won.' : 'Checkmate. The computer won.') : 'The game is a draw.'; R.outcome = t;
    view('<div class="stage"><div class="duo solo"><div><div class="said">' + m.san + '</div><h2 data-focus style="margin:14px 0 24px">' + t + '</h2><div class="row"><button class="go big" id="nx">Play it back on the board</button><button class="plain" id="sk">Skip to the result</button></div></div></div></div>', true, forward(back), { next: back }); speak(t); on('#nx', back); on('#sk', () => finish(false));
  }

  window.addEventListener('pagehide', stopSpeech);
  window.addEventListener('popstate', () => { if (R) home(); });
  window.SIGHT = { get run() { return R; }, questions: questions, diagnose: diagnose, newRun: newRun, push: push, first: first, advance: advance }; // for tests
  home();
})();
