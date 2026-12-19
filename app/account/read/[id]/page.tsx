import {notFound} from 'next/navigation';
import {readable} from '@/lib/reader-access';
import Reader from './reader';
export const metadata={title:'Digital reader',robots:{index:false}};
export default async function Read({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const book=await readable(id);
  if(!book)notFound();
  return <Reader id={id} title={book.name}/>;
}
