'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast, errorText } from '../../context/ToastContext';

export default function Predictions({ ball, board }) {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api.get('/matches/demo/predictions/me')
    .then((r) => { setData(r.data); setError(''); }).catch((e) => setError(errorText(e))), []);
  useEffect(() => { setData(null); }, [user]);
  useEffect(() => { if (user) load(); }, [user, ball?.game, ball?.innings, ball?.over, board, load]);
  const pick = async (bucket) => {
    setBusy(true);
    const { innings, over } = data.open;
    try { await api.post('/matches/demo/predictions', { innings, over, bucket }); toast('Prediction saved'); }
    catch (e) { toast(errorText(e)); }
    await load(); setBusy(false);
  };
  return (
    <section id="predictions" className="card space-y-3">
      <h2 className="font-semibold">Predictions</h2>
      {!user ? <Link href="/login" className="text-secondary">Log in to predict the next over</Link>
        : error ? <p role="alert" className="text-red-400">{error} <button onClick={load} className="underline">Retry</button></p>
        : !data ? <div aria-label="Loading predictions" className="h-24 animate-pulse rounded bg-white/5" />
        : <>
          <p>Runs in innings {data.open.innings}, over {data.open.over}?</p>
          {ball?.after.status === 'live' && <p className="text-sm text-muted">Legal balls left in this over: {(6 - (ball.after.balls % 6)) % 6}. Picks lock when the next over starts.</p>}
          <div className="flex gap-2">
            {['0-5', '6-10', '11+'].map((b) => (
              <button key={b} disabled={busy || !!data.current} aria-pressed={data.current?.bucket === b} onClick={() => pick(b)}
                className="flex-1 rounded-lg border border-white/20 py-2 disabled:opacity-50 aria-pressed:bg-primary aria-pressed:text-bg aria-pressed:opacity-100">{b}</button>
            ))}
          </div>
          <p className="text-sm">Points {data.totalPoints} · Rank {data.rank || '–'}</p>
          {data.recent.length === 0 && <p className="text-sm text-muted">No predictions yet.</p>}
          <ul className="max-h-40 overflow-y-auto text-sm text-muted" tabIndex={0}>
            {data.recent.map((p) => <li key={p._id}>Inn {p.innings}, over {p.over}: {p.bucket} · {p.status === 'scored' ? `${p.points} pts` : p.status}</li>)}
          </ul>
        </>}
    </section>
  );
}
