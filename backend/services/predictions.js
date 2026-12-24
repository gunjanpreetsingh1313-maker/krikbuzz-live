const { Ball, Prediction, User } = require('../models');
const { points } = require('./scoring');

// Safe to repeat or run on several instances: only pending rows are changed.
async function settle() {
  const groups = await Prediction.aggregate([{ $match: { status: 'pending' } },
    { $group: { _id: { matchId: '$matchId', game: '$game', innings: '$innings', over: '$over' } } }]);
  for (const { _id: key } of groups) {
    const balls = await Ball.find(key).sort({ seq: 1 }).lean();
    const done = balls.filter((b) => !b.extras.type).length === 6 || balls.some((b) => b.after.status !== 'live');
    if (!done) {
      const last = await Ball.findOne({ matchId: key.matchId }).sort({ seq: -1 }).lean();
      // Void overs that can no longer happen (innings ended first)
      const passed = last && (last.game > key.game || (last.game === key.game &&
        (last.innings > key.innings || (last.innings === key.innings && last.after.status !== 'live'))));
      if (passed) await Prediction.updateMany({ ...key, status: 'pending' }, { status: 'void', settledAt: new Date() });
      continue;
    }
    const runs = balls.reduce((n, b) => n + b.runs + b.extras.runs, 0);
    for (const p of await Prediction.find({ ...key, status: 'pending' })) {
      const late = p.createdAt >= balls[0].createdAt;
      await Prediction.updateOne({ _id: p._id, status: 'pending' },
        { status: late ? 'void' : 'scored', points: late ? 0 : points(p.bucket, runs), settledAt: new Date() });
    }
  }
}

async function leaderboard(matchId) {
  const rows = await Prediction.aggregate([
    { $match: { matchId, status: 'scored' } },
    { $group: { _id: '$userId', points: { $sum: '$points' }, total: { $sum: 1 },
      correct: { $sum: { $cond: [{ $eq: ['$points', 10] }, 1, 0] } } } },
    { $sort: { points: -1, correct: -1, total: 1, _id: 1 } },
    { $limit: 100 },
    { $lookup: { from: User.collection.name, localField: '_id', foreignField: '_id', as: 'user' } },
  ]);
  return rows.map((r, i) => ({ rank: i + 1, userId: String(r._id), name: r.user[0]?.name || 'Former fan',
    points: r.points, correct: r.correct, accuracy: Math.round((r.correct / r.total) * 100) }));
}
module.exports = { settle, leaderboard };
