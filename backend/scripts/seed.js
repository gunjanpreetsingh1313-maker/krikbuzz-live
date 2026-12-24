require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connect = require('../config/db');
const { User } = require('../models');
(async () => {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
  if (!email || !pw || pw.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters)');
  await connect();
  await User.updateOne({ email: email.toLowerCase() },
    { name: 'Admin', role: 'admin', password: await bcrypt.hash(pw, 12) }, { upsert: true });
  console.log('Admin ready');
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
