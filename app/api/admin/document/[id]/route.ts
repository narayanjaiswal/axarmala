import {getUser} from '@/lib/auth';
import {db} from '@/lib/db';
import {uploadStore} from '@/lib/uploads';
import {storage} from '@/lib/storage';
import {renderPreview} from '@/lib/admin-preview';

export const runtime='nodejs';
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
    'Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex, noarchive'};
  const fail=(status:number)=>new Response(null,{status,headers});
  if(!(await getUser())?.isAdmin) return fail(403);
  const number=Number(new URL(request.url).searchParams.get('page'));
  if(!Number.isSafeInteger(number)||number<1) return fail(400);
  const {id}=await params;
  const book=await db.product.findFirst({where:{id,kind:'EBOOK'},select:{pdfPath:true}});
  const path=book?.pdfPath;
  if(!path) return fail(404);
  try {
    const bytes=path.startsWith('blob:')
      ? await uploadStore().get(path.slice(5),{type:'arrayBuffer'})
      : await (await storage().download(path)).data?.arrayBuffer();
    if(!bytes) return fail(404);
    const page=await renderPreview(bytes,number);
    if(!page) return fail(404);
    return new Response(page.bytes.buffer,{headers:{...headers,'Content-Type':'image/jpeg','X-Page-Count':String(page.count)}});
  } catch {return fail(503);}
}
