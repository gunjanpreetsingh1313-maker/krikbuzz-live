'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast, errorText } from '../../context/ToastContext';

export default function Admin() {
  const { user } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const admin = user?.role === 'admin';
  useEffect(() => {
    if (admin) api.get('/admin/users').then((r) => setUsers(r.data.users)).catch((e) => toast(errorText(e)));
  }, [admin, toast]);
  const simulate = async (action) => {
    try {
      const { data } = await api.post('/matches/demo/simulate', { action });
      toast(data.running ? 'Simulation running' : 'Simulation stopped');
    } catch (e) { toast(errorText(e)); }
  };
  if (!admin) return <main className="card m-4">Admins only. <Link href="/login" className="text-secondary">Log in</Link></main>;
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <section className="card flex flex-wrap gap-3">
        <h1 className="w-full text-xl font-bold">Admin dashboard</h1>
        <button onClick={() => simulate('start')} className="rounded-lg bg-primary px-4 py-2 text-bg">Start simulation</button>
        <button onClick={() => simulate('stop')} className="rounded-lg bg-red-600 px-4 py-2">Stop simulation</button>
        <Link href="/#chat" className="self-center text-secondary">Watch fan chat</Link>
      </section>
      <section className="card overflow-x-auto">
        <h2 className="mb-2 font-semibold">Users</h2>
        {!users ? <p className="animate-pulse">Loading…</p>
          : <ul className="text-sm">{users.map((u) => <li key={u._id}>{u.name} · {u.email} · {u.role}</li>)}</ul>}
      </section>
    </main>
  );
}
