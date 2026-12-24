const { Match, Ball } = require('../models');
const { deliver } = require('./engine');
const { settle } = require('../services/predictions');
const { commentate, summarize } = require('../services/insights');
const EVERY = 2500;
// The unique (matchId, seq) index lets only one instance write each delivery.
async function tick() {
  for (const m of await Match.find({ running: true }).lean()) {
    const last = await Ball.findOne({ matchId: m.matchId }).sort({ seq: -1 }).lean();
    if (last && Date.now() - last.createdAt < EVERY - 200) continue;
    try {
      const ball = await Ball.create({ matchId: m.matchId, seq: (last?.seq || 0) + 1, ...deliver(last?.after) });
      // Not awaited: AI never delays the next delivery or its broadcast
      commentate(ball).catch((e) => console.error('Commentary:', e.message));
      if (ball.after.status !== 'live') summarize(ball).catch((e) => console.error('Summary:', e.message));
    } catch (e) { if (e.code !== 11000) throw e; }
  }
}
module.exports = () => {
  let timer, stopped = false;
  const loop = async () => {
    await tick().catch((e) => console.error('Simulator:', e.message));
    await settle().catch((e) => console.error('Scoring:', e.message));
    if (!stopped) timer = setTimeout(loop, EVERY);
  };
  loop();
  return () => { stopped = true; clearTimeout(timer); };
};
