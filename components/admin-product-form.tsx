'use client';import {useState} from 'react';import {saveProduct} from '@/app/admin/actions';
type Product={id:string;name:string;slug:string;description:string;kind:string;ageMin:number;ageMax:number;pages:number;subject:string;pdfPath:string|null;coverUrl:string|null;published:boolean;featured:boolean};
export function AdminProductForm({product}:{product?:Product}){const [saving,setSaving] = useState(false);
const [error,setError] = useState('');
async function submit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (busy || saving) return;
  const form = new FormData(event.currentTarget);
  setSaving(true);
  setError('');
  try {
    const result = await saveProduct(form);
    if (!result.error) {
      window.location.assign('/admin?tab=products');
      return;
    }
    setError(result.error);
  } catch {
    setError('Save could not be confirmed. Check the product list in another tab before trying again.');
  }
  setSaving(false);
}
const [pdf,setPdf]=useState(product?.pdfPath||'');const [cover,setCover]=useState(product?.coverUrl||'');const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);async function upload(file:File,kind:'pdf'|'cover'){
const max=(kind==='pdf'?30:8)*1024*1024;
if(!file.size||file.size>max){setStatus(`Choose a nonempty file of at most ${max/1024/1024}MB`);return;}
setBusy(true);setStatus('Uploading '+kind+'…');
const chunkSize=3*1024*1024;const parts=Math.ceil(file.size/chunkSize);const uploadId=crypto.randomUUID();
try{for(let part=0;part<parts;part++){
const body=new FormData();body.append('file',file.slice(part*chunkSize,(part+1)*chunkSize,file.type),file.name);body.append('kind',kind);body.append('uploadId',uploadId);body.append('part',String(part));body.append('parts',String(parts));
const res=await fetch('/api/admin/upload',{method:'POST',body});
const data=await res.json().catch(()=>({error:res.status===413?'Upload request is too large. Please refresh and try again.':'Upload could not be completed. Please try again.'}));
if(!res.ok)throw new Error(data.error||'Upload failed');
if(part===parts-1){if(kind==='pdf')setPdf(data.path);else setCover(data.url);}
else setStatus(`Uploading ${kind}… ${Math.round((part+1)/parts*100)}%`);
}setStatus('Upload successful. Save the product to keep these changes.');}catch(e){setStatus(e instanceof Error?e.message:'Upload failed')}finally{setBusy(false)}}return <form onSubmit={submit} className="card grid gap-4 p-6 md:grid-cols-2"><h3 className="col-span-full text-xl font-extrabold text-navy">{product?'Edit learning material':'Add learning material'}</h3><input type="hidden" name="id" value={product?.id||''}/><label>Name<input required className="admin-input" name="name" defaultValue={product?.name}/></label><label>URL slug<input className="admin-input" name="slug" defaultValue={product?.slug}/></label><label>Type<select className="admin-input" name="kind" defaultValue={product?.kind||'EBOOK'}>{['EBOOK','WORKSHEET','WORKBOOK','BUNDLE'].map(x=><option key={x}>{x}</option>)}</select></label><label>Subject<input className="admin-input" name="subject" defaultValue={product?.subject||'General Learning'}/></label><label>Age minimum<input className="admin-input" name="ageMin" type="number" min="3" max="6" defaultValue={product?.ageMin||3}/></label><label>Age maximum<input className="admin-input" name="ageMax" type="number" min="3" max="6" defaultValue={product?.ageMax||6}/></label><label>Number of pages<input className="admin-input" name="pages" required type="number" min="1" max="2000" defaultValue={product?.pages||10}/></label><label>Upload cover image<input className="admin-input" accept="image/png,image/jpeg,image/webp" type="file" disabled={busy || saving} onChange={e=>{const f=e.target.files?.[0];if(f)upload(f,'cover')}}/></label><label className="col-span-full">Description<textarea className="admin-input min-h-24" required minLength={10} name="description" defaultValue={product?.description}/></label><label className="col-span-full">Upload downloadable PDF<input className="admin-input" type="file" disabled={busy || saving} accept="application/pdf" onChange={e=>{const f=e.target.files?.[0];if(f)upload(f,'pdf')}}/></label><input type="hidden" name="pdfPath" value={pdf}/><input type="hidden" name="coverUrl" value={cover}/><p className="col-span-full text-sm text-slate-500">{pdf?'PDF uploaded: '+pdf:'No PDF uploaded yet'} {cover?'· Cover uploaded':''}</p>{status&&<p role="status" className="col-span-full text-sm text-orange">{status}</p>}<label><input type="checkbox" name="featured" defaultChecked={product?.featured}/> Featured</label><label><input type="checkbox" name="published" defaultChecked={product?.published}/> Publish (PDF required)</label>{error && <p role="alert" className="col-span-full rounded-xl bg-red-50 p-4 font-bold text-red-800">{error}</p>}<button disabled={busy || saving} className="btn col-span-full">{saving?'Saving…':busy?'Uploading…':'Save product'}</button></form>}
