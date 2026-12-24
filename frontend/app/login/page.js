'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
const labels = { name: 'Name', email: 'Email', password: 'Password', confirm: 'Confirm password' };
export default function Login() {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { authenticate } = useAuth();
  const router = useRouter();
  const submit = async (e) => {
    e.preventDefault();
    const { confirm, ...body } = Object.fromEntries(new FormData(e.target));
    if (signup && confirm !== body.password) return setError('Passwords do not match');
    setBusy(true); setError('');
    try { await authenticate(signup ? 'signup' : 'login', body); router.push('/'); }
    catch (err) { setError(err.response?.data?.error || 'Request failed. Try again.'); setBusy(false); }
  };
  const fields = signup ? ['name', 'email', 'password', 'confirm'] : ['email', 'password'];
  return (
    <main className="card mx-auto mt-6 max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">{signup ? 'Sign up' : 'Log in'}</h1>
      <form onSubmit={submit} className="space-y-3">
        {fields.map((f) => (
          <label key={f} className="block text-sm">{labels[f]}
            <input name={f} required className="input" type={f === 'email' ? 'email' : f === 'name' ? 'text' : 'password'}
              minLength={signup && f === 'password' ? 8 : undefined} />
          </label>
        ))}
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-primary py-2 font-semibold text-bg disabled:opacity-50">{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</button>
      </form>
      <button onClick={() => { setSignup(!signup); setError(''); }} className="mt-4 text-secondary">
        {signup ? 'Have an account? Log in' : 'New here? Sign up'}
      </button>
    </main>
  );
}
