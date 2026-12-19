import {baseId,formatOf,validKey,covers} from '@/lib/formats';
import {access} from '@/lib/digital';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { resolveStoreCountry } from '@/lib/store-country';

export async function cartIds(country: string) {
  const raw = (await cookies()).get('books-' + country)?.value || '';
  const ids = [...new Set(raw.split(',').filter(id => validKey.test(id)))].slice(0,20);
  if (!ids.length) return ids;
  const user = await getUser();
  if (!user) return ids;
  const owned = await db.orderItem.findMany({
    where: { productId: { in: ids.map(baseId) }, order: { userId: user.id, status: 'PAID' } },
    select: { id:true, productId: true }
  });
  const format=await access(owned);
  return ids.filter(id=>!covers(owned.filter(i=>i.productId===baseId(id)).map(i=>format(i.id)),formatOf(id)));
}

export async function updateCart(id: string, add: boolean) {
  'use server';
  const country = await resolveStoreCountry();
  const ids = await cartIds(country);
  if (add && ids.length >= 20 && !ids.some(x=>baseId(x)===baseId(id))) redirect('/' + country + '/cart?full=1');
  if (validKey.test(id)) {
    const next = ids.filter(item => baseId(item)!==baseId(id));
    if (add) next.push(id);
    (await cookies()).set('books-' + country, next.join(','), {
      path: '/', httpOnly: true, sameSite: 'lax', maxAge: 2592000
    });
  }
  redirect('/' + country + '/cart');
}
