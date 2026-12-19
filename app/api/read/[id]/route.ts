import {readable} from '@/lib/reader-access';
import {uploadStore} from '@/lib/uploads';
import {storage} from '@/lib/storage';
import {PDFDocument} from 'pdf-lib';

export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const page=Number(new URL(req.url).searchParams.get('page'));
  const missing=()=>new Response(null,{status:404});
  if(!Number.isSafeInteger(page)||page<1)return missing();
  const book=await readable(id);
  if(!book)return missing();
  try{
    const bytes=book.path.startsWith('blob:')
      ?await uploadStore().get(book.path.slice(5),{type:'arrayBuffer'})
      :await (await storage().download(book.path)).data?.arrayBuffer();
    if(!bytes)return missing();
    const source=await PDFDocument.load(bytes,{updateMetadata:false});
    if(page>source.getPageCount())return missing();
    const single=await PDFDocument.create();
    const [sheet]=await single.copyPages(source,[page-1]);
    single.addPage(sheet);
    return new Response(new Uint8Array(await single.save()).buffer,{headers:{
      'Content-Type':'application/pdf','Cache-Control':'private, no-store',
      'X-Page-Count':String(source.getPageCount()),'X-Content-Type-Options':'nosniff'
    }});
  }catch{return new Response(null,{status:503})}
}
