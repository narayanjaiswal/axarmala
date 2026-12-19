import {getUser} from './auth';
import {db} from './db';
import {access} from './digital';

export async function readable(id:string){
  const user=await getUser();
  if(!user)return null;
  const item=await db.orderItem.findFirst({
    where:{id,order:{userId:user.id,status:'PAID'}},
    select:{id:true,name:true,product:{select:{pdfPath:true}}}
  });
  if(!item?.product.pdfPath || (await access([item]))(id)==='E')return null;
  return {name:item.name,path:item.product.pdfPath};
}
