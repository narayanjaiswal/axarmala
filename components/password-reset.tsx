'use client';

import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

function PasswordField({ name, label }: { name: string; label: string }) {
  const [visible, setVisible] = useState(false);
  const id = 'reset-' + name;
  const Icon = visible ? EyeOff : Eye;
  return <div>
    <label htmlFor={id} className="font-bold">{label}</label>
    <div className="relative mt-1">
      <input id={id} className="input !pr-12" type={visible ? 'text' : 'password'}
        name={name} required minLength={12} maxLength={72} autoComplete="new-password"/>
      <button type="button" aria-controls={id}
        aria-label={(visible ? 'Hide ' : 'Show ') + (name === 'password' ? 'new password' : 'password confirmation')}
        onClick={() => setVisible(value => !value)}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 hover:text-navy focus-visible:ring-2 focus-visible:ring-navy">
        <Icon size={20} aria-hidden="true"/>
      </button>
    </div>
  </div>;
}

export function PasswordReset({ mode }: { mode: 'self' | 'request' | 'admin' | 'reset' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const reset = mode === 'reset';
  const standalone = reset || mode === 'request';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    const password = String(form.get('password') ?? '');
    if (reset && password !== form.get('confirm')) return setError('The passwords don’t match.');
    if (reset && new TextEncoder().encode(password).length > 72) return setError('Please use a shorter password (72 bytes maximum).');
    const token = new URLSearchParams(location.hash.slice(1));
    const body = reset ? { action: 'reset', password, id: token.get('id'),
      expires: Number(token.get('expires')), proof: token.get('proof') }
      : mode === 'self' ? { action: 'self' } : { action: 'request', email: form.get('email') };
    setBusy(true);
    try {
      const response = await fetch('/api/password-reset', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      if (response.ok) {
        if (reset) history.replaceState(null, '', location.pathname);
        setDone(true);
      } else if (reset && response.status === 400) setError('This link is invalid or has expired.');
      else if (response.status === 429) setError('Too many requests. Please try again in 15 minutes.');
      else setError('Unable to continue. Please try again later.');
    } catch { setError('Check your connection and try again.'); }
    finally { setBusy(false); }
  }

  const Heading = standalone ? 'h1' : 'h2';
  return <section className="card my-6 grid gap-4 p-6 text-navy">
    <Heading className="text-2xl font-black">{reset ? 'Choose a new password' : mode === 'admin'
      ? 'Reset a parent’s password' : mode === 'self' ? 'Account password' : 'Forgot your password?'}</Heading>
    {done ? <>
      <p role="status">{reset ? 'Your password has been updated. Sign in with your new password.'
        : 'If the email belongs to a parent account, a reset link should arrive shortly. It expires in 30 minutes. Please check spam too.'}</p>
      {mode === 'admin' && <button className="underline" onClick={() => setDone(false)}>Help another parent</button>}
    </> : <form onSubmit={submit} className="grid gap-4">
      {reset ? <>
        <p>Use at least 12 characters.</p>
        <PasswordField name="password" label="New password"/>
        <PasswordField name="confirm" label="Confirm new password"/>
      </> : mode === 'self' ? <p>We’ll email a password reset link to your account address.</p> :
        <label className="font-bold">{mode === 'admin' ? 'Parent email address' : 'Email used for your Axarmala account'}
          <input className="input mt-1" type="email" name="email" maxLength={254} required autoComplete={standalone ? 'email' : 'off'}/>
        </label>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="btn justify-self-start" disabled={busy}>{busy ? 'Please wait…' : reset ? 'Save new password' : 'Email password reset link'}</button>
      {reset && error && <Link href="/forgot-password" className="underline">Request a new link</Link>}
    </form>}
    {standalone && <Link className="font-bold text-teal-800 underline" href="/login">Back to sign in</Link>}
  </section>;
}
