'use client';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function useMatch(matchId) {
  const [balls, setBalls] = useState([]);
  const [status, setStatus] = useState('connecting');
  const [error, setError] = useState('');
  const [chat, setChat] = useState([]);
  const [board, setBoard] = useState(null);
  useEffect(() => {
    let ws, timer, stopped = false, last = 0, lastChat = 0, tries = 0;
    const add = (list) => {
      const fresh = list.filter((b) => b.seq > last);
      if (!fresh.length) return;
      last = fresh.at(-1).seq;
      setBalls((old) => [...old, ...fresh].slice(-60));
    };
    const retry = (fn) => { if (!stopped) timer = setTimeout(fn, Math.min(1000 * 2 ** tries++, 15000)); };
    const connect = () => {
      ws = new WebSocket(`${process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000/ws'}?matchId=${matchId}&since=${last}${lastChat ? `&chatSince=${lastChat}` : ''}`);
      ws.onopen = () => { tries = 0; setStatus('live'); };
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type === 'ball') add([m]);
        if (m.type === 'leaderboard') setBoard(m.leaderboard);
        if (m.type === 'chat' && m.seq > lastChat) { lastChat = m.seq; setChat((old) => [...old, m].slice(-100)); }
        if (m.type === 'commentary') setBalls((old) => old.map((b) => (b.seq === m.seq ? { ...b, commentary: m.commentary } : b)));
      };
      ws.onclose = () => { if (!stopped) { setStatus('reconnecting'); retry(connect); } };
    };
    const load = async () => {
      try {
        const { data } = await api.get('/matches');
        const seq = data.matches.find((m) => m.matchId === matchId)?.seq || 0;
        const res = await api.get(`/matches/${matchId}/balls`, { params: { since: Math.max(seq - 30, 0) } });
        if (stopped) return;
        setError(''); add(res.data.balls); connect();
      } catch {
        if (!stopped) { setError('Cannot reach the match server. Retrying…'); retry(load); }
      }
    };
    load();
    return () => { stopped = true; clearTimeout(timer); ws?.close(); };
  }, [matchId]);
  return { balls, status, error, chat, board };
}
