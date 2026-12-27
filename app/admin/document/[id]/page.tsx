import {notFound,redirect} from 'next/navigation';
import {getUser} from '@/lib/auth';
import {db} from '@/lib/db';
import Viewer from './viewer';

export const metadata={title:'Document preview',robots:{index:false,follow:false}};
export default async function DocumentPage({params}:{params:Promise<{id:string}>}){
  if(!(await getUser())?.isAdmin) redirect('/login');
  const {id}=await params;
  const book=await db.product.findFirst({where:{id,kind:'EBOOK',pdfPath:{not:null}},select:{name:true,ageMin:true,ageMax:true}});
  if(!book) notFound();
  return <Viewer id={id} title={book.name} ageMin={book.ageMin} ageMax={book.ageMax}/>;
}
