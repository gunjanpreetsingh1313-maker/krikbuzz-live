# Krikbuzz Live
Run: `cd backend && npm install && cp .env.example .env` (fill in MONGODB_URI and JWT_SECRET), then `npm start`. `npm run seed` creates the admin. `npm test` checks the engine.

## API
- GET /api/health
- POST /api/auth/signup {name,email,password} and /api/auth/login {email,password} -> {token,user}
- GET /api/matches
- GET /api/matches/:id/balls?since=0 (max 1000; page using the last seq)
- POST /api/matches/demo/simulate (admin Bearer token) {"action":"start"|"stop"}
- WS /ws?matchId=demo&since=0

- POST /api/matches/:id/predictions (token) {innings,over,bucket}: only the next unstarted over
- GET /api/matches/:id/predictions/me (token): open over, your picks, points, rank
- GET /api/matches/:id/leaderboard
- GET and POST (token) /api/matches/:id/chat {text}: 5 per 10s, 422 if blocked
- WS also sends `chat` and `leaderboard` messages; reconnect with &chatSince=<seq>

## AI (Gemini)
Set GEMINI_API_KEY. Without it, or on errors: template commentary and summaries, word-list moderation (other messages are allowed), and a plain score for Ask.
Commentary makes about 24 calls a minute while the simulator runs; check your quota.
- POST /api/matches/:id/ask (token) {question} -> {answer}
- GET /api/matches/:id/summaries
- WS `commentary` messages replace a ball's text by seq

## Design
The scoreboard is stored with each ball, so one insert saves both. A unique index stops duplicate balls across instances. Each instance reads new balls from MongoDB for its sockets, so Redis is not needed yet.

## Deploy
Any Node 20+ host with WebSocket support: root `backend`, start `npm start`, set the variables from .env.example. Behind a proxy, configure Express `trust proxy` so rate limits apply per visitor.


## Frontend (Next.js)
`cd frontend && npm install && cp .env.example .env.local && npm run dev`, then open http://localhost:3000. Start the backend first.

