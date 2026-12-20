const languages = {
  English:['english'], French:['french','français','française'], Hindi:['hindi','हिंदी','हिन्दी'],
  Bengali:['bengali','bangla','বাংলা'], Gujarati:['gujarati','ગુજરાતી'],
  Kannada:['kannada','ಕನ್ನಡ'], Malayalam:['malayalam','മലയാളം'], Marathi:['marathi','मराठी'],
  Punjabi:['punjabi','ਪੰਜਾਬੀ'], Tamil:['tamil','தமிழ்'], Telugu:['telugu','తెలుగు']
};
export const productLanguages=[...Object.keys(languages),'Multilingual'];

const scripts:Record<string,RegExp>={
  Bengali:/[\u0980-\u09ff]/g, Gujarati:/[\u0a80-\u0aff]/g, Punjabi:/[\u0a00-\u0a7f]/g,
  Tamil:/[\u0b80-\u0bff]/g, Telugu:/[\u0c00-\u0c7f]/g, Kannada:/[\u0c80-\u0cff]/g,
  Malayalam:/[\u0d00-\u0d7f]/g
};
const words=(s:string)=>new Set(s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu) || []);
const hits=(tokens:Set<string>,list:string)=>list.split(' ').filter(w=>tokens.has(w)).length;

// Prefer the learning language on worksheets with English instructions.
export function detectPdfLanguage(source:{filename:string; title?:string; topic?:string; samples?:string[]; lang?:string}) {
  const {filename,title='',topic='',samples=[],lang=''}=source;
  const heading=words([title,filename,topic,samples[0]?.slice(0,120)].join(' '));
  const named=Object.entries(languages).filter(([,names])=>names.some(n=>heading.has(n)));
  if(heading.has('multilingual') || named.length>1) return 'Multilingual';
  if(named.length===1) return named[0][0];

  const text=samples.join(' ').normalize('NFC');
  const tokens=words(text);
  const tag=lang.toLowerCase().split(/[-_]/)[0];
  const found=Object.keys(scripts).filter(k=>(text.match(scripts[k])||[]).length>=5);
  if((text.match(/[\u0900-\u097f]/g)||[]).length>=5){
    const marathi=tag==='mr'||hits(tokens,'आहे आहेत आणि माझे तुमचे लिहा करा वाचा मुलांना')>=2;
    found.push(marathi?'Marathi':'Hindi');
  }
  if(found.length) return found.length>1?'Multilingual':found[0];
  const french=hits(tokens,'le la les un une du des et avec pour dans sur est je tu nous vous il elle qui sont mon ma mes au aux bonjour merci écris lis colorie entoure relie');
  const english=hits(tokens,'the a an and for of to with in on is are this your you my each read write draw trace circle match find count colour color choose book learning activity');
  if(french>=3 && french>=english || french>=2 && /[éèêçàùœ]/i.test(text)) return 'French';
  if(tag==='fr') return 'French';
  if(english>=3) return 'English';
  const tags:Record<string,string>={en:'English',hi:'Hindi',mr:'Marathi',bn:'Bengali',gu:'Gujarati',kn:'Kannada',ml:'Malayalam',pa:'Punjabi',ta:'Tamil',te:'Telugu'};
  return Object.prototype.hasOwnProperty.call(tags,tag)?tags[tag]:undefined;
}
