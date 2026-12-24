const { Ball, InningsSummary } = require('../models');
const { generate } = require('./ai');
const { buildFacts } = require('./facts');

exports.commentate = async (ball) => {
  const claimed = await Ball.findOneAndUpdate({ _id: ball._id, aiClaimed: { $ne: true } }, { aiClaimed: true });
  if (!claimed) return;
  const { batter, bowler, runs, extras, wicket, over, after } = ball.toObject();
  const text = await generate('Write one line of cricket commentary, under 25 words. Use only the JSON given. Do not invent shot direction, fielders or dismissal type.',
    JSON.stringify({ batter, bowler, runs, extras, wicket, over, score: `${after.runs}/${after.wickets}` }), { background: true });
  if (text) await Ball.updateOne({ _id: ball._id }, { commentary: text.split('\n')[0].slice(0, 200), commentaryAt: new Date() });
};

exports.summarize = async ({ matchId, game, innings }) => {
  const key = { matchId, game, innings };
  if (await InningsSummary.exists(key)) return;
  const balls = await Ball.find(key).sort({ seq: 1 }).lean();
  const facts = buildFacts(balls);
  const inn = facts.innings[0], bat = facts.topScorer, bowl = facts.mostWickets;
  const byOver = {};
  for (const b of balls) byOver[b.over] = (byOver[b.over] || 0) + b.runs + b.extras.runs;
  const [bigOver, bigRuns] = Object.entries(byOver).sort((a, b) => b[1] - a[1])[0];
  const highlights = [`${bat.name} top scored with ${bat.runs} off ${bat.balls}`,
    `${bowl.name} took ${bowl.wickets} for ${bowl.runs}`, `Over ${bigOver} produced ${bigRuns} runs`];
  const fallback = `${inn.team} made ${inn.runs}/${inn.wickets} in ${inn.overs} overs.`;
  const text = await generate('Summarise this cricket innings in under 100 words, including turning points. Use only the JSON facts.',
    JSON.stringify({ score: fallback, highlights, wicketOvers: balls.filter((b) => b.wicket).map((b) => b.over) }));
  await InningsSummary.updateOne(key, { $setOnInsert: { summary: text || fallback, highlights } }, { upsert: true });
};
