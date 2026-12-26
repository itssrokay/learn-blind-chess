/* Try-it demos for the Tips & tricks corner. Each demo: BC.demos[key](host) renders into host.
   Every answer is given in text as well as on the board; all controls are buttons (keyboard + tap). */
(function () {
  const B = BC.board, F = B.FILES;
  const pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  const fnum = function (sq) { return F.indexOf(sq[0]) + 1; };
  function frame(host, title, ask) {
    host.innerHTML = '<div class="demo-head"><span class="badge">Try it</span><h3>' + title + '</h3></div><p class="demo-ask" aria-live="polite"></p><div class="demo-body"></div><div class="demo-fb" aria-live="polite"></div><div class="demo-actions"></div>';
    const q = function (s) { return host.querySelector(s); };
    q('.demo-ask').innerHTML = ask || '';
    return { ask: q('.demo-ask'), body: q('.demo-body'), fb: q('.demo-fb'), actions: q('.demo-actions') };
  }
  function btn(label, cls, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.innerHTML = label; b.addEventListener('click', fn); return b; }
  function verdict(ok, text) { return '<p class="demo-verdict ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ Right.' : '✕ Not quite.') + '</p>' + text; }

  const demos = {};

  /* 1. Square colour two ways (C1 add, C2 CAGE). */
  demos.colour = function (host) {
    let sq = 'e5';
    const ui = frame(host, 'Two ways to get the colour');
    function round() {
      ui.ask.innerHTML = 'What colour is <b class="demo-sq">' + sq + '</b>?';
      ui.body.innerHTML = ''; ui.fb.innerHTML = ''; ui.actions.innerHTML = '';
      const row = document.createElement('div'); row.className = 'demo-choices';
      ['Dark', 'Light'].forEach(function (c) { row.appendChild(btn(c, 'choice-sm', function () { answer(c === 'Light'); })); });
      ui.body.appendChild(row);
    }
    function answer(saidLight) {
      const light = B.isLight(sq), f = fnum(sq), r = +sq[1], sum = f + r, odd = f % 2 === 1;
      ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>';
      B.render(ui.body.firstChild, { coords: true, marks: (function () { const m = {}; m[sq] = 'target'; return m; })() });
      ui.fb.innerHTML = verdict(saidLight === light,
        '<p><b>' + sq + ' is ' + (light ? 'light' : 'dark') + '.</b></p>' +
        '<p><b>Add:</b> ' + sq[0] + ' = ' + f + ', plus ' + r + ' = ' + sum + ', ' + (sum % 2 ? 'odd, so light' : 'even, so dark') + '.</p>' +
        '<p><b>CAGE:</b> ' + sq[0] + (odd ? ' is' : ' is not') + ' in C-A-G-E, so the file is ' + (odd ? 'odd' : 'even') + '. Rank ' + r + ' is ' + (r % 2 ? 'odd' : 'even') + '. ' + ((f % 2) === (r % 2) ? 'They match, so dark.' : 'They differ, so light.') + '</p>');
      ui.actions.innerHTML = '';
      ui.actions.appendChild(btn('Another square', 'primary', function () { sq = B.random(sq); round(); }));
      ui.actions.appendChild(link('Practise in Square colour →', 'drill.html?d=colour'));
    }
    round();
  };

  /* 2. The flip that keeps the name (O4/O5). */
  demos.flip = function (host) {
    let sq = 'f7';
    const ui = frame(host, 'The flip keeps the name');
    function show() {
      ui.ask.innerHTML = 'Here is <b class="demo-sq">' + sq + '</b> from White’s side. Remember where it is, then turn the board.';
      ui.fb.innerHTML = ''; ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>';
      const m = {}; m[sq] = 'target'; B.render(ui.body.firstChild, { coords: true, marks: m });
      ui.actions.innerHTML = ''; ui.actions.appendChild(btn('Turn the board', 'primary', ask));
    }
    function ask() {
      ui.ask.innerHTML = 'Now you sit on Black’s side, no labels. Tap <b class="demo-sq">' + sq + '</b>.';
      ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>'; ui.actions.innerHTML = '';
      B.render(ui.body.firstChild, { orientation: 'black', coords: false, onClick: function (t) { done(t); } });
    }
    function done(t) {
      const m = {}; m[sq] = t === sq ? 'right' : 'missed'; if (t !== sq) m[t] = 'wrong';
      B.render(ui.body.firstChild, { orientation: 'black', coords: true, marks: m });
      const col = 8 - fnum(sq) + 1, row = 9 - +sq[1];
      const ord = function (n) { return ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][n]; };
      ui.fb.innerHTML = verdict(t === sq, '<p>' + (t === sq ? '' : 'You tapped ' + t + '. ') + 'From Black’s side the files run h to a, and rank 8 is nearest. So ' + sq + ' is the ' + ord(col) + ' file from the left and the ' + ord(row) + ' rank from the bottom. The view turned; the name stayed ' + sq + '.</p><p class="muted">Mirror pairs: a/h, b/g, c/f, d/e and ranks 1/8, 2/7, 3/6, 4/5.</p>');
      ui.actions.innerHTML = '';
      ui.actions.appendChild(btn('Another square', 'primary', function () { sq = B.random(sq); show(); }));
      ui.actions.appendChild(link('Practise in Find the square →', 'drill.html?d=find'));
    }
    show();
  };

  /* 3. Catch the diagonal impostor (D1/D2). */
  function diagSet() {
    for (;;) {
      const a = B.parse(B.random()); const opts = [], fakes = [];
      for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
        const df = Math.abs(f - a.file), dr = Math.abs(r - a.rank); if (!df || !dr) continue;
        if ((df + dr) % 2) continue; // same colour only
        if (df === dr && df >= 3) opts.push(B.name(f, r)); else if (df !== dr && Math.abs(df - dr) === 2 && df >= 2 && dr >= 2) fakes.push(B.name(f, r));
      }
      if (opts.length && fakes.length) return { a: B.name(a.file, a.rank), real: pick(opts), fake: pick(fakes) };
    }
  }
  demos.diag = function (host) {
    let s = { a: 'c1', real: 'h6', fake: 'g7' };
    const ui = frame(host, 'Catch the diagonal impostor');
    function round() {
      ui.ask.innerHTML = 'All three squares are the same colour. Which pair shares a diagonal?';
      ui.fb.innerHTML = ''; ui.actions.innerHTML = ''; ui.body.innerHTML = '';
      const row = document.createElement('div'); row.className = 'demo-choices';
      const pairs = Math.random() < .5 ? [s.real, s.fake] : [s.fake, s.real];
      pairs.forEach(function (b) { row.appendChild(btn(s.a + ' · ' + b, 'choice-sm', function () { answer(b === s.real); })); });
      ui.body.appendChild(row);
    }
    function gap(x, y) { const p = B.parse(x), q = B.parse(y); return [Math.abs(p.file - q.file), Math.abs(p.rank - q.rank)]; }
    function answer(ok) {
      const p = B.parse(s.a), q = B.parse(s.real), m = {};
      const sf = Math.sign(q.file - p.file), sr = Math.sign(q.rank - p.rank);
      for (let f = p.file, r = p.rank; f >= 0 && f < 8 && r >= 0 && r < 8; f += sf, r += sr) m[B.name(f, r)] = 'line';
      for (let f = p.file, r = p.rank; f >= 0 && f < 8 && r >= 0 && r < 8; f -= sf, r -= sr) m[B.name(f, r)] = 'line';
      m[s.a] = 'target'; m[s.real] = 'right'; m[s.fake] = 'wrong';
      ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>'; B.render(ui.body.firstChild, { coords: true, marks: m });
      const g1 = gap(s.a, s.real), g2 = gap(s.a, s.fake);
      ui.fb.innerHTML = verdict(ok, '<p><b>' + s.a + ' to ' + s.real + '</b>: ' + g1[0] + ' files and ' + g1[1] + ' ranks. Equal gaps, so one diagonal.</p><p><b>' + s.a + ' to ' + s.fake + '</b>: ' + g2[0] + ' files and ' + g2[1] + ' ranks. Same colour, but the gaps differ, so no.</p>');
      ui.actions.innerHTML = '';
      ui.actions.appendChild(btn('Another pair', 'primary', function () { s = diagSet(); round(); }));
      ui.actions.appendChild(link('Practise in Diagonal check →', 'drill.html?d=diag'));
    }
    round();
  };

  /* 4. Knight jumps in two scans (K1). */
  function jumps(sq) {
    const p = B.parse(sq), a = [], b = [];
    [[2, 1], [2, -1], [-2, 1], [-2, -1]].forEach(function (d) { const f = p.file + d[0], r = p.rank + d[1]; if (f >= 0 && f < 8 && r >= 0 && r < 8) a.push(B.name(f, r)); });
    [[1, 2], [-1, 2], [1, -2], [-1, -2]].forEach(function (d) { const f = p.file + d[0], r = p.rank + d[1]; if (f >= 0 && f < 8 && r >= 0 && r < 8) b.push(B.name(f, r)); });
    return [a, b];
  }
  demos.knight = function (host) {
    let sq = 'g1', sel = {};
    const ui = frame(host, 'Knight jumps in two scans');
    function draw(marks, click) { const p = {}; p[sq] = 'wN'; B.render(ui.body.firstChild, { coords: true, pieces: p, marks: marks, onClick: click }); }
    function round() {
      sel = {};
      ui.ask.innerHTML = 'Tap every square the knight on <b class="demo-sq">' + sq + '</b> can jump to, then press Check.';
      ui.fb.innerHTML = ''; ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>';
      const click = function (t) { if (t === sq) return; if (sel[t]) delete sel[t]; else sel[t] = 'sel'; draw(sel, click); };
      draw(sel, click);
      ui.actions.innerHTML = ''; ui.actions.appendChild(btn('Check', 'primary', check));
    }
    function check() {
      const j = jumps(sq), all = j[0].concat(j[1]), m = {};
      let right = 0, wrong = [];
      Object.keys(sel).forEach(function (t) { if (all.indexOf(t) >= 0) { m[t] = 'right'; right++; } else { m[t] = 'wrong'; wrong.push(t); } });
      const missed = all.filter(function (t) { return !sel[t]; }); missed.forEach(function (t) { m[t] = 'missed'; });
      draw(m, null);
      const ok = !missed.length && !wrong.length;
      ui.fb.innerHTML = verdict(ok, '<p>' + right + ' of ' + all.length + ' found' + (missed.length ? '; missed ' + missed.join(', ') : '') + (wrong.length ? '; not a knight jump: ' + wrong.join(', ') : '') + '.</p>' +
        '<p><b>Scan 1</b> (two files, one rank): ' + (j[0].join(', ') || 'none') + '.<br><b>Scan 2</b> (one file, two ranks): ' + (j[1].join(', ') || 'none') + '.</p>');
      ui.actions.innerHTML = '';
      ui.actions.appendChild(btn('Another square', 'primary', function () { sq = pick(['a1', 'h8', 'b1', 'g2', 'd4', 'e5', 'c6', 'h4', 'a5', 'f3', 'e8', 'b7']); round(); }));
      ui.actions.appendChild(link('Practise in Knight hops →', 'drill.html?d=knight'));
    }
    round();
  };

  /* 5. Where does the rook stop? (P2) */
  demos.rook = function (host) {
    let s = { rook: 'd4', block: 'd6', own: true };
    const ui = frame(host, 'Where does the rook stop?');
    function pieces() { const p = {}; p[s.rook] = 'wR'; p[s.block] = s.own ? 'wP' : 'bP'; return p; }
    function round() {
      ui.ask.innerHTML = 'The white rook moves up the file. The pawn on ' + s.block + ' is <b>' + (s.own ? 'white (its own)' : 'black (an enemy)') + '</b>. Tap the furthest square it can reach.';
      ui.fb.innerHTML = ''; ui.actions.innerHTML = '';
      ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>';
      B.render(ui.body.firstChild, { coords: true, pieces: pieces(), onClick: answer });
    }
    function answer(t) {
      const br = +s.block[1], want = s.own ? s.block[0] + (br - 1) : s.block, m = {};
      for (let r = +s.rook[1] + 1; r <= (s.own ? br - 1 : br); r++) m[s.rook[0] + r] = 'line';
      m[want] = t === want ? 'right' : 'missed'; if (t !== want) m[t] = 'wrong';
      B.render(ui.body.firstChild, { coords: true, pieces: pieces(), marks: m });
      ui.fb.innerHTML = verdict(t === want, '<p>The rook stops at <b>' + want + '</b>. ' + (s.own ? 'It can’t land on its own pawn, so it stops one square before ' + s.block + '.' : 'It can capture the enemy pawn on ' + s.block + ' and stop there.') + ' Nothing beyond the pawn is reachable.</p>');
      ui.actions.innerHTML = '';
      ui.actions.appendChild(btn('Another one', 'primary', function () {
        const f = pick(F.split('')), r = 1 + Math.floor(Math.random() * 4), gap = 2 + Math.floor(Math.random() * 3);
        s = { rook: f + r, block: f + Math.min(8, r + gap), own: Math.random() < .5 }; round(); }));
      ui.actions.appendChild(link('Practise in Piece reach →', 'drill.html?d=reach'));
    }
    round();
  };

  /* 6. Which knight was it? (M3) */
  const KN = [
    { a: 'b1', b: 'f3', to: 'd2' }, { a: 'c3', b: 'g3', to: 'e4' }, { a: 'b5', b: 'f5', to: 'd6' }, { a: 'e2', b: 'e6', to: 'd4' },
  ];
  demos.whichknight = function (host) {
    let i = 0, which = 'a';
    const ui = frame(host, 'Which knight was it?');
    function move() { const k = KN[i], from = k[which]; return 'N' + (k.a[0] === k.b[0] ? from[1] : from[0]) + k.to; }
    function pieces(extra) { const k = KN[i], p = {}; p[k.a] = 'wN'; p[k.b] = 'wN'; return Object.assign(p, extra || {}); }
    function round() {
      const k = KN[i];
      ui.ask.innerHTML = 'Both white knights can reach ' + k.to + '. The move is <b class="demo-sq">' + move() + '</b>. Tap the knight that moved.';
      ui.fb.innerHTML = ''; ui.actions.innerHTML = '';
      ui.body.innerHTML = '<div class="board-wrap tiny-board"></div>';
      const m = {}; m[k.to] = 'target';
      B.render(ui.body.firstChild, { coords: true, pieces: pieces(), marks: m, onClick: function (t) { if (t === k.a || t === k.b) answer(t); } });
    }
    function answer(t) {
      const k = KN[i], from = k[which], other = which === 'a' ? k.b : k.a, ch = move()[1];
      const p = {}; p[other] = 'wN'; p[k.to] = 'wN';
      const m = {}; m[from] = 'from'; m[k.to] = t === from ? 'to right' : 'to';
      if (t !== from) m[t] = 'wrong';
      B.render(ui.body.firstChild, { coords: true, pieces: p, marks: m });
      ui.fb.innerHTML = verdict(t === from, '<p>The extra <b>' + ch + '</b> in ' + move() + ' names the ' + (k.a[0] === k.b[0] ? 'rank' : 'file') + ' the knight came from, so the knight on <b>' + from + '</b> moved. The one on ' + other + ' stays put.</p>');
      ui.actions.innerHTML = '';
      ui.actions.appendChild(btn('Another move', 'primary', function () { i = (i + 1) % KN.length; which = Math.random() < .5 ? 'a' : 'b'; round(); }));
      ui.actions.appendChild(link('Practise in Follow the moves →', 'drill.html?d=follow'));
    }
    round();
  };

  function link(label, href) { const a = document.createElement('a'); a.className = 'tip-try'; a.href = href; a.textContent = label; return a; }
  BC.demos = demos;
})();
