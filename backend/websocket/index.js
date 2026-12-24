const { WebSocketServer } = require('ws');
const { Match, Ball, Chat, Prediction } = require('../models');
const { leaderboard } = require('../services/predictions');
// Replay and live share one path: each socket gets everything after its cursor, in order.
module.exports = (server) => {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1024 });
  wss.on('connection', async (ws, req) => {
    ws.on('error', () => ws.terminate());
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    try {
      const q = new URL(req.url, 'http://x').searchParams;
      const matchId = q.get('matchId'), since = Number(q.get('since') || 0), origin = req.headers.origin;
      if ((origin && process.env.CLIENT_URL && origin !== process.env.CLIENT_URL)
        || !Number.isSafeInteger(since) || since < 0 || !matchId || !(await Match.exists({ matchId })))
        return ws.close(1008, 'Invalid request');
      const last = await Chat.findOne({ matchId }).sort({ seq: -1 }).lean();
      const chatSince = q.has('chatSince') ? Number(q.get('chatSince')) : Math.max((last?.seq || 0) - 50, 0);
      if (!Number.isSafeInteger(chatSince) || chatSince < 0) return ws.close(1008, 'Invalid request');
      Object.assign(ws, { matchId, cursor: since, chatCursor: chatSince, commentsFrom: new Date(Date.now() - 30000), sent: new Set() });
    } catch { ws.close(1011, 'Server error'); }
  });
  let busy = false;
  const pump = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      const cache = new Map();
      for (const ws of wss.clients) {
        if (!ws.matchId || ws.readyState !== 1 || ws.bufferedAmount > 1e6) continue;
        const key = `${ws.matchId}:${ws.cursor}`;
        if (!cache.has(key)) cache.set(key, await Ball.find({ matchId: ws.matchId, seq: { $gt: ws.cursor } })
          .sort({ seq: 1 }).limit(200).lean());
        for (const b of cache.get(key)) { ws.send(JSON.stringify({ ...b, type: 'ball' })); ws.cursor = b.seq; }
        const { matchId } = ws;
        const chats = await Chat.find({ matchId, seq: { $gt: ws.chatCursor } }).sort({ seq: 1 }).limit(100).lean();
        for (const c of chats) { ws.send(JSON.stringify({ ...c, type: 'chat' })); ws.chatCursor = c.seq; }
        const updates = await Ball.find({ matchId, commentaryAt: { $gt: ws.commentsFrom }, seq: { $lte: ws.cursor } })
          .sort({ commentaryAt: 1 }).limit(100).select('seq commentary commentaryAt').lean();
        for (const u of updates) {
          if (!ws.sent.has(u.seq)) ws.send(JSON.stringify({ type: 'commentary', seq: u.seq, commentary: u.commentary }));
          ws.sent.add(u.seq);
          // keep a 2s overlap so near-simultaneous writes are not skipped
          ws.commentsFrom = new Date(Math.max(ws.commentsFrom, u.commentaryAt - 2000));
        }
        const scored = await Prediction.findOne({ matchId, settledAt: { $ne: null } }).sort({ settledAt: -1 }).lean();
        const version = scored ? scored.settledAt.getTime() : 0;
        if (ws.boardVersion !== version) {
          ws.send(JSON.stringify({ type: 'leaderboard', leaderboard: await leaderboard(matchId) }));
          ws.boardVersion = version;
        }
      }
    } catch (e) { console.error('WebSocket:', e.message); }
    busy = false;
  }, 400);
  const beat = setInterval(() => wss.clients.forEach((ws) => {
    if (!ws.alive) return ws.terminate();
    ws.alive = false; ws.ping();
  }), 30000);
  return () => { clearInterval(pump); clearInterval(beat); wss.clients.forEach((w) => w.close(1001)); };
};
