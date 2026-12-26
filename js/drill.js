/* Generic drill runner + the Level 1 drills (find, name, colour, mixed). */
(function (BC) {
  const B = BC.board;
  const $ = s => document.querySelector(s);
  const TYPES = ['find', 'name', 'colour'];

  const DRILLS = {
    find: {
      level: 1,
      title: 'Find the square',
      blurb: 'A square is named. Click it on the board.',
      keys: 'Click or tap the square.',
      settings: ['coords', 'orientation'],
      check: { n: 20, pass: 18, force: { coords: false }, note: 'Twenty squares, no coordinates on the board. Pass with 18.' },
    },
    name: {
      level: 1,
      title: 'Name the square',
      blurb: 'One square lights up on the board. Type its name, like e4.',
      keys: 'Type the square and press Enter.',
      settings: ['coords', 'orientation'],
      check: { n: 20, pass: 18, force: { coords: false, orientation: 'random' }, note: 'Twenty squares, no coordinates, board turns at random. Pass with 18.' },
    },
    colour: {
      level: 1,
      title: 'Square colour',
      blurb: 'A square is named. Say if it is light or dark, without looking at a board.',
      keys: 'Keys: L or ← for light, D or → for dark.',
      settings: ['reveal'],
      check: { n: 20, pass: 18, note: 'Twenty squares. Pass with 18.' },
    },
    mix: {
      level: 1,
      title: 'Mixed',
      blurb: 'Find, name and colour questions shuffled together, with the board turning between White and Black.',
      keys: 'Click, type or press L / D, depending on the question.',
      settings: ['types', 'coords', 'orientation', 'reveal'],
      defaults: { orientation: 'random' },
    },
  };
  const LEVELS = { 1: 'Level 1 · Board basics', 2: 'Level 2 · Visualization', 3: 'Level 3 · Openings & puzzles' };
  const EXT = {};   // extra question types registered by other files: BC.registerType(id, def, impl)
  BC.registerType = (k, d, impl) => { DRILLS[k] = d; EXT[k] = impl; };
  const COUNTS = [10, 20, 30, 50, 100];
  const MAX_COUNT = 500;
  const SPRINT_MS = 60000;
  const base = { coords: false, orientation: 'white', reveal: true, mode: 'count', count: 20, types: { find: true, name: true, colour: true } };
  const setKey = () => 'blindchess.settings.' + id;
  function loadSettings() {
    const d = Object.assign({}, base, def.defaults || {});
    d.types = Object.assign({}, base.types);
    try { const s = JSON.parse(localStorage.getItem(setKey())); if (s) { Object.assign(d, s); d.types = Object.assign({}, base.types, s.types); } } catch (e) {}
    d.count = Math.round(Number(d.count));
    if (!(d.count >= 1 && d.count <= MAX_COUNT)) d.count = 20;
    return d;
  }
  function saveSettings() { if (inCheck) return; try { localStorage.setItem(setKey(), JSON.stringify(S)); } catch (e) {} }
  const counts = () => def.counts || COUNTS, unit = () => def.unit || 'questions';
  const modeKey = () => (S.mode === 'sprint' ? 'sprint' : 'n' + S.count) + (def.modeKey ? '-' + def.modeKey(S) : '');
  const modeLabel = () => S.mode === 'sprint' ? '60-second sprint' : S.count + ' ' + (S.count === 1 ? unit().replace(/s$/, '') : unit());

  let moreOpen = false;
  let id, def, S, run = null, timerHandle = null, busy = false, inCheck = false, savedS = null;

  function init() {
    id = new URLSearchParams(location.search).get('d');
    def = DRILLS[id];
    if (!def) { location.href = 'drills.html'; return; }
    S = loadSettings(); moreOpen = !!def.openSettings;
    document.title = def.title + ' · Blind Chess';
    $('#title').textContent = def.title;
    $('#blurb').textContent = def.blurb;
    $('#keys').textContent = def.keys;
    if ($('#crumb')) $('#crumb').textContent = LEVELS[def.level] || '';
    buildSettings();
    showStart();
    document.addEventListener('keydown', onKey);
    if (V) {
      V.listen(onVoice);
      V.mount($('#voicebar'), on => { if (on && run && !$('#play').hidden) speakPrompt(); voiceNote(); });
      voiceNote();
    }
  }

  /* ---------- settings ---------- */
  function buildSettings() {
    const box = $('#settings'); box.innerHTML = '';
    const seg = document.createElement('div'); seg.className = 'seg';
    seg.innerHTML =
      '<div class="segbtn ' + (S.mode === 'count' ? 'on' : '') + '" data-m="count" role="button" tabindex="0"><strong>Set number of ' + unit() + '</strong>' +
      '<small>Accuracy first, then speed</small><span class="counts">' +
      counts().map(n => '<button type="button" data-n="' + n + '" class="' + (S.mode === 'count' && S.count === n ? 'on' : '') + '">' + n + '</button>').join('') +
      '<label class="own' + (S.mode === 'count' && !counts().includes(S.count) ? ' on' : '') + '">Your own <input type="number" id="owncount" min="1" max="' + MAX_COUNT + '" inputmode="numeric" placeholder="e.g. 15" value="' + (counts().includes(S.count) ? '' : S.count) + '"></label>' +
      '</span></div>' +
      (def.noSprint ? '' : '<div class="segbtn ' + (S.mode === 'sprint' ? 'on' : '') + '" data-m="sprint" role="button" tabindex="0"><strong>60-second sprint</strong><small>As many right as you can</small></div>');
    seg.querySelectorAll('.segbtn').forEach(el => {
      const pick = () => { S.mode = el.dataset.m; saveSettings(); buildSettings(); showBest(); };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pick(); } });
    });
    seg.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); S.mode = 'count'; S.count = Number(b.dataset.n); saveSettings(); buildSettings(); showBest();
    }));
    const own = seg.querySelector('#owncount');
    own.addEventListener('click', e => e.stopPropagation());
    own.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); own.blur(); } });
    own.addEventListener('change', () => {
      const n = Math.round(Number(own.value));
      if (!(n >= 1 && n <= MAX_COUNT)) { own.value = counts().includes(S.count) ? '' : S.count; own.classList.add('shake'); setTimeout(() => own.classList.remove('shake'), 300); return; }
      S.mode = 'count'; S.count = n; saveSettings(); buildSettings(); showBest();
    });
    box.appendChild(seg);

    const more = document.createElement('details'), opts = document.createElement('div'); opts.className = 'opts'; more.className = 'moreset'; more.innerHTML = '<summary>More settings</summary>'; more.open = moreOpen; more.addEventListener('toggle', () => { moreOpen = more.open; }); more.appendChild(opts);
    if (def.settings.includes('types')) {
      const l = document.createElement('div'); l.className = 'opt';
      l.innerHTML = '<span><strong>Question types</strong><small>Pick at least one</small></span><span class="chips">' +
        TYPES.map(t => '<label class="chip"><input type="checkbox" data-t="' + t + '"' + (S.types[t] ? ' checked' : '') + '>' + DRILLS[t].title + '</label>').join('') + '</span>';
      l.querySelectorAll('input').forEach(c => c.onchange = () => {
        S.types[c.dataset.t] = c.checked;
        if (!TYPES.some(t => S.types[t])) { S.types[c.dataset.t] = true; c.checked = true; }
        saveSettings();
      });
      opts.appendChild(l);
    }
    if (def.settings.includes('coords')) opts.appendChild(toggle('coords', 'Show coordinates on the board', 'Easier. Turn off once you are comfortable.'));
    if (def.settings.includes('orientation')) {
      const l = document.createElement('label'); l.className = 'opt';
      l.innerHTML = '<span><strong>Board side</strong><small>Which side is at the bottom</small></span>' +
        '<select><option value="white">White</option><option value="black">Black</option><option value="random">Turns at random</option></select>';
      const sel = l.querySelector('select'); sel.value = S.orientation;
      sel.onchange = () => { S.orientation = sel.value; saveSettings(); };
      opts.appendChild(l);
    }
    if (def.settings.includes('reveal')) opts.appendChild(toggle('reveal', def.revealLabel || 'Colour questions: show the square on a board after answering', 'Helps you build the picture. Wrong answers always show it.'));
    (def.selects || []).forEach(o => {
      const l = document.createElement('label'); l.className = 'opt';
      l.innerHTML = '<span><strong>' + o.label + '</strong><small>' + o.hint + '</small></span><select>' +
        o.options.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select>';
      const sel = l.querySelector('select'); sel.value = String(S[o.key]);
      sel.onchange = () => { S[o.key] = sel.value; saveSettings(); };
      opts.appendChild(l);
    });
    if (opts.children.length) box.appendChild(more);
  }
  function toggle(key, label, hint) {
    const l = document.createElement('label'); l.className = 'opt';
    l.innerHTML = '<span><strong>' + label + '</strong><small>' + hint + '</small></span><input type="checkbox">';
    const c = l.querySelector('input'); c.checked = !!S[key];
    c.onchange = () => { S[key] = c.checked; saveSettings(); };
    return l;
  }

  /* ---------- screens ---------- */
  function show(which) { ['#start', '#play', '#done'].forEach(s => $(s).hidden = s !== which); }
  function showBest() {
    const p = BC.progress.get(id, modeKey());
    $('#best').textContent = p && p.best ? 'Best at ' + modeLabel() + ': ' + fmtResult(p.best) + ' · ' + p.runs + ' run' + (p.runs > 1 ? 's' : '') : 'No runs yet at ' + modeLabel() + '.';
  }
  function voiceNote() {
    const n = $('#voicenote'); if (!n) return;
    const types = id === 'mix' ? TYPES : [id];
    n.textContent = voiceOn() && !types.some(t => VOICE_TYPES.includes(t)) ? 'Hands-free answers are not ready for this drill yet; prompts are still read aloud where possible.' :
      voiceOn() && id === 'mix' ? 'Hands-free: Find questions are skipped (they need a click).' : '';
  }
  function endCheckMode() { if (inCheck) { S = savedS; inCheck = false; } }
  function showStart() { endCheckMode(); show('#start'); buildSettings(); showBest(); showCheck(); window.scrollTo(0, 0); $('#go').focus({ preventScroll: true }); }
  function showCheck() {
    const box = $('#checkbox'); if (!box) return;
    if (!def.check) { box.hidden = true; return; }
    const c = BC.progress.check(id); box.hidden = false;
    box.innerHTML = '<div><strong>' + (c && c.passed ? '✓ Check passed' : 'Pass check') + '</strong><small>' + def.check.note +
      (c ? ' Best so far: ' + c.best + '/' + def.check.n + '.' : '') + '</small></div><button type="button" id="checkgo"' + (c && c.passed ? '' : ' class="primary"') + '>' + (c && c.passed ? 'Retake' : 'Take the check') + '</button>';
    box.classList.toggle('passed', !!(c && c.passed));
    $('#checkgo').onclick = () => start(true);
  }

  function start(check) {
    endCheckMode();
    if (check === true && def.check) { savedS = S; S = Object.assign({}, S, { mode: 'count', count: def.check.n }, def.check.force || {}); inCheck = true; }
    run = { n: 0, right: 0, streak: 0, bestStreak: 0, missed: [], t0: performance.now(), prev: null,
      total: S.mode === 'count' ? S.count : Infinity,
      types: id === 'mix' ? TYPES.filter(t => S.types[t] && !(voiceOn() && t === 'find')) : [id], check: inCheck };
    if (!run.types.length) run.types = ['colour'];
    if (EXT[id] && EXT[id].start) EXT[id].start(api);
    show('#play');
    buildAnswerUI();
    if (S.mode === 'sprint') run.deadline = run.t0 + SPRINT_MS;
    tick(); timerHandle = setInterval(tick, 100);
    next();
  }
  function tick() {
    const now = performance.now();
    if (S.mode === 'sprint') {
      const left = Math.max(0, run.deadline - now);
      $('#clock').textContent = (left / 1000).toFixed(1) + 's';
      if (left <= 0) finish();
    } else $('#clock').textContent = ((now - run.t0) / 1000).toFixed(1) + 's';
  }
  function hud() {
    $('#count').textContent = S.mode === 'count' ? Math.min(run.n + 1, run.total) + ' / ' + run.total : run.right + ' right';
    $('#streak').textContent = run.streak > 1 ? '🔥 ' + run.streak : '';
    $('#qtype').textContent = id === 'mix' ? DRILLS[run.t].title : '';
  }

  /* ---------- question flow ---------- */
  function next() {
    if (run.finished) return;
    if (run.n >= run.total) return finish();
    busy = false;
    run.t = run.types[Math.floor(Math.random() * run.types.length)];
    run.q = B.random(run.prev); run.prev = run.q;   // ext types may override run.q
    run.orient = S.orientation === 'random' ? (Math.random() < .5 ? 'white' : 'black') : S.orientation;
    $('#feedback').textContent = ''; $('#feedback').className = 'feedback';
    hud();
    $('#play').className = 'play play-' + run.t;
    ['#prompt', '#choices', '#mini', '#bd', '#nameform', '#custom'].forEach(s => $(s).hidden = true);
    $('#custom').className = 'custom';
    if ($('#heard')) $('#heard').textContent = '';
    if (EXT[run.t]) { $('#custom').hidden = false; sideTag(false); EXT[run.t].ask(api); speakPrompt(); return; }
    ASK[run.t]();
    speakPrompt();
  }
  function answer(ok, correctText, opt) {
    opt = opt || {};
    if (busy) return; busy = true;
    run.n++;
    if (ok) { run.right++; run.streak++; run.bestStreak = Math.max(run.bestStreak, run.streak); }
    else { run.streak = 0; run.missed.push(opt.missLabel || run.q); }
    const fb = $('#feedback');
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.textContent = ok ? (opt.okText || 'Right') : 'Not quite: ' + correctText;
    if (voiceOn() && VOICE_TYPES.includes(run.t)) V.speak(ok ? 'Right.' : 'No. ' + correctText);
    hud();
    if (opt.manual) { showContinue(); return; }
    const slow = voiceOn() ? 1.6 : 1;
    const mine = run; setTimeout(() => { if (run === mine) next(); }, (ok ? (opt.okDelay || 550) : (opt.badDelay || 1600)) * slow);
  }
  // For drills whose feedback needs reading time: wait for Enter/Space or a click.
  function showContinue() {
    run.waiting = true;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'primary cont'; b.id = 'cont';
    b.innerHTML = 'Next <kbd>Enter</kbd>';
    b.onclick = cont; $('#feedback').appendChild(b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function cont() { if (!run.waiting) return; run.waiting = false; next(); }

  /* ---------- answer UI (all parts built once, shown per question type) ---------- */
  function buildAnswerUI() {
    $('#answer').innerHTML =
      '<div class="side-tag" id="side"></div>' +
      '<div class="prompt" id="prompt"></div>' +
      '<div class="choices" id="choices"><button type="button" class="choice light" data-v="light">Light <kbd>L</kbd></button>' +
      '<button type="button" class="choice dark" data-v="dark">Dark <kbd>D</kbd></button></div>' +
      '<div class="mini board-wrap" id="mini"></div>' +
      '<div class="board-wrap" id="bd"></div>' +
      '<form id="nameform" class="nameform" autocomplete="off"><input id="nameinput" maxlength="2" placeholder="e4" aria-label="Square name" spellcheck="false" autocapitalize="off"><button type="submit">Check</button></form>' +
      '<div id="custom" class="custom"></div>';
    document.querySelectorAll('.choice').forEach(b => b.onclick = () => pickColour(b.dataset.v));
    $('#nameform').onsubmit = e => { e.preventDefault(); submitName(); };
  }
  function sideTag(onBoard) {
    // Only worth saying when the side can change between questions.
    $('#side').textContent = onBoard && S.orientation === 'random' ? (run.orient === 'white' ? 'White at the bottom' : 'Black at the bottom') : '';
  }
  const ASK = {
    colour() {
      sideTag(false);
      $('#prompt').textContent = run.q; $('#prompt').hidden = false;
      $('#choices').hidden = false;
      $('#mini').innerHTML = ''; $('#mini').classList.remove('visible'); $('#mini').hidden = false;
    },
    name() {
      sideTag(true);
      $('#bd').hidden = false; $('#nameform').hidden = false;
      B.render($('#bd'), { orientation: run.orient, coords: S.coords, marks: { [run.q]: 'target' } });
      const i = $('#nameinput'); i.value = ''; i.disabled = false; i.focus();
    },
    find() {
      sideTag(true);
      $('#prompt').textContent = run.q; $('#prompt').hidden = false;
      $('#bd').hidden = false;
      B.render($('#bd'), { orientation: run.orient, coords: S.coords, onClick: clickFind, secret: true });
    },
  };
  function pickColour(v) {
    if (busy || run.t !== 'colour') return;
    const truth = B.isLight(run.q) ? 'light' : 'dark';
    const ok = v === truth;
    document.querySelectorAll('.choice').forEach(b => b.classList.toggle('picked', b.dataset.v === v));
    if (!ok || S.reveal) {
      const m = $('#mini');
      B.render(m, { orientation: run.orient, coords: true, marks: { [run.q]: ok ? 'right' : 'wrong' } });
      m.classList.add('visible');
    }
    answer(ok, run.q + ' is ' + truth);
    setTimeout(() => document.querySelectorAll('.choice').forEach(b => b.classList.remove('picked')), 500);
  }
  function submitName() {
    if (busy || run.t !== 'name') return;
    const i = $('#nameinput'); const v = i.value.trim().toLowerCase();
    if (!B.parse(v)) { i.classList.add('shake'); setTimeout(() => i.classList.remove('shake'), 300); return; }
    i.disabled = true;
    const ok = v === run.q;
    B.clearMarks($('#bd'));
    B.mark($('#bd'), run.q, 'right');
    if (!ok) B.mark($('#bd'), v, 'wrong');
    answer(ok, 'it was ' + run.q + ' (you typed ' + v + ')');
  }
  function clickFind(sq) {
    if (busy || run.t !== 'find') return;
    const ok = sq === run.q;
    B.mark($('#bd'), run.q, 'right');
    if (!ok) B.mark($('#bd'), sq, 'wrong');
    answer(ok, 'you clicked ' + sq + ', ' + run.q + ' is shown in green');
  }

  // A focused link, button or field handles its own Enter and Space.
  const ownKey = e => (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('a,button,select,input,textarea,summary,[role=button]');
  function onKey(e) {
    if (ownKey(e)) return;
    if (!$('#start').hidden && e.key === 'Enter' && !['SELECT', 'BUTTON', 'INPUT'].includes(e.target.tagName)) { e.preventDefault(); start(false); return; }
    if ($('#play').hidden) { if (!$('#done').hidden && e.key === 'Enter' && e.target.tagName !== 'A') { e.preventDefault(); start(run && run.check); } return; }
    if (e.key === 'Escape') { stop(); showStart(); return; }
    if (run && run.waiting) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cont(); } return; }
    if (run && EXT[run.t] && EXT[run.t].onKey) { EXT[run.t].onKey(e, api); return; }
    if (run && run.t === 'colour') {
      const k = e.key.toLowerCase();
      if (k === 'l' || e.key === 'ArrowLeft') pickColour('light');
      if (k === 'd' || e.key === 'ArrowRight') pickColour('dark');
    }
  }

  /* ---------- end ---------- */
  function stop() { clearInterval(timerHandle); timerHandle = null; if (run) run.finished = true; if (V && 'speechSynthesis' in window) speechSynthesis.cancel(); }
  function fmtResult(r) {
    return r.total ? r.score + '/' + r.total + ' in ' + (r.ms / 1000).toFixed(1) + 's' : r.score + ' right in 60s';
  }
  function finish() {
    if (!run || run.done) return; run.done = true; busy = true;
    stop();
    const ms = Math.round(performance.now() - run.t0);
    const result = S.mode === 'count' ? { score: run.right, total: run.total, ms } : { score: run.right, ms: SPRINT_MS, answered: run.n };
    const e = BC.progress.record(id, modeKey(), result);
    let checkHtml = '';
    if (run.check) {
      const passed = run.right >= def.check.pass;
      BC.progress.setCheck(id, passed, run.right, def.check.n); if (!passed) e.isNewBest = false;
      const nxt = BC.nextUp && BC.nextUp();
      checkHtml = passed
        ? '<p class="checkres ok">✓ Check passed (' + run.right + '/' + def.check.n + ', needed ' + def.check.pass + ').' + (nxt ? ' Next up: <a href="' + nxt.href + '">' + nxt.title + '</a>' : '') + '</p>'
        : '<p class="checkres bad">Check not passed yet: ' + run.right + '/' + def.check.n + ', you need ' + def.check.pass + '. Practise the misses below, then try again.</p>';
    }
    show('#done');
    const acc = run.n ? Math.round(100 * run.right / run.n) : 0;
    $('#result').innerHTML =
      checkHtml + '<p class="muted">' + def.title + ' · ' + (run.check ? 'pass check' : modeLabel()) + '</p>' +
      '<div class="big">' + (S.mode === 'count' ? run.right + '<span>/' + run.total + '</span>' : run.right + '<span> right</span>') + '</div>' +
      '<ul class="stats"><li><b>' + acc + '%</b> accuracy</li><li><b>' + (run.n ? (ms / run.n / 1000).toFixed(2) : '–') + 's</b> per ' + unit().replace(/s$/, '').replace('question', 'answer') + '</li><li><b>' + run.bestStreak + '</b> best streak</li></ul>' +
      (e.isNewBest && e.runs > 1 ? '<p class="newbest">New personal best!</p>' : '<p class="muted">Best: ' + fmtResult(e.best) + '</p>') +
      (run.missed.length ? '<p class="missed">Missed: ' + [...new Set(run.missed)].map(s => '<code>' + s + '</code>').join(' ') + '</p>' : '<p class="missed">No misses. Try it without aids next.</p>');
    $('#again').focus();
  }


  /* ---------- hands-free voice ---------- */
  const V = BC.voice;
  const voiceOn = () => V && V.supported && V.enabled();
  const VOICE_TYPES = ['colour', 'name', 'diag', 'knight', 'follow', 'reach', 'flash', 'stale', 'opening', 'puzzle', 'replay'];      // types that accept spoken answers
  function promptText() {
    if (!run) return '';
    if (EXT[run.t] && EXT[run.t].spoken) return EXT[run.t].spoken(api);
    if (run.t === 'colour') return run.q + '. Light or dark?';
    if (run.t === 'name') return 'Name the marked square.';
    return '';
  }
  function speakPrompt() { if (voiceOn() && VOICE_TYPES.includes(run.t)) V.say(promptText()); }
  function onVoice(alts) {
    if (!run || $('#play').hidden) {
      if (!$('#done').hidden && alts.some(a => V.command(a) === 'next')) start(run && run.check);
      else if (!$('#start').hidden && alts.some(a => ['next', 'repeat'].includes(V.command(a)) || /\bstart\b/i.test(a))) start(false);
      return;
    }
    const heardEl = $('#heard');
    for (const a of alts) {
      const c = V.command(a);
      if (c === 'stop') { V.heard(heardEl, a, true); stop(); showStart(); return; }
      if (c === 'repeat') { V.heard(heardEl, a, true); V.speak(promptText()); return; }
      if (run.waiting) { if (c === 'next') { V.heard(heardEl, a, true); cont(); return; } continue; }
      if (busy) return;
      if (EXT[run.t] && EXT[run.t].voice) { if (EXT[run.t].voice(a, api)) { V.heard(heardEl, a, true); return; } continue; }
      if (run.t === 'colour') { const v = V.colour(a); if (v) { V.heard(heardEl, a, true); pickColour(v); return; } }
      if (run.t === 'name') { const sq = V.square(a); if (sq) { V.heard(heardEl, a, true); $('#nameinput').value = sq; submitName(); return; } }
    }
    V.heard(heardEl, alts[0], false, alts);
  }

  const api = {
    get run() { return run; }, get S() { return S; }, get busy() { return busy; }, get voice() { return voiceOn(); },
    answer, $, B, el: () => $('#custom'),
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('drill-page')) return;
    init();
    $('#go').onclick = () => start(false);
    $('#again').onclick = () => start(run && run.check);
    $('#change').onclick = showStart;
    $('#quit').onclick = () => { stop(); showStart(); };
  });

  BC.drills = DRILLS; BC.levels = LEVELS;
  // Guided path: the course order. A drill counts as done once its pass check is passed (Level 4 games: a win).
  BC.course = ['find', 'name', 'colour', 'diag', 'knight', 'reach', 'flash', 'replay', 'follow', 'stale', 'opening', 'puzzle', 'kq', 'kr', 'full'];
  BC.nextUp = function () {
    for (const k of BC.course) {
      if (DRILLS[k]) { const c = BC.progress.check(k); if (!c || !c.passed) return { id: k, title: DRILLS[k].title, href: 'drill.html?d=' + k }; }
      else { const r = BC.progress.get('play-' + k, 'games'); if (!r || !r.blind) return { id: k, title: (BC.play && BC.play.PRESETS[k].title) || { kq: 'Mate with the queen', kr: 'Mate with the rook', full: 'Full blind game' }[k], href: 'play.html?start=' + k }; }
    }
    return null;
  };
  BC.fmtResult = r => r.total ? r.score + '/' + r.total + ' · ' + (r.ms / 1000).toFixed(1) + 's' : r.score + ' right in 60s';
})(window.BC = window.BC || {});
