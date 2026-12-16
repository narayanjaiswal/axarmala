'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Activate(){
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    setBusy(true);
    try {
      const res = await fetch('/api/activate',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...Object.fromEntries(new URLSearchParams(location.hash.slice(1))),password})});
      if(res.ok){ location.replace('/account'); return; }
      setError((await res.json()).error);
    } catch {setError('Please try again or sign in if you already set your password.')}
    setBusy(false);
  }
  return <main className="section">
    <form onSubmit={submit} className="card mx-auto grid max-w-md gap-5 p-8">
      <h1 className="text-3xl font-bold">Welcome to Axarmala!</h1>
      <p>Set a password to open your downloads.</p>
      <label>New password (at least 12 characters)
        <input className="input mt-2" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={100} required/>
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="btn">{busy?'Saving…':'Open my downloads'}</button>
      <Link href="/login" className="underline">Already set a password? Sign in</Link>
    </form>
  </main>;
}
