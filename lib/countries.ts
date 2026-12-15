export const DEFAULT_COUNTRIES = [
{code:'au',name:'Australia',currency:'aud'}, {code:'in',name:'India',currency:'inr'},
{code:'us',name:'United States',currency:'usd'}, {code:'gb',name:'United Kingdom',currency:'gbp'},
{code:'ca',name:'Canada',currency:'cad'}, {code:'nz',name:'New Zealand',currency:'nzd'},
{code:'sg',name:'Singapore',currency:'sgd'}] as const;
export function money(amount:number,currency:string,country='au'){return new Intl.NumberFormat(country==='in'?'en-IN':country==='au'?'en-AU':'en-US',{style:'currency',currency:currency.toUpperCase()}).format(amount/100)}
export function countryGuess(header: string | null){const guess=header?.toLowerCase();return DEFAULT_COUNTRIES.some(c=>c.code===guess)?guess!:'au'}
