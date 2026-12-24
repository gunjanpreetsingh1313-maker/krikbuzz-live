const router = require('express').Router();
const limit = require('express-rate-limit');
const a = require('../controllers/auth');
const m = require('../controllers/matches');
const p = require('../controllers/fans');
const ai = require('../controllers/ai');
const { auth, admin } = require('../middleware/auth');
const authLimit = limit({ windowMs: 15 * 60e3, limit: 30 });
router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.post('/auth/signup', authLimit, a.signup);
router.post('/auth/login', authLimit, a.login);
router.get('/matches', m.list);
router.get('/matches/:id/balls', m.balls);
router.get('/matches/:id/scorecard', m.scorecard);
router.post('/matches/:id/simulate', auth, admin, m.simulate);
router.post('/matches/:id/predictions', auth, p.requireMatch, p.predict);
router.get('/matches/:id/predictions/me', auth, p.requireMatch, p.mine);
router.get('/matches/:id/leaderboard', p.requireMatch, p.board);
router.get('/matches/:id/chat', p.requireMatch, p.history);
router.post('/matches/:id/chat', auth, p.requireMatch, p.send);
const askLimit = limit({ windowMs: 60e3, limit: 10, keyGenerator: (req) => String(req.user._id) });
router.post('/matches/:id/ask', auth, askLimit, p.requireMatch, ai.ask);
router.get('/matches/:id/summaries', p.requireMatch, ai.summaries);
router.get('/admin/users', auth, admin, async (req, res) => res.json({
  users: await require('../models').User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(200).lean(),
}));
module.exports = router;
