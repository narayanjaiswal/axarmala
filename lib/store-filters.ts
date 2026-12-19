import {cache} from 'react';
import {catalogueFields} from './product-language';
import {freeWorksheets} from './free-worksheets';

const normalise=(s:string)=>s.trim().replace(/\s+/g,' ').toLowerCase();
function options(values:string[]){
  const unique=new Map<string,string>();
  for(const value of values){
    const key=normalise(value);
    if(key && !unique.has(key)) unique.set(key,value.trim());
  }
  return [...unique.values()].sort((a,b)=>a.localeCompare(b));
}
export const storeFilters=cache(async(country:string)=>{
  const fields=[...await catalogueFields(),...freeWorksheets(country)];
  const byId=new Map(fields.map(p=>[p.id,p]));
  return {
    subjects:options(fields.map(p=>p.subject)),
    languages:options(fields.map(p=>p.language)),
    matches(id:string,subject:string,language:string){
      const p=byId.get(id);
      return (!subject || normalise(p?.subject||'')===normalise(subject)) &&
        (!language || normalise(p?.language||'')===normalise(language));
    }
  };
});
