/* Runs the computer opponent off the main thread. See chooseAsync in bot.js. */
importScripts('vendor/chess-0.10.3.js', 'bot.js');
onmessage = e => {
  const { id, start, moves, level } = e.data, g = new Chess(start);
  moves.forEach(m => g.move(m));
  const m = self.BC.bot.choose(g, level);
  postMessage({ id, move: m && { from: m.from, to: m.to, promotion: m.promotion } });
};
