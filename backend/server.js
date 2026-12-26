require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connect = require('./config/db');
const { User, Match, Ball, Prediction, Chat, InningsSummary } = require('./models');

(async () => {
  for (const k of ['MONGODB_URI', 'JWT_SECRET']) if (!process.env[k]) throw new Error(`${k} is required`);
  await connect();
  await Promise.all([User.init(), Match.init(), Ball.init(), Prediction.init(), Chat.init(), InningsSummary.init()]);
  await Match.updateOne({ matchId: 'demo' }, { $setOnInsert: { teamA: 'India', teamB: 'Australia' } }, { upsert: true });
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' || https://krikbuzz-livee.vercel.app/ }));
  app.use(express.json({ limit: '10kb' }));
  app.use('/api', require('./routes'));
  app.use((err, req, res, next) => {
    if (!err.status) console.error(err);
    res.status(err.status || 500).json({ error: err.status ? 'Bad request' : 'Server error' });
  });
  const server = app.listen(process.env.PORT || 5000);
  const stopWs = require('./websocket')(server);
  const stopSim = require('./simulator/runner')();
  const shutdown = () => { stopSim(); stopWs(); server.close(() => mongoose.disconnect().then(() => process.exit(0))); };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
})().catch((e) => { console.error(e.message); process.exit(1); });
