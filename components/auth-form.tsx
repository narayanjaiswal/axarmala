'use client';
import {Logo} from './logo';
import {ArrowLeft, Sparkles} from 'lucide-react';
import {resumeCheckout} from '@/lib/hosted-checkout';import {useEffect} from 'react';import {useState} from 'react';import Link from 'next/link';import {Eye,EyeOff} from 'lucide-react';
export function AuthForm({mode}:{mode:'login'|'register'}){const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [showPassword,setShowPassword]=useState(false);const [checkout,setCheckout]=useState(false);
useEffect(()=>{setCheckout(new URLSearchParams(location.search).get('checkout')==='1')},[]);
async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');const data=Object.fromEntries(new FormData(e.currentTarget));try{const res=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action:mode})});const json=await res.json();if(res.ok){
  try {
    if(!await resumeCheckout()) location.assign('/account');
  } catch(err) {
    setError(err instanceof Error ? 'Signed in. '+err.message+' Return to the book or cart to try again.' : 'Please return to your cart.');
  }
}else{setError(json.error||'Unable to continue')}}catch{setError('Unable to connect. Please try again.')}finally{setBusy(false)}}
  const login=mode==='login';
  const fields=<>
    <form onSubmit={submit} className={login?'mt-6 space-y-5 [&_input]:text-base [&_input]:focus:ring-2 [&_input]:focus:ring-amber-200 [&_label]:text-navy':'mt-7 space-y-4'}>{mode==='register'&&<label className="block text-sm font-semibold">Name<input className="input mt-1" name="name" autoComplete="name" placeholder="Your name"/></label>}<label className="block text-sm font-semibold">Email<input type="email" required className="input mt-1" name="email" autoComplete="email"/></label><div className="text-sm font-semibold">
      <div className="flex flex-wrap justify-between gap-2"><label htmlFor="password">Password</label>{login&&<Link href="/forgot-password" className="text-teal-800 underline underline-offset-4">Forgot password?</Link>}</div><div className="relative mt-1"><input id="password" type={showPassword?'text':'password'} minLength={mode==='register'?12:1} required className="input pr-12" name="password" autoComplete={mode==='register'?'new-password':'current-password'}/><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?'Hide password':'Show password'} aria-controls="password" aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">{showPassword?<EyeOff size={20} aria-hidden="true"/>:<Eye size={20} aria-hidden="true"/>}</button></div></div>
    {mode==='register'&&<p className="text-xs text-slate-500">Use at least 12 characters.</p>}{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
    <button disabled={busy} className={'btn w-full disabled:cursor-not-allowed disabled:opacity-60 '+(login?'!rounded-full !bg-navy py-3.5 text-lg hover:!bg-blue-900 focus-visible:ring-4 focus-visible:ring-amber-300':'')}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button></form>
    <p className="mt-6 text-center text-sm">{mode==='login'?<>New here? <Link href={checkout?'/register?checkout=1':'/register'} className="font-extrabold text-teal-800 underline underline-offset-4">Create an account</Link></>:<>Already have an account? <Link href={checkout?'/login?checkout=1':'/login'} className="font-bold text-orange">Sign in</Link></>}</p>
  </>;
  if(!login) return <main className="section min-h-[80vh]"><div className="card mx-auto max-w-md p-10"><div className="text-center text-6xl">📚</div><h1 className="mt-5 text-center text-3xl font-black text-navy">Join the Axarmala family!</h1><p className="mt-2 text-center text-slate-500">Create an account to save your learning adventures</p>{fields}</div></main>;

  return <main className="relative min-h-screen bg-gradient-to-br from-sky-100 via-cream to-amber-100 text-navy">
    <div aria-hidden="true" className="h-1.5 bg-[linear-gradient(90deg,#ff8061_0_20%,#ffd35a_20%_40%,#50c9aa_40%_60%,#65b5ed_60%_80%,#aa91ed_80%)]"/>
    <div className="mx-auto flex min-h-[calc(100svh-6px)] max-w-6xl flex-col justify-center px-4 py-4 sm:px-8 sm:py-8">
      <Link href="/" className="mb-3 inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-2 text-sm font-extrabold hover:bg-white focus-visible:ring-2 focus-visible:ring-navy">
        <ArrowLeft size={18} aria-hidden/> Back to home
      </Link>
      <div className="mx-auto grid w-full max-w-lg overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-[0_18px_60px_rgba(16,43,102,0.12)] lg:max-w-none lg:grid-cols-[1fr_1fr]">
        <div className="relative h-36 overflow-hidden rounded-[1.75rem] bg-sky-100 sm:h-48 lg:h-auto">
          <img src="/storytime-adventures-banner.png" alt="" fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[80%_52%] lg:object-[84%_center]"/>
          <div className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-navy/90 to-transparent px-9 pb-9 pt-28 lg:block">
            <p className="text-4xl font-black leading-tight text-white" style={{fontFamily:'var(--font-heading),sans-serif'}}>Little minds.<br/><span className="text-lemon">Big discoveries.</span></p>
          </div>
        </div>
        <section aria-labelledby="welcome" className="mx-auto w-full min-w-0 max-w-lg px-5 py-6 sm:px-10 lg:py-10">
          <div className="mb-5 flex justify-center [&_a]:!w-48 lg:[&_a]:!w-56"><Logo priority/></div>
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="text-amber-500" size={24} aria-hidden/>
            <h1 id="welcome" className="text-center text-3xl font-black sm:text-4xl">Welcome back!</h1>
          </div>
          <p className="mx-auto mt-2 max-w-xs text-center leading-relaxed text-slate-600">
            {checkout?'Sign in to continue to checkout.':'Parents, sign in to find your family’s books and downloads.'}
          </p>
          {fields}
        </section>
      </div>
    </div>
  </main>;
}
