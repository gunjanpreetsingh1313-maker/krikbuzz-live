'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast, errorText } from '../../context/ToastContext';

export default function Chat({ messages, status }) {
  const { user } = useAuth();
  const toast = useToast();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef(null);
  const atBottom = useRef(true);
  useEffect(() => { if (atBottom.current) list.current.scrollTop = list.current.scrollHeight; }, [messages]);
  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try { await api.post('/matches/demo/chat', { text }); setText(''); }
    catch (err) { toast(errorText(err)); }
    setBusy(false);
  };
  return (
    <section id="chat" className="card space-y-3">
      <h2 className="font-semibold">Fan chat</h2>
      {status !== 'live' && <p className="text-sm text-yellow-400">Connecting to chat…</p>}
      <ul ref={list} tabIndex={0} aria-label="Messages" className="h-64 space-y-2 overflow-y-auto text-sm"
        onScroll={(e) => { const el = e.target; atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}>
        {!messages.length && <li className="text-muted">No messages yet.</li>}
        {messages.map((m) => <li key={m.seq}><strong className="text-secondary">{m.name}</strong> <time className="text-muted">{new Date(m.createdAt).toLocaleTimeString()}</time><p className="break-words">{m.text}</p></li>)}
      </ul>
      {user ? <form onSubmit={send} className="flex gap-2">
        <input aria-label="Chat message" className="input" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
        <button disabled={busy} className="rounded-lg bg-primary px-4 text-bg disabled:opacity-50">Send</button>
      </form> : <Link href="/login" className="text-secondary">Log in to chat</Link>}
    </section>
  );
}
