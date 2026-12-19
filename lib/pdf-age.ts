import {ageRanges} from './age-ranges';
// Only use explicit age labels. Page numbers and activity counts are not ages.
export function readAge(...values:(string|undefined)[]) {
  for(const value of values){
    const text=(value||'').normalize('NFKC').replace(/_/g,' ').replace(/[‐‑‒–—−]/g,'-');
    const match=text.match(/\bage(?:s|d)?\b[\s:’'.,-]*(?:range|group)?[\s:’'.,-]*(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\b/i)
      || text.match(/\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\s*-?\s*(?:years?|yrs?)\b/i)
      || text.match(/\bage\b[\s:’'.,-]*(\d{1,2})\b(?!\s*(?:[-+]|to\b|months?))/i);
    if(match){
      const low=Number(match[1]),high=Number(match[2]||match[1]);
      if(ageRanges.includes(low+'-'+high)) return low+'-'+high;
    }
  }
  return null;
}
