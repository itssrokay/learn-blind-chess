/* Hands-free mode: speak prompts, listen for answers, turn speech into squares, moves and commands.
   Uses the browser's Web Speech API (SpeechRecognition + speechSynthesis). Keyboard and touch always keep working. */
(function (BC) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const KEY = 'blindchess.handsfree';

  /* ---------------- words → tokens ---------------- */
  const LETTER = {
    a: ['a', 'alpha', 'alfa', 'ay', 'eh', 'hey'], b: ['b', 'bravo', 'be', 'bee', 'bea'], c: ['c', 'charlie', 'see', 'sea', 'si', 'cee'],
    d: ['d', 'delta', 'dee'], e: ['e', 'echo', 'ee'], f: ['f', 'foxtrot', 'ef', 'eff'],
    g: ['g', 'golf', 'gee', 'ji', 'jee'], h: ['h', 'hotel', 'aitch', 'age', 'each', 'edge', 'ach'],
  };
  const NUM = { 1: ['1', 'one', 'won', 'first'], 2: ['2', 'two', 'too', 'second'], 3: ['3', 'three', 'tree', 'free', 'third'], 4: ['4', 'four', 'for', 'fore', 'fourth'],
    5: ['5', 'five', 'fife', 'fifth'], 6: ['6', 'six', 'sicks', 'sixth'], 7: ['7', 'seven', 'seventh'], 8: ['8', 'eight', 'ate', 'eighth'] };
  const PIECE = { N: ['knight', 'night', 'nite', 'knights', 'horse', 'nights', 'knife', 'light knight'], B: ['bishop', 'bishops', 'fish', 'bishup'], R: ['rook', 'rock', 'brook', 'rooks', 'look', 'route', 'root', 'castle', 'rug', 'roof', 'ruck'],
    Q: ['queen', 'queens', 'quinn', 'green', 'clean', 'quin', 'quean'], K: ['king', 'kings', 'kin', 'kink', 'keen'], P: ['pawn', 'pawns', 'porn', 'pond', 'paun', 'on'] };
  // Whole words the recogniser often returns for a square ("before" = b4, "beef" ≈ b…).
  const FUSED = { before: 'b4', bee4: 'b4', b4: 'b4', seafood: 'c4', defour: 'd4', eat: 'e8', eighty: 'a8', ate: '8', sea4: 'c4', see4: 'c4', c4: 'c4', hate: 'h8', age8: 'h8' };
  const lookup = (map, w) => Object.keys(map).find(k => map[k].includes(w));

  function tokens(text) {
    let t = String(text).toLowerCase().replace(/[.,!?;:'"]/g, ' ').replace(/-/g, ' ');
    t = t.replace(/\b([a-h])\s*([1-8])\b/g, '$1$2');          // "e 4" → e4
    const out = [];
    t.split(/\s+/).filter(Boolean).forEach(w => {
      if (/^[a-h][1-8]$/.test(w)) { out.push({ sq: w }); return; }
      // Written chess notation from the recogniser: "Qd4", "QD4", "Nxf3", "Bc4", "R1e1", "Nbd2"
      let mm = w.match(/^([kqrbn])([a-h1-8])?(x)?([a-h][1-8])$/);
      if (mm && !(mm[1] === 'b' && !mm[2] && !mm[3] && false)) { out.push({ piece: mm[1].toUpperCase() }); if (mm[2]) out.push(/[a-h]/.test(mm[2]) ? { letter: mm[2] } : { num: mm[2] }); if (mm[3]) out.push({ x: true }); out.push({ sq: mm[4] }); return; }
      if (/^[kqrn]$/.test(w)) { out.push({ piece: w.toUpperCase() }); return; }     // lone "Q" = queen (b stays a file letter)
      if (/^[a-h]x[a-h][1-8]$/.test(w)) { out.push({ letter: w[0] }, { x: true }, { sq: w.slice(2) }); return; }
      if (/^[a-h][1-8][a-h][1-8]$/.test(w)) { out.push({ sq: w.slice(0, 2) }, { sq: w.slice(2) }); return; }
      if (FUSED[w] && FUSED[w].length === 2) { out.push({ sq: FUSED[w] }); return; }
      const fusedPiece = w.match(/^(queen|king|rook|knight|bishop|night|pawn)([a-h][1-8])$/);
      if (fusedPiece) { out.push({ piece: lookup(PIECE, fusedPiece[1]) }, { sq: fusedPiece[2] }); return; }
      const p = lookup(PIECE, w); if (p && w !== 'on') { out.push({ piece: p }); return; }
      if (w === 'on') { out.push({ word: 'on' }); return; }
      if (['takes', 'take', 'captures', 'capture', 'x', 'by', 'times'].includes(w)) { out.push({ x: true }); return; }
      const l = lookup(LETTER, w); if (l) { out.push({ letter: l }); return; }
      const n = lookup(NUM, w); if (n) { out.push({ num: n }); return; }
      out.push({ word: w });
    });
    // letter + number → square
    const merged = [];
    for (let i = 0; i < out.length; i++) {
      if (out[i].letter && out[i + 1] && out[i + 1].num) { merged.push({ sq: out[i].letter + out[i + 1].num }); i++; }
      else merged.push(out[i]);
    }
    return merged;
  }
  const words = text => ' ' + String(text).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const has = (text, list) => list.some(w => words(text).includes(' ' + w + ' '));

  /* ---------------- parsers ---------------- */
  function command(text) {
    const C = { repeat: ['repeat', 'again', 'say again', 'what', 'pardon'], peek: ['peek', 'peak', 'pique', 'show me', 'show board'],
      list: ['list', 'list pieces', 'where are the pieces'], next: ['next', 'continue', 'okay', 'ok', 'go on', 'carry on', 'done', 'check', 'ready', 'go'],
      stop: ['stop', 'stop listening', 'quit', 'pause'], resign: ['resign', 'i resign', 'give up'], cancel: ['cancel', 'no wait', 'undo'] };
    const w = words(text).trim();
    return Object.keys(C).find(k => C[k].includes(w)) || null;
  }
  function movey(text) { return tokens(text).some(t => t.sq || t.piece) || /castl/.test(String(text).toLowerCase()); }
  function chessy(text) { return !!command(text) || tokens(text).some(t => t.sq || t.piece) || colour(text) !== null || yesno(text) !== null || /castl/.test(String(text).toLowerCase()); }
  function square(text) { const sq = tokens(text).filter(t => t.sq); return sq.length ? sq[sq.length - 1].sq : null; }
  function squares(text) { return tokens(text).filter(t => t.sq).map(t => t.sq); }
  const NOT = / (not|isn t|isnt|not the) /;
  const flip = (text, v, other) => v !== null && NOT.test(words(text)) ? other(v) : v;
  function colour(text) { return flip(text, colour0(text), v => v === 'light' ? 'dark' : 'light'); }
  function colour0(text) { if (has(text, ['light', 'white', 'lite', 'lights', 'like', 'right light'])) return 'light'; if (has(text, ['dark', 'black', 'doc', 'duck', 'dock', 'darks'])) return 'dark'; return null; }
  function yesno(text) { if (/ (not the same|not same|not on the same|aren t the same) /.test(words(text))) return false; if (/ not different /.test(words(text))) return true; if (has(text, ['yes', 'yeah', 'yep', 'yup', 'correct', 'same', 'true', 'sure'])) return true; if (has(text, ['no', 'nope', 'not', 'nah', 'different', 'false', 'know'])) return false; return null; }
  // "white rook" → 'wR', "empty"/"nothing" → 'empty', "none" → 'none'
  function piece(text) {
    if (has(text, ['empty', 'nothing', 'blank', 'free'])) return 'empty';
    if (has(text, ['none', 'no piece', 'nobody'])) return 'none';
    const c = has(text, ['white', 'whites', 'light']) ? 'w' : has(text, ['black', 'blacks', 'dark']) ? 'b' : null;
    const p = tokens(text).find(t => t.piece);
    return c && p ? c + p.piece : p ? '?' + p.piece : null;
  }
  // Spoken move → list of SAN-ish candidates for chess.js to try, best first.
  function move(text) {
    const w = words(text);
    if (/ (castle|castles|castling|short castle|o o) /.test(w) || / king side /.test(w) || / kingside /.test(w)) {
      return / (queen side|queenside|long) /.test(w) ? ['O-O-O'] : ['O-O'];
    }
    if (/ (queen side|queenside) /.test(w)) return ['O-O-O'];
    const tk = tokens(text);
    let promo = '';
    const pi = tk.findIndex(t => t.word === 'promote' || t.word === 'promotes' || t.word === 'equals' || t.word === 'promoting');
    if (pi >= 0) { const p = tk.slice(pi).find(t => t.piece); if (p) promo = '=' + p.piece; }
    const pieceTok = tk.find(t => t.piece && t.piece !== 'P');
    const sqs = tk.filter(t => t.sq).map(t => t.sq);
    const capture = tk.some(t => t.x);
    if (!sqs.length) return [];
    const dest = sqs[sqs.length - 1];
    // "a eight knight": a piece named after a last-rank square is what the pawn becomes.
    if (!promo && /[18]$/.test(dest)) { const at = tk.map(t => t.sq).lastIndexOf(dest), after = tk.slice(at + 1).find(t => t.piece && /[QRBN]/.test(t.piece)); if (after && !tk.slice(0, at).some(t => t.piece && t.piece !== 'P')) promo = '=' + after.piece; }
    const P = pieceTok && tk.indexOf(pieceTok) < tk.findIndex(t => t.sq && t.sq === dest) ? pieceTok.piece : '';
    const out = [];
    if (sqs.length >= 2 && !P) out.push(sqs[0] + dest + (promo ? promo[1].toLowerCase() : ''));   // "e2 e4"
    // disambiguation: a lone file letter or rank number before the destination ("knight b d2", "rook one e1")
    const destIdx = tk.findIndex(t => t.sq === dest);
    const before = tk.slice(0, destIdx);
    const dl = before.filter(t => t.letter).pop(), dn = before.filter(t => t.num).pop();
    const dis = sqs.length >= 2 && P ? sqs[0] : dl ? dl.letter : dn ? dn.num : '';
    if (P) { out.push(P + dis + (capture ? 'x' : '') + dest + promo); if (dis) out.push(P + (capture ? 'x' : '') + dest); out.push(P + 'x' + dest, P + dest); if (P === 'B' && capture) out.push('bx' + dest); }
    else {
      if (capture && dl) out.push(dl.letter + 'x' + dest + promo);
      out.push(dest + promo);
      if (capture) out.push('x' + dest);     // marker: any capture onto dest
    }
    return [...new Set(out)];
  }

  /* ---------------- speaking ---------------- */
  // Read squares as "e 5" so voices don't say "e-five" as one word.
  const spellSquares = s => String(s).replace(/\b([a-h])([1-8])\b/g, '$1 $2');
  let quietUntil = 0;
  let voiceObj = null;
  // Echo guard: the mic can pick up the page's own voice from the speakers. Remember what we said for a while
  // and drop anything that sounds like it.
  const recent = [];
  const norm = t => String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  function remember(text) { recent.push({ w: norm(spellSquares(text)), at: Date.now() }); while (recent.length && Date.now() - recent[0].at > 15000) recent.shift(); }
  function isEcho(text) {
    // Only longer phrases are checked: a one-word answer like "light" may well repeat a word from the question.
    const w = norm(text); if (w.length < 4) return false;
    return recent.some(r => { const set = new Set(r.w); const hit = w.filter(x => set.has(x)).length; return hit / w.length >= 0.6; });
  }
  // When repeating what the page said is the right answer, the echo guard must not swallow it.
  function forget() { recent.length = 0; }
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    voiceObj = vs.find(v => /Samantha|Daniel|Google UK English|Google US English|Karen|Moira/.test(v.name)) || vs[0] || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, opts) {
    opts = opts || {};
    if (!('speechSynthesis' in window) || !text) return;
    if (opts.interrupt !== false) speechSynthesis.cancel();
    remember(text);
    const u = new SpeechSynthesisUtterance(spellSquares(text));
    u.onend = () => { quietUntil = Date.now() + 1200; };
    if (voiceObj) u.voice = voiceObj;
    u.rate = opts.rate || 1; u.lang = 'en-US';
    speechSynthesis.speak(u);
  }
  const say = (t) => speak(t, { interrupt: false });

  /* ---------------- listening ---------------- */
  let rec = null, active = false, wanted = false, handler = null, onStatus = () => {}, lastErr = '', starts = 0;
  const PHRASES = ['light', 'dark', 'yes', 'no', 'knight', 'bishop', 'rook', 'queen', 'king', 'pawn', 'takes', 'castles', 'next', 'repeat', 'peek', 'list', 'empty', 'none',
    'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel'];
  const talking = () => 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending);
  function make() {
    const r = new SR();
    // One long session: every new start() can trigger a permission prompt on some pages, so we restart only if the browser ends it.
    r.lang = 'en-US'; r.continuous = true; r.interimResults = false; r.maxAlternatives = 5;
    try { if ('processLocally' in r && localOk) r.processLocally = true; } catch (e) {}
    try { if (window.SpeechRecognitionPhrase && 'phrases' in r) r.phrases = PHRASES.map(p => new SpeechRecognitionPhrase(p, 3)); } catch (e) {}
    r.onresult = e => {
      const res = e.results[e.results.length - 1]; if (res.isFinal === false) return;
      // Ignore what we hear while the page is speaking (or just after), so it never answers itself.
      if (talking() || Date.now() < quietUntil) return;
      const alts = [];
      for (let i = 0; i < res.length; i++) alts.push(res[i].transcript.trim());
      const clean = alts.filter(a => a && !isEcho(a));
      if (!clean.length) return;
      if (handler) handler(clean);
    };
    r.onerror = e => {
      lastErr = e.error;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { wanted = false; onStatus('blocked', e.error); }
      else if (e.error !== 'no-speech' && e.error !== 'aborted') onStatus('error', e.error);
    };
    r.onend = () => { active = false; };
    return r;
  }
  let localOk = false;
  async function prepareLocal() {
    try {
      if (SR && SR.available) {
        const st = await SR.available({ langs: ['en-US'], processLocally: true });
        if (st === 'available') localOk = true;
        else if ((st === 'downloadable' || st === 'downloading') && SR.install) { onStatus('downloading'); localOk = await SR.install({ langs: ['en-US'], processLocally: true }); }
      }
    } catch (e) { localOk = false; }
  }
  let wasTalking = false;
  function loop() {
    if (!wanted) { if (active && rec) { try { rec.abort(); } catch (e) {} } return; }
    const t = talking();
    if (t) wasTalking = true; else if (wasTalking) { wasTalking = false; quietUntil = Math.max(quietUntil, Date.now() + 1200); }
    onStatus(t ? 'speaking' : 'listening');
    if (t && location.protocol !== 'file:') { if (active && rec) { try { rec.abort(); } catch (e) {} active = false; } return; }
    if (!t && Date.now() < quietUntil && location.protocol !== 'file:') return;
    if (!active) {
      try { rec = make(); rec.start(); active = true; starts++; } catch (e) { active = false; }
    }
  }
  setInterval(loop, 250);
  function listen(fn) { handler = fn; }
  function start() { if (!SR) return false; wanted = true; prepareLocal(); return true; }
  function stop() { wanted = false; if (rec) { try { rec.abort(); } catch (e) {} } active = false; onStatus('off'); if ('speechSynthesis' in window) speechSynthesis.cancel(); }

  /* ---------------- shared toggle UI ---------------- */
  function enabled() { try { return localStorage.getItem(KEY) === 'on'; } catch (e) { return false; } }
  function setEnabled(v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} }
  // Mount a toggle + status pill into el. onChange(on) is called when switched.
  function mount(el, onChange) {
    if (!el) return;
    if (!SR) { el.innerHTML = '<span class="vstatus muted" title="Try Chrome or Safari">🎤 Voice not supported in this browser</span>'; return; }
    el.innerHTML = '<button type="button" class="vbtn" id="vbtn" aria-pressed="false">🎤 Hands-free</button><span class="vstatus" id="vstatus"></span>';
    const b = el.querySelector('#vbtn'), st = el.querySelector('#vstatus');
    const paint = on => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '🎤 Hands-free on' : '🎤 Hands-free'; };
    let lastS = '';
    onStatus = (s, info) => {
      if (s === lastS && s !== 'error') return; lastS = s;
      const msg = { listening: '● Listening', speaking: '◌ Speaking', off: '', downloading: 'Downloading speech pack…', error: 'Mic problem: ' + info,
        blocked: location.protocol === 'file:' ? 'Mic blocked: open the site with "Start site" (see README)' : 'Mic blocked: allow the microphone for this page' }[s];
      if (msg !== undefined) { st.textContent = msg; st.className = 'vstatus ' + s; }
      if (s === 'blocked') { paint(false); setEnabled(false); onChange(false); }
    };
    if (location.protocol === 'file:') {
      const tip = document.createElement('div'); tip.className = 'vtip';
      tip.innerHTML = 'Opened as a file, so Chrome can\'t remember the microphone and asks every time. Double-click <b>Start site.command</b> once: this page then switches to the local address by itself, and <b>Allow while visiting the site</b> sticks there. Headphones stop the mic hearing the site\'s own voice.';
      el.appendChild(tip);
    }
    b.onclick = () => { const on = !enabled(); setEnabled(on); paint(on); if (on) start(); else stop(); onChange(on); };
    paint(enabled());
    // On a file page, wait a moment: if Start site is running the page moves to localhost first, so no mic prompt here.
    if (enabled()) { if (location.protocol === 'file:') setTimeout(start, 900); else start(); }
  }
  function heard(el, text, ok, alts) {
    if (!el) return;
    const more = (alts || []).filter(a => a && a !== text).slice(0, 3);
    el.textContent = 'Heard: “' + text + '”' + (more.length ? '  (also: ' + more.map(a => '“' + a + '”').join(', ') + ')' : '');
    el.className = 'heard ' + (ok ? 'ok' : 'bad');
  }

  BC.voice = { supported: !!SR, chessy, movey, isEcho, forget, tokens, command, square, squares, colour, yesno, piece, move, speak, say, listen, start, stop, enabled, mount, heard, spellSquares };
})(window.BC = window.BC || {});
