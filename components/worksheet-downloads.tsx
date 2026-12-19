'use client';
import {useState} from 'react';
import {requestCode,verifyCode,signOutReader} from '@/app/worksheet-actions';

type Reader={email:string;account:boolean};
export function WorksheetDownloads({slug,initial}:{slug:string;initial:Reader|null}){
  const [user,setUser]=useState(initial);
  const [email,setEmail]=useState('');
  const [code,setCode]=useState('');
  const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState('');
  async function run(action:()=>Promise<void>){
    if(busy) return;
    setBusy(true);setNote('');
    try {await action();}
    catch {setNote('Could not complete this request. Please try again or contact care@axarmala.com.');}
    finally {setBusy(false);}
  }
  async function download(format:string){
    const response=await fetch('/api/worksheet-download',{method:'POST',
      headers:{'Content-Type':'application/json','X-Worksheet':'download'},body:JSON.stringify({slug,format})});
    if(response.status===401){setUser(null);setSent(false);setNote('Please sign in again.');return;}
    if(!response.ok) throw new Error();
    const url=URL.createObjectURL(await response.blob());
    const link=document.createElement('a');
    link.href=url;link.download=slug+'.'+format;
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  return <fieldset disabled={busy} className="space-y-3">
    {user ? <>
      <p className="break-words text-sm">Signed in as {user.email} {!user.account &&
        <button type="button" className="font-bold underline" onClick={()=>run(async()=>{await signOutReader();setUser(null);setSent(false);setEmail('');setCode('');})}>Sign out</button>}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="btn-secondary" onClick={()=>run(()=>download('png'))}>Download as Image</button>
        <button type="button" className="btn" onClick={()=>run(()=>download('pdf'))}>Download as PDF</button>
      </div>
      <p className="text-center text-sm font-bold text-teal-800">Kids Friendly Actual Size = 18.5cm X 25cm</p>
      <p className="text-center text-sm text-slate-600">For accurate sizing, print the PDF at <strong>Actual Size (100%)</strong>.</p>
    </> : <form className="space-y-3" onSubmit={e=>{
      e.preventDefault();
      run(async()=>{
        if(!sent){
          const result=await requestCode(email);
          if(result.error) setNote(result.error);
          else {setCode('');setSent(true);}
        }else{
          const result=await verifyCode(email,code);
          if(result.error){setNote(result.error);return;}
          setUser({email,account:false});setCode('');setNote(result.warning||'');
        }
      });
    }}>
      <h2 className="text-xl font-bold text-navy">Sign in to download for free</h2>
      {sent ? <>
        <p>We sent a six-digit code to <strong className="break-all">{email}</strong>. It expires in 10 minutes.</p>
        <label className="block">Sign-in code<input className="input mt-1 w-full" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value)}/></label>
      </> : <>
        <p>Enter your email to unlock the PNG and PDF. No password or payment required.</p>
        <label className="block">Email address<input className="input mt-1 w-full" autoComplete="email" type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>
      </>}
      <button className="btn w-full" type="submit">{busy?'Please wait…':sent?'Verify and sign in':'Email me a code'}</button>
      {sent && <button type="button" className="text-sm font-bold underline" onClick={()=>{setSent(false);setNote('');}}>Change email or request another code</button>}
    </form>}
    <p role="status" className="text-sm font-bold text-teal-800">{note}</p>
  </fieldset>;
}
