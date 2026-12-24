const { Match, Ball, Prediction, Chat, User } = require('../models');
const { BUCKETS, openOver } = require('../services/scoring');
const { leaderboard } = require('../services/predictions');
const { moderate } = require('../services/moderation');
const latest = (matchId) => Ball.findOne({ matchId }).sort({ seq: -1 }).lean();
const fail = (res, code, error) => res.status(code).json({ error });

exports.requireMatch = async (req, res, next) => {
  req.match = await Match.findOne({ matchId: req.params.id }).lean();
  return req.match ? next() : fail(res, 404, 'Match not found');
};
exports.predict = async (req, res) => {
  const { innings, over, bucket } = req.body || {}, matchId = req.params.id;
  if (![1, 2].includes(innings) || !Number.isInteger(over) || !BUCKETS.includes(bucket))
    return fail(res, 400, 'Invalid innings, over or bucket');
  const open = openOver(await latest(matchId));
  if (innings !== open.innings || over !== open.over)
    return res.status(409).json({ error: 'Predictions are locked for that over', open });
  try {
    res.status(201).json({ prediction: await Prediction.create({ userId: req.user._id, matchId, ...open, bucket }) });
  } catch (e) {
    if (e.code !== 11000) throw e;
    fail(res, 409, 'You already predicted this over');
  }
};
exports.mine = async (req, res) => {
  const matchId = req.params.id, userId = req.user._id;
  const open = openOver(await latest(matchId));
  const [current, recent, totals] = await Promise.all([
    Prediction.findOne({ userId, matchId, ...open }).lean(),
    Prediction.find({ userId, matchId }).sort({ createdAt: -1 }).limit(20).lean(),
    Prediction.aggregate([{ $match: { userId, matchId } }, { $group: { _id: null, points: { $sum: '$points' } } }]),
  ]);
  const rank = (await leaderboard(matchId)).find((r) => r.userId === String(userId))?.rank || null;
  res.json({ open, current, recent, totalPoints: totals[0]?.points || 0, rank });
};
exports.board = async (req, res) => res.json({ leaderboard: await leaderboard(req.params.id) });
exports.history = async (req, res) => {
  const rows = await Chat.find({ matchId: req.params.id }).sort({ seq: -1 }).limit(50).lean();
  res.json({ messages: rows.reverse() });
};
exports.send = async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 300) return fail(res, 400, 'Message must be 1-300 characters');
  // Atomic sliding window: 5 messages per user per 10 seconds, across instances
  const now = new Date();
  const recent = { $filter: { input: { $ifNull: ['$chatTimes', []] }, cond: { $gt: ['$$this', new Date(now - 10000)] } } };
  const allowed = await User.findOneAndUpdate(
    { _id: req.user._id, $expr: { $lt: [{ $size: recent }, 5] } },
    [{ $set: { chatTimes: { $concatArrays: [recent, [now]] } } }]);
  if (!allowed) return fail(res, 429, 'Too many messages, wait a few seconds');
  if (await moderate(text)) return fail(res, 422, 'Message blocked by moderation');
  const matchId = req.params.id;
  for (let i = 0; i < 10; i++) {
    const last = await Chat.findOne({ matchId }).sort({ seq: -1 }).lean();
    try {
      const message = await Chat.create({ matchId, seq: (last?.seq || 0) + 1, userId: req.user._id, name: req.user.name, text });
      return res.status(201).json({ message });
    } catch (e) { if (e.code !== 11000) throw e; }
  }
  fail(res, 503, 'Chat is busy, try again');
};
