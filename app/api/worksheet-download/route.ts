import science from '@/lib/science-data.json';
import moral from '@/lib/moral-data.json';
import crafts from '@/lib/craft-data.json';
import reasoning from '@/lib/reasoning-data.json';
import englishFour from '@/lib/english-set-four-data.json';
import englishThree from '@/lib/english-set-three-data.json';
import englishTwo from '@/lib/english-set-two-data.json';
import englishOne from '@/lib/english-set-one-data.json';
import hindiSeven from '@/lib/hindi-set-seven-data.json';
import frenchFive from '@/lib/french-set-five-data.json';
import frenchFour from '@/lib/french-set-four-data.json';
import hindiSix from '@/lib/hindi-set-six-data.json';
import hindiFive from '@/lib/hindi-set-five-data.json';
import hindiFour from '@/lib/hindi-set-four-data.json';
import frenchThree from '@/lib/french-set-three-data.json';
import frenchTwo from '@/lib/french-set-two-data.json';
import vocabulary from '@/lib/hindi-vocabulary-data.json';
import grammar from '@/lib/hindi-grammar-data.json';
import hindi from '@/lib/hindi-activity-data.json';
import french from '@/lib/french-worksheet-data.json';
import {randomUUID} from 'node:crypto';
import {reader,recordDownload} from '@/lib/worksheet-access';
import {resolveStoreCountry} from '@/lib/store-country';
import {freeWorksheets} from '@/lib/free-worksheets';
import originals from '@/lib/worksheet-data.json';

export async function POST(req:Request){
  if(req.headers.get('x-worksheet')!=='download' || (req.headers.get('sec-fetch-site')??'same-origin')!=='same-origin')
    return new Response(null,{status:403});
  const user=await reader();
  if(!user) return new Response(null,{status:401});
  const {slug,format}=await req.json();
  const countryCode=await resolveStoreCountry();
  const sheet=freeWorksheets(countryCode).find(s=>s.slug===slug);
  if(!sheet || (format!=='pdf' && format!=='png')) return new Response(null,{status:404});
  const filename=sheet.slug+'.'+format;
  const encoded=(science as Record<string,string>)[filename] ?? (moral as Record<string,string>)[filename] ?? (crafts as Record<string,string>)[filename] ?? (reasoning as Record<string,string>)[filename] ?? (englishFour as Record<string,string>)[filename] ?? (englishThree as Record<string,string>)[filename] ?? (englishTwo as Record<string,string>)[filename] ?? (englishOne as Record<string,string>)[filename] ?? (hindiSeven as Record<string,string>)[filename] ?? (frenchFive as Record<string,string>)[filename] ?? (frenchFour as Record<string,string>)[filename] ?? (hindiSix as Record<string,string>)[filename] ?? (hindiFive as Record<string,string>)[filename] ?? (hindiFour as Record<string,string>)[filename] ?? (frenchThree as Record<string,string>)[filename] ?? (frenchTwo as Record<string,string>)[filename] ?? (vocabulary as Record<string,string>)[filename] ?? (grammar as Record<string,string>)[filename] ?? (hindi as Record<string,string>)[filename] ?? ((sheet.language==='French' ? french : originals) as Record<string,string>)[filename];
  if(!encoded) return new Response(null,{status:404});
  await recordDownload({id:randomUUID(),email:user.email,countryCode,name:sheet.name,format:format.toUpperCase(),time:Date.now()});
  return new Response(new Uint8Array(Buffer.from(encoded,'base64')),{headers:{
    'Cache-Control':'private, no-store','Content-Disposition':'attachment; filename="'+filename+'"',
    'Content-Type':format==='pdf'?'application/pdf':'image/png','X-Content-Type-Options':'nosniff'
  }});
}
