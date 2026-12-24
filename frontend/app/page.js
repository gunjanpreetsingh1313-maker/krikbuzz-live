'use client';
import Scoreboard from '../components/scoreboard/Scoreboard';
import Commentary from '../components/commentary/Commentary';
import Predictions from '../components/predictions/Predictions';
import Leaderboard from '../components/leaderboard/Leaderboard';
import Scorecard from '../components/scoreboard/Scorecard';
import Chat from '../components/chat/Chat';
import { AskMatch, Summaries } from '../components/ai/Ai';
import useMatch from '../hooks/useMatch';
export default function Home() {
  const { balls, status, error, chat, board } = useMatch('demo');
  const ball = balls.at(-1);
  return (
    <main id="live" className="mx-auto max-w-6xl space-y-4 p-4">
      <p role="status" className="text-sm"><span aria-hidden className={status === 'live' ? 'text-primary' : 'text-yellow-400'}>● </span>Connection: {status}</p>
      {error && <p role="alert" className="card text-red-400">{error}</p>}
      {ball ? (
        <div className="grid items-start gap-4 lg:grid-cols-2"><Scoreboard ball={ball} /><Commentary balls={balls} /></div>
      ) : status === 'live' ? <p className="card">Waiting for the first ball.</p>
        : <div aria-label="Loading match" className="card h-64 animate-pulse" />}
      <Scorecard refresh={ball?.seq} current={ball?.innings} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Predictions ball={ball} board={board} />
        <Leaderboard rows={board} />
        <Chat messages={chat} status={status} />
        <AskMatch />
      </div>
      <Summaries refresh={ball && `${ball.game}-${ball.innings}-${ball.after.status}`} />
    </main>
  );
}
