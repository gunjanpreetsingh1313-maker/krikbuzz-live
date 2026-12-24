const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const str = (v) => (typeof v === 'string' ? v : '');
const reply = (res, u, status = 200) => res.status(status).json({
  token: jwt.sign({ sub: u.id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { _id: u.id, name: u.name, email: u.email, role: u.role },
});
exports.signup = async (req, res) => {
  const name = str(req.body?.name).trim(), email = str(req.body?.email).trim().toLowerCase();
  const password = str(req.body?.password);
  if (!name || name.length > 60 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || Buffer.byteLength(password) > 72)
    return res.status(400).json({ error: 'Valid name, email and 8-72 character password required' });
  try {
    reply(res, await User.create({ name, email, password: await bcrypt.hash(password, 12) }), 201);
  } catch (e) {
    if (e.code !== 11000) throw e;
    res.status(409).json({ error: 'Email already registered' });
  }
};
exports.login = async (req, res) => {
  const u = await User.findOne({ email: str(req.body?.email).trim().toLowerCase() }).select('+password');
  if (!u || !(await bcrypt.compare(str(req.body?.password), u.password)))
    return res.status(401).json({ error: 'Invalid email or password' });
  reply(res, u);
};
