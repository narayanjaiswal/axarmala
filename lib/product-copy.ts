import {learningBenefit} from './learning-benefit';
export type Source = {filename:string;title?:string;topic?:string;samples:string[]};
type Fields = {kind:string;subject:string;ageRange:string;pages:string};

function clean(raw='') {
  const title=raw.replace(/\.(pdf|docx?|pptx?)$/i,'').replace(/[_-]+/g,' ')
    .replace(/\s+/g,' ').replace(/(?:\s*(?:\(\d+\)|\bfinal\b|\bupdated\b|\bv\d+))+\s*$/i,'').trim();
  if(title.length<3 || /^(?:untitled|anonymous|document|scan|book|file|pdf|worksheet|copy|microsoft word)(?:\s*\d*)?$/i.test(title)
    || !/[a-z]{2}/i.test(title) || /^[a-f0-9 ]{18,}$/i.test(title)) return '';
  return title;
}

export function productCopy(source:Source, fields:Fields, customName?:string) {
  const [min,max]=fields.ageRange.split('-');
  const ages=min===max?'age '+min:'ages '+min+'–'+max;
  const format:Record<string,string>={EBOOK:'e-book',WORKSHEET:'worksheet',WORKBOOK:'workbook',BUNDLE:'book bundle'};
  const kind=format[fields.kind] || 'book';
  const subject=fields.subject.trim();
  const topic=subject && !/^general learning$/i.test(subject) ? subject : '';
  const cover=(source.samples[0]||'').replace(/axarmala\.com/ig,'').replace(/\s+/g,' ').trim();
  const title=clean(source.title) || clean(source.filename) || (cover.length<=75 && clean(cover)) ||
    topic || clean(source.topic) || 'Early Learning';
  const readable=title===title.toLowerCase() || title===title.toUpperCase()
    ? title.toLowerCase().replace(/\b[a-z]+/g,(word,index)=>index && /^(and|of|the|to|for|in)$/.test(word)?word:/^(abc|abcd|pdf|stem)$/.test(word)?word.toUpperCase():word[0].toUpperCase()+word.slice(1))
    : title;
  const name=(customName?.trim() || (readable===topic || readable==='Early Learning'
    ? readable+' '+kind.charAt(0).toUpperCase()+kind.slice(1)+' for Kids' : readable)).slice(0,150);
  const slug=name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ')
    .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,80).replace(/^-+|-+$/g,'') || 'printable-'+kind.replace(/ /g,'-')+'-ages-'+fields.ageRange;
  const text=[name,topic,...source.samples].join(' ').toLowerCase();
  const pages=Number(fields.pages);
  const length=Number.isInteger(pages)&&pages>0 ? pages+'-page ' : '';
  const intro=name+' is '+(/^(8|11|18|80|81|82|83|84|85|86|87|88|89)(-|$)/.test(length)?'an ':'a ')+length+'printable '+kind+' for children '+ages+'.';
  let activity='Read a page together, then invite your child to explain it in their own words.';
  if(/where i live/.test(text) && /what i eat/.test(text))
    activity='Discover where animals live and what they eat. Take turns giving clues and guessing the animal.'+
      (/say it together/.test(text)?' Use the pronunciation guides to practise each name aloud.':'');
  else if(/\b(clock|clocks|telling time|time telling)\b/.test(text))
    activity='Practise telling time together. Pick a familiar part of the day, such as breakfast, and ask your child to show that time on a clock.';
  else if(/\btrac(e|ing)\b/.test(text))
    activity='Try a simple tracing routine. Follow a shape with a finger, trace it with a pencil, then try drawing it independently.';
  else if(/\b(step by step|daily routines|how to)\b/.test(text))
    activity='Choose one task to try together. Pause after each step and ask your child what comes next.';
  else if(topic) activity='Explore '+topic+' together. Ask your child to pick a favourite page and share one thing they noticed.';
  return {name,slug,benefit:learningBenefit(source.title,source.filename,source.topic,...source.samples,fields.subject,name),description:[intro,activity,'Download the PDF and print the pages you want to use at home or in the classroom.'].join('\n\n')};
}
