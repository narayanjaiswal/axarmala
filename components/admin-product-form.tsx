'use client';import {useState} from 'react';import {saveProduct} from '@/app/admin/actions';
import {readGallery,isGalleryImage} from '@/lib/product-gallery';
import {ageRanges} from '@/lib/age-ranges';
import {detectPdfLanguage,productLanguages} from '@/lib/pdf-language';
import {readAge} from '@/lib/pdf-age';
import {productCopy,type Source} from '@/lib/product-copy';
import {productSubjects} from '@/lib/product-subjects';

import {bookSkills,skills} from '@/lib/book-skills';
type Product={learningInfo?:{benefit:string;skills?:string|null}|null;id:string;name:string;slug:string;description:string;kind:string;ageMin:number;ageMax:number;pages:number;subject:string;languageInfo?:{language:string}|null;previewUrl:string|null;pdfPath:string|null;coverUrl:string|null;published:boolean;featured:boolean};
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
      window.location.assign('/admin?tab=products'+(result.cleanupWarning?'&notice=pdf-cleanup':''));
      return;
    }
    setError(result.error);
  } catch {
    setError('Save could not be confirmed. Check the product list in another tab before trying again.');
  }
  setSaving(false);
}
const [pages,setPages]=useState(product?.pages?.toString() ?? '');
const [source,setSource]=useState<Source|null>(null);
const [kind,setKind]=useState(product?.kind||'EBOOK');
const [subject,setSubject]=useState(product?.subject||productSubjects[0]);
const [manualLanguage,setManualLanguage]=useState<string|undefined>();
const [detectedLanguage,setDetectedLanguage]=useState<string|undefined>();
const language=manualLanguage ?? detectedLanguage ?? (product?.languageInfo?.language || 'English');
const [ageNote,setAgeNote]=useState('');
const [ageRange,setAgeRange]=useState(product?product.ageMin+'-'+product.ageMax:'3-6');
const [name,setName]=useState(product?.name || undefined);
const [slug,setSlug]=useState(product?.slug || undefined);
const [benefit,setBenefit]=useState<string|undefined>();
const [description,setDescription]=useState(product?.description || undefined);
const auto=source?productCopy(source,{kind,subject,ageRange,pages},name):null;
const [chosen,setChosen]=useState<string[]|undefined>();
const suggested=source
  ? bookSkills(null,source.filename,source.title,source.topic,...source.samples,subject)
  : bookSkills(null,name,description,subject);
const checkedSkills=chosen ?? (product?.learningInfo?.skills!=null ? bookSkills(product.learningInfo.skills) : suggested);
const [pageNote,setPageNote]=useState('');
const [pdf,setPdf]=useState(product?.pdfPath||'');const [cover,setCover]=useState(product?.coverUrl||'');const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);
const [images,setImages]=useState(()=>readGallery(product?.previewUrl).images);
const [generated,setGenerated]=useState(()=>readGallery(product?.previewUrl).generated);
const [previewNote,setPreviewNote]=useState('');
async function uploadFile(file:File,kind:'pdf'|'cover'){
  const max=(kind==='pdf'?30:8)*1024*1024;
  if(!file.size||file.size>max) throw new Error(file.name+' must be nonempty and at most '+max/1024/1024+' MB.');
  const chunkSize=3*1024*1024;const parts=Math.ceil(file.size/chunkSize);const uploadId=crypto.randomUUID();
for(let part=0;part<parts;part++){
const body=new FormData();body.append('file',file.slice(part*chunkSize,(part+1)*chunkSize,file.type),file.name);body.append('kind',kind);body.append('uploadId',uploadId);body.append('part',String(part));body.append('parts',String(parts));
const res=await fetch('/api/admin/upload',{method:'POST',body});
const data=await res.json().catch(()=>({error:res.status===413?'Upload request is too large. Please refresh and try again.':'Upload could not be completed. Please try again.'}));
if(!res.ok)throw new Error(data.error||'Upload failed');

    if(part===parts-1){
      if(kind==='pdf' && typeof data.path==='string') {
        setDetectedLanguage(detectPdfLanguage({...data,filename:file.name}));
        let range=readAge(...(data.samples||[]),data.title,data.topic,file.name);
        if(!range){
          setStatus('Checking the cover for an age range…');
          try {
            const {coverAge}=await import('@/lib/cover-age');
            range=await coverAge(file);
          } catch { /* Keep manual entry available if OCR is unavailable. */ }
        }
        if(range) setAgeRange(range);
        setAgeNote(range?'Detected from PDF upload. Please review.':'No supported age detected. Check the selected ages.');
        setBenefit(undefined);
        setSource({filename:file.name,title:data.title,topic:data.topic,samples:data.samples||[]});
        const detected=Number.isInteger(data.pages) && data.pages>0;
        setPages(detected ? String(data.pages) : '');
        setPageNote(!detected ? 'Enter the page count manually.' :
          data.pages>2000 ? 'This PDF exceeds the 2,000-page limit.' : 'Detected from PDF');
        return data.path as string;
      }
      if(kind==='cover' && isGalleryImage(data.url)) return data.url as string;
      throw new Error('Missing file reference. Please retry.');
    }
  }
  throw new Error('Incomplete upload.');
}

async function upload(input:HTMLInputElement,kind:'cover'|'gallery'|'pdf'){
  const files=Array.from(input.files||[]);
  input.value='';
  if(!files.length || busy || saving) return;
  setBusy(true);
  setError('');
  try {
    for(const [i,file] of files.entries()){
      setStatus('Uploading '+file.name+' ('+(i+1)+' of '+files.length+')');
      const ref=await uploadFile(file,kind==='pdf'?'pdf':'cover');
      if(kind==='gallery') setImages(prev=>[...prev,ref]);
      else if(kind==='pdf') {
        setPdf(ref);
        setPreviewNote('');
        setStatus('Creating inside-page previews…');
        const added:string[]=[];
        try {
          const {makePreviews}=await import('@/lib/pdf-previews');
          const previews=await makePreviews(file);
          for(const preview of previews){
            setStatus('Uploading preview from page '+preview.page+'…');
            added.push(await uploadFile(preview.file,'cover'));
          }
          setPreviewNote(added.length===3 ? 'Three previews generated. Review them before saving.' :
            'Generated '+added.length+' of 3 previews. Add more images manually if needed.');
        } catch {
          setPreviewNote('PDF uploaded. Only '+added.length+' previews were created. Add any missing images manually.');
        }
        setImages(prev=>[...prev.filter(url=>!generated.includes(url)),...added]);
        setGenerated(added);
      }
      else setCover(ref);
    }
    setStatus('Upload complete. Save the product to keep these changes.');
  } catch(e) {
    setStatus('');
    setError(e instanceof Error?e.message:'Upload failed');
  } finally {setBusy(false);}
}
return <form onSubmit={submit} className="card grid gap-5 p-5 md:grid-cols-2">
  <input type="hidden" name="id" value={product?.id||''}/>
  <div className="col-span-full grid gap-3 sm:grid-cols-2 lg:grid-cols-5 [&>label]:min-w-0">
    <label>Type<select className="admin-input" name="kind" value={kind} onChange={e=>setKind(e.target.value)}>{['EBOOK','WORKSHEET','WORKBOOK','BUNDLE'].map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Subject
      <select required className="admin-input" name="subject" value={subject} onChange={e=>setSubject(e.target.value)}>
        {productSubjects.map(value=><option key={value} value={value}>{value}</option>)}
        {product?.subject && !productSubjects.includes(product.subject) &&
          <option value={product.subject}>{product.subject} (current)</option>}
      </select>
    </label>
    <label className="min-w-0">Language
      <input required className="admin-input" name="language" list="product-languages" maxLength={50}
        value={language} onChange={e=>setManualLanguage(e.target.value)}/>
      <datalist id="product-languages">
        {productLanguages.map(lang=><option key={lang} value={lang}/>)}
      </datalist>
      {source && <small role="status" className="block mt-1 text-xs font-normal text-slate-600">
        {manualLanguage!==undefined ? 'Manual selection kept.' : detectedLanguage ? 'Detected from upload. Please review.' : 'Language unclear. Please check this field.'}
        {manualLanguage!==undefined && detectedLanguage && manualLanguage!==detectedLanguage &&
          <button type="button" className="ml-1 underline" onClick={()=>setManualLanguage(undefined)}>Use {detectedLanguage}</button>}
      </small>}
    </label>
    <label>Age Range
      <select required className="admin-input" name="ageRange" value={ageRange} disabled={busy||saving} onChange={e=>{setAgeRange(e.target.value);setAgeNote('');}}>
        {ageRanges.map(range=>{
          const [min,max]=range.split('-');
          return <option key={range} value={range}>{min===max?min:min+'–'+max} years</option>;
        })}
      </select>
      <span role="status" className="block text-sm text-slate-600">{ageNote}</span>
    </label>
    <label>Number of Pages
      <input className="admin-input" name="pages" required type="number" min="1" max="2000"
        placeholder="Auto from PDF" value={pages} readOnly={busy||saving}
        onChange={event=>{setPages(event.target.value);setPageNote('');}}/>
      <span className="block text-sm text-slate-600" role="status">{pageNote}</span>
    </label>
  </div>
  {auto && <div className="col-span-full rounded-xl bg-emerald-50 p-4 text-sm text-teal-950">
    <p role="status">PDF suggestions are ready. Review both activity fields before saving.</p>
    <button type="button" className="mt-2 font-bold underline" onClick={()=>{
      if ((name || slug || description) && !window.confirm('Replace the name, URL slug and description with new PDF suggestions? Changing a published URL may break existing links.')) return;
      setName(undefined); setSlug(undefined); setDescription(undefined);
    }}>Regenerate name, URL slug and activity description</button>
  </div>}
  <label>Name<input required className="admin-input" name="name" value={name ?? auto?.name ?? ''} onChange={e=>setName(e.target.value==='' && !source?undefined:e.target.value)}/></label><label>URL slug<input className="admin-input" name="slug" value={slug ?? auto?.slug ?? ''} onChange={e=>setSlug(e.target.value==='' && !source?undefined:e.target.value)}/></label>
  <label className="col-span-full">What Activity Your Kid Do<textarea className="admin-input min-h-24" required minLength={10} name="description" value={description ?? auto?.description ?? ''} onChange={e=>setDescription(e.target.value==='' && !source?undefined:e.target.value)}/></label>
  <div className="col-span-full">
    <label>Why This Activity Critical to Your Kid&apos;s Learning
      <textarea className="admin-input min-h-24" name="benefit" maxLength={5000}
        value={benefit ?? auto?.benefit ?? product?.learningInfo?.benefit ?? ''}
        onChange={e=>setBenefit(e.target.value)} readOnly={busy||saving}/>
    </label>
    <p className="mt-1 text-sm text-slate-600">Uploading a PDF suggests new text for this field. Review it before saving.</p>
    {auto && <button type="button" className="mt-2 font-bold underline" onClick={()=>setBenefit(undefined)}>Use PDF suggestion</button>}
    {auto && product?.learningInfo?.benefit && <button type="button" className="ml-4 font-bold underline" onClick={()=>setBenefit(product.learningInfo?.benefit)}>Restore saved text</button>}
  </div>
  <fieldset className="col-span-full rounded-2xl border border-teal-200 p-4">
    <legend className="px-2 font-bold text-navy">Skills Your Child Will Practise</legend>
    <input type="hidden" name="skillsPresent" value="1"/>
    <p className="mb-3 text-sm text-slate-600">Tick the skills this book covers. Only selected skills appear on the product page.</p>
    <div className="grid gap-3 md:grid-cols-2">
      {skills.map(skill=><label key={skill.id} className="flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3">
        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-teal-700" name="skills" value={skill.id}
          checked={checkedSkills.includes(skill.id)}
          onChange={e=>setChosen(e.target.checked?[...checkedSkills,skill.id]:checkedSkills.filter(id=>id!==skill.id))}/>
        <span><strong>{skill.icon} {skill.name}</strong><span className="block text-sm font-normal text-slate-600">{skill.text}</span></span>
      </label>)}
    </div>
    <button type="button" className="mt-3 font-bold text-teal-800 underline" onClick={()=>setChosen(suggested)}>Use suggested skills</button>
  </fieldset>
  <div className="min-w-0 rounded-2xl border border-sky-200 bg-sky-50 p-4">
    <label className="font-bold">Upload Cover Image
      <input className="admin-input mt-2 font-normal" accept="image/png,image/jpeg,image/webp" type="file"
        disabled={busy||saving} onChange={e=>upload(e.currentTarget,'cover')}/>
    </label>
    {cover && <img className="mt-3 h-32 rounded-lg object-contain" src={cover} alt="Current cover"/>}
  </div>
  <section className="min-w-0 rounded-2xl border border-sky-200 bg-sky-50 p-4">
    <label className="font-bold">Upload More Images
      <input multiple className="admin-input mt-2 font-normal" type="file" accept="image/png,image/jpeg,image/webp"
        disabled={busy||saving} onChange={e=>upload(e.currentTarget,'gallery')}/>
    </label>
    <p className="mt-2 text-sm">PDF uploads automatically generate up to three public previews without added watermarks for “Inside the book”. You can also add your own images. PNG, JPEG or WebP, up to 8 MB each.</p>
    {previewNote && <p role="status" className="mt-2 font-bold text-navy">{previewNote}</p>}
    <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-3">
      {images.map((url,i)=><div className="rounded-xl bg-white p-2 text-center" key={url}>
        {generated.includes(url) && <><input type="hidden" name="generatedImage" value={url}/><span className="text-xs font-bold text-teal-800">Auto preview</span></>}
        <input name="galleryImage" type="hidden" value={url}/>
        <img src={url} className="h-32 w-full object-contain" alt={'Preview '+(i+1)}/>
        <button type="button" className="mt-2 text-sm font-bold text-red-800" disabled={busy||saving}
          aria-label={'Remove preview '+(i+1)} onClick={()=>setImages(prev=>prev.filter(item=>item!==url))}>Remove</button>
      </div>)}
    </div>
  </section>
  <label className="col-span-full">Upload downloadable PDF<input className="admin-input" type="file" disabled={busy || saving} accept="application/pdf" onChange={e=>upload(e.currentTarget,'pdf')}/></label><input type="hidden" name="originalPdfPath" value={product?.pdfPath||''}/><input type="hidden" name="pdfPath" value={pdf}/><input type="hidden" name="coverUrl" value={cover}/><p className="col-span-full text-sm text-slate-500">{product?.pdfPath && pdf!==product.pdfPath ? 'Saving will replace the current PDF and delete the old file unless another product uses it.' : pdf?'PDF uploaded: '+pdf:'No PDF uploaded yet'} {cover?'· Cover uploaded':''}</p>{status&&<p role="status" className="col-span-full text-sm text-orange">{status}</p>}<label><input type="checkbox" name="featured" defaultChecked={product?.featured}/> Featured</label><p className="text-sm text-slate-600">{product?.published?'This book is live. Saved edits will be visible immediately.':'Save as a draft, then publish from Product List.'}</p>{error && <p role="alert" className="col-span-full rounded-xl bg-red-50 p-4 font-bold text-red-800">{error}</p>}<button disabled={busy || saving} className="btn col-span-full">{saving?'Saving…':busy?'Uploading…':product?.published?'Save changes':'Save draft'}</button></form>}
