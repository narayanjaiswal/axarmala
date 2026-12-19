export const labels = { E:'E-Book', D:'Digital Book', B:'E-Book + Digital Book' };
export type Format = keyof typeof labels;
export const validKey = /^[\w-]{1,80}(?:~[DB])?$/;
export const baseId = (key:string)=>key.split('~')[0];
export const formatOf = (key:string):Format=>key.endsWith('~D')?'D':key.endsWith('~B')?'B':'E';
export function covers(owned:Format[], wanted:Format){
  return owned.includes('B') || owned.includes(wanted) || (owned.includes('E') && owned.includes('D'));
}
type Rate={amount:number;country:{currency:string}};
export function quote(base:Rate|undefined, digital:Rate|undefined, format:Format){
  if(format==='E')return base;
  if(format==='D')return digital;
  if(!base || !digital || base.amount<=0 || base.country.currency.toUpperCase()!==digital.country.currency.toUpperCase())return;
  return {amount:base.amount+digital.amount,country:base.country};
}
