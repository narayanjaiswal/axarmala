import {db} from '@/lib/db';
import {requireAdmin} from '@/lib/auth';
import {ensureDigital} from '@/lib/digital';
import {redirect} from 'next/navigation';

async function save(data:FormData){
  'use server';
  await requireAdmin();
  await ensureDigital();
  const countries=await db.country.findMany();
  const changes=[];
  for(const c of countries){
    const value=data.get('price-'+c.code+'-'+c.currency);
    if(value===null)continue;
    const raw=String(value).trim();
    if(!raw){changes.push(db.digitalRate.deleteMany({where:{code:c.code}}));continue}
    if(!/^\d{1,6}(\.\d{1,2})?$/.test(raw)||Number(raw)<=0)
      redirect('/admin?tab=digital&notice=invalid');
    const rate={currency:c.currency,amount:Math.round(Number(raw)*100)};
    changes.push(db.digitalRate.upsert({where:{code:c.code},create:{code:c.code,...rate},update:rate}));
  }
  await db.$transaction(changes);
  redirect('/admin?tab=digital&notice=saved');
}
export async function DigitalPrices({notice}:{notice?:string}){
  await ensureDigital();
  const countries=await db.country.findMany({include:{digitalRate:true},orderBy:{name:'asc'}});
  const rank=(code:string)=>['in','au','sg'].indexOf(code)<0?3:['in','au','sg'].indexOf(code);
  return <form action={save} className="card space-y-5 p-6">
    <p>Set one online reading price per book or bundle. The combined format adds this amount to the E-Book price in the same currency. Leave blank to disable online purchases for that country. Existing access stays active.</p>
    {notice&&<p role="status" className="font-bold">{notice==='saved'?'Digital Book prices saved.':'Use a positive price with up to two decimal places.'}</p>}
    <div className="grid gap-4 md:grid-cols-3">{countries.sort((a,b)=>rank(a.code)-rank(b.code)).map(c=>
      <label key={c.code} className="font-bold">{c.name} · {c.currency.toUpperCase()} {c.enabled?'':'(inactive)'}
        <input className="admin-input mt-2 w-full" type="number" inputMode="decimal" min="0.01" max="999999.99" step="0.01" placeholder="Off"
          name={'price-'+c.code+'-'+c.currency} defaultValue={c.digitalRate?.currency===c.currency?(c.digitalRate.amount/100).toFixed(2):''}/>
      </label>)}</div>
    <button className="btn">Save Digital Book prices</button>
  </form>
}
