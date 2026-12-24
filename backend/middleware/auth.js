const jwt = require('jsonwebtoken');
const { User } = require('../models');
exports.auth = async (req, res, next) => {
  let sub;
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    ({ sub } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }));
  } catch { return res.status(401).json({ error: 'Authentication required' }); }
  req.user = await User.findById(sub);
  return req.user ? next() : res.status(401).json({ error: 'Authentication required' });
};
exports.admin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admin only' });
