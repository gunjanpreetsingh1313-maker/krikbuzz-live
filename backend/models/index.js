const { Schema, model } = require('mongoose');
const User = model('User', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['fan', 'admin'], default: 'fan' },
}, { timestamps: true }));
const Match = model('Match', new Schema({
  matchId: { type: String, required: true, unique: true }, teamA: String, teamB: String,
  totalOvers: { type: Number, default: 20 }, running: { type: Boolean, default: true },
}, { timestamps: true }));
const ball = new Schema({
  matchId: String, seq: Number, game: Number, innings: Number, over: Number, ball: Number,
  batter: String, bowler: String, runs: Number, extras: { type: { type: String }, runs: Number },
  wicket: Boolean, commentary: String, after: Schema.Types.Mixed, aiClaimed: Boolean, commentaryAt: Date,
}, { timestamps: true, minimize: false });
ball.index({ matchId: 1, seq: 1 }, { unique: true });
ball.index({ matchId: 1, commentaryAt: 1 });
module.exports = { User, Match, Ball: model('Ball', ball) };

User.schema.add({ chatTimes: { type: [Date], select: false } });
const prediction = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  matchId: String, game: Number, innings: Number, over: Number,
  bucket: { type: String, enum: ['0-5', '6-10', '11+'] },
  points: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'scored', 'void'], default: 'pending' },
  settledAt: Date,
}, { timestamps: true });
prediction.index({ userId: 1, matchId: 1, game: 1, innings: 1, over: 1 }, { unique: true });
prediction.index({ status: 1 });
prediction.index({ matchId: 1, settledAt: -1 });
const chat = new Schema({
  matchId: String, seq: Number,
  userId: { type: Schema.Types.ObjectId, ref: 'User' }, name: String, text: String,
}, { timestamps: true });
chat.index({ matchId: 1, seq: 1 }, { unique: true });
module.exports.Prediction = model('Prediction', prediction);
module.exports.Chat = model('Chat', chat);
const summary = new Schema({
  matchId: String, game: Number, innings: Number, summary: String, highlights: [String],
}, { timestamps: true });
summary.index({ matchId: 1, game: 1, innings: 1 }, { unique: true });
module.exports.InningsSummary = model('InningsSummary', summary);
