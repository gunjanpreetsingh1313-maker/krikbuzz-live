'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../context/ToastContext';

export function AskMatch() {
  const { user } = useAuth();
  const [log, setLog] = useState([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const ask = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    setBusy(true); setQuestion(''); setLog((l) => [...l, { me: true, text: q }]);
    try {
      const { data } = await api.post('/matches/demo/ask', { question: q });
      setLog((l) => [...l, { text: data.answer }]);
    } catch (err) { setLog((l) => [...l, { text: errorText(err) }]); }
    setBusy(false);
  };
  return (
    <section id="ask" className="card space-y-3">
      <h2 className="font-semibold">Ask the Match</h2>
      <div aria-live="polite" tabIndex={0} className="h-64 space-y-2 overflow-y-auto text-sm">
        {!log.length && <p className="text-muted">Try “Who is the top scorer?”</p>}
        {log.map((m, i) => <p key={i} className={m.me ? 'text-right text-secondary' : ''}>{m.text}</p>)}
        {busy && <p className="animate-pulse text-muted">Thinking…</p>}
      </div>
      {user ? <form onSubmit={ask} className="flex gap-2">
        <input aria-label="Your question" className="input" maxLength={200} value={question} onChange={(e) => setQuestion(e.target.value)} />
        <button disabled={busy} className="rounded-lg bg-primary px-4 text-bg disabled:opacity-50">Ask</button>
      </form> : <Link href="/login" className="text-secondary">Log in to ask</Link>}
    </section>
  );
}

export function Summaries({ refresh }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const load = () => api.get('/matches/demo/summaries')
      .then((r) => { setItems(r.data.summaries); setError(''); }).catch((e) => setError(errorText(e)));
    load();
    const t = setTimeout(load, 10000); // the summary is written shortly after the innings ends
    return () => clearTimeout(t);
  }, [refresh]);
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Innings summaries</h2>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {items?.length === 0 && <p className="text-muted">The first summary appears when an innings ends.</p>}
      {items?.slice(0, 2).map((s) => (
        <article key={s._id} className="text-sm">
          <h3 className="text-secondary">Match {s.game}, innings {s.innings}</h3>
          <p>{s.summary}</p>
          <ul className="list-disc pl-5 text-muted">{s.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </article>
      ))}
    </section>
  );
}
