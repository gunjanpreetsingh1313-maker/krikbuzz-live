const { Match, Ball } = require('../models');
exports.list = async (req, res) => {
  const matches = await Match.find().lean();
  res.json({ matches: await Promise.all(matches.map(async (m) => {
    const last = await Ball.findOne({ matchId: m.matchId }).sort({ seq: -1 }).lean();
    return { ...m, seq: last?.seq || 0, scoreboard: last?.after || null };
  })) });
};
exports.balls = async (req, res) => {
  const since = Number(req.query.since ?? 0), matchId = req.params.id;
  if (!Number.isSafeInteger(since) || since < 0) return res.status(400).json({ error: 'Invalid since' });
  if (!(await Match.exists({ matchId }))) return res.status(404).json({ error: 'Match not found' });
  res.json({ balls: await Ball.find({ matchId, seq: { $gt: since } }).sort({ seq: 1 }).limit(1000).lean() });
};
exports.scorecard = async (req, res) => {
  const last = await Ball.findOne({ matchId: req.params.id }).sort({ seq: -1 }).lean();
  if (!last) return res.json({ game: null, innings: [] });
  const balls = await Ball.find({ matchId: req.params.id, game: last.game }).sort({ seq: 1 }).select('innings after').lean();
  res.json({ game: last.game, innings: require('../services/facts').scorecard(balls) });
};
exports.simulate = async (req, res) => {
  const running = req.body?.action !== 'stop';
  const m = await Match.findOneAndUpdate({ matchId: req.params.id }, { running }, { new: true });
  if (!m) return res.status(404).json({ error: 'Match not found' });
  res.json({ matchId: m.matchId, running });
};
