/* Opened as a file? The browser can't remember mic permission for files, so if the local
   server ("Start site") is running, move to http://localhost:8765, bringing progress along. */
(function () {
  const PORT = 8765, PFX = 'blindchess.';
  if (location.protocol === 'file:') {
    const page = location.pathname.split('/').pop() || 'index.html';
    const probe = new Image();
    probe.onload = () => {
      const data = {};
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PFX)) data[k] = localStorage.getItem(k); } } catch (e) {}
      const carry = Object.keys(data).length ? '#import=' + encodeURIComponent(JSON.stringify(data)) : '';
      location.replace('http://localhost:' + PORT + '/' + page + location.search + carry);
    };
    probe.src = 'http://localhost:' + PORT + '/img/pieces/wK.svg?probe=' + Date.now();
    return;
  }
  const m = location.hash.match(/^#import=(.+)$/);
  if (!m) return;
  // Only the hand-over from a file to this computer's own server may import. Anywhere else a link could plant data.
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) { history.replaceState(null, '', location.pathname + location.search); return; }
  try {
    const data = JSON.parse(decodeURIComponent(m[1]));
    Object.keys(data).forEach(k => {
      if (!k.startsWith(PFX)) return;
      const here = localStorage.getItem(k);
      if (k === PFX + 'v1' && here) {
        // Merge scores entry by entry, keeping whichever copy has more runs.
        const a = JSON.parse(here), b = JSON.parse(data[k]);
        Object.keys(b).forEach(e => { const x = a[e], y = b[e]; if (!x || ((y.runs || y.tries || 0) > (x.runs || x.tries || 0))) a[e] = y; });
        localStorage.setItem(k, JSON.stringify(a));
      } else if (k === PFX + 'sight.v1' && here) {
        // Add the days this copy doesn't have, oldest first.
        const a = JSON.parse(here), b = JSON.parse(data[k]); a.runs = a.runs || [];
        (b.runs || []).forEach(r => { if (r && !a.runs.some(x => x.day === r.day)) a.runs.push(r); });
        a.runs.sort((x, y) => x.day < y.day ? -1 : 1); if (!a.game) a.game = b.game; localStorage.setItem(k, JSON.stringify(a));
      } else if (!here) localStorage.setItem(k, data[k]);
    });
  } catch (e) {}
  history.replaceState(null, '', location.pathname + location.search);
})();

/* Best scores and history, stored in this browser only. */
(function (BC) {
  const KEY = 'blindchess.v1';
  // Stored data is shown on pages, so keep only the fields we know, as plain numbers and booleans.
  const NUM = ['score', 'total', 'ms', 'moves', 'peeks', 'illegal', 'at', 'answered', 'level', 'lists'], AIDS = ['full', 'discs', 'grid', 'none'];
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
  function cleanRun(r) {
    if (!plain(r)) return null;
    const o = {}; NUM.forEach(k => { if (typeof r[k] === 'number' && isFinite(r[k])) o[k] = r[k]; });
    if ('won' in r) o.won = r.won === true; if (AIDS.includes(r.aid)) o.aid = r.aid; return o;
  }
  function clean(d) {
    const out = {}, n = v => typeof v === 'number' && isFinite(v) ? v : 0;
    if (plain(d)) Object.keys(d).forEach(k => {
      const e = d[k]; if (!plain(e) || !/^[\w-]+:[\w-]+$/.test(k)) return;
      if (k.startsWith('check:')) { out[k] = { passed: e.passed === true, best: n(e.best), tries: n(e.tries), total: n(e.total) }; if (e.at) out[k].at = n(e.at); return; }
      out[k] = { runs: n(e.runs), best: cleanRun(e.best), last: cleanRun(e.last) }; if (e.blind) out[k].blind = cleanRun(e.blind); if (e.isNewBest) out[k].isNewBest = true;
    });
    return out;
  }
  function load() {
    let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { return {}; }
    if (!raw) return {};
    try { const d = JSON.parse(raw); if (plain(d)) return clean(d); } catch (e) {}
    try { if (!localStorage.getItem(KEY + '.bad')) localStorage.setItem(KEY + '.bad', raw); } catch (e) {}   // unreadable: keep a copy before it is overwritten
    return {};
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  // Higher score wins; for the same score the faster run wins.
  function better(a, b) { return !b || (!!a.won !== !!b.won ? !!a.won : a.score > b.score || (a.score === b.score && a.ms < b.ms)); }
  const isBlind = r => !!r && r.won === true && (r.aid === 'grid' || r.aid === 'none') && r.peeks <= 5;
  function record(drill, mode, result) {
    const d = load(); const k = drill + ':' + mode;
    const e = d[k] || { best: null, runs: 0 };
    result.at = Date.now();
    e.runs++; e.last = result;
    e.isNewBest = better(result, e.best);
    if (e.isNewBest) e.best = result;
    // A blind win: the pieces were never on screen, apart from a few peeks.
    if (isBlind(result) && better(result, e.blind)) e.blind = result;
    d[k] = e; save(d); return e;
  }
  function get(drill, mode) { return load()[drill + ':' + mode] || null; }
  // Most recent run of a drill in any mode.
  function latest(drill) {
    let out = null; const d = load();
    Object.keys(d).forEach(k => { if (k.split(':')[0] === drill && d[k].last && (!out || d[k].last.at > out.last.at)) out = d[k]; });
    return out;
  }
  // Pass checks: { passed: bool, best: score, at } per drill.
  function setCheck(drill, passed, score, total) {
    const d = load(); const k = 'check:' + drill; const e = d[k] || { passed: false, best: 0, tries: 0 };
    e.tries++; e.best = Math.max(e.best, score); e.total = total; if (passed) { e.passed = true; e.at = Date.now(); }
    d[k] = e; save(d); return e;
  }
  function check(drill) { return load()['check:' + drill] || null; }
  BC.progress = { record, get, latest, setCheck, check, isBlind };
})(window.BC = window.BC || {});
