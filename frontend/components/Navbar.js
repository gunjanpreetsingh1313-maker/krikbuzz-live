'use client';
import Link from 'next/link';
import { Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
      <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary"><Radio aria-hidden />Krikbuzz Live</Link>
      {[['live', 'Live Matches'], ['predictions', 'Predictions'], ['leaderboard', 'Leaderboard'], ['scorecard', 'Scorecard'], ['chat', 'Chat'], ['ask', 'Ask AI']]
        .map(([id, label]) => <Link key={id} href={`/#${id}`}>{label}</Link>)}
      {user?.role === 'admin' && <Link href="/admin">Admin</Link>}
      <div className="ml-auto">
        {user ? <button onClick={logout}>Log out {user.name}</button> : <Link href="/login">Log in</Link>}
      </div>
    </nav>
  );
}
