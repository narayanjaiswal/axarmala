export const skills = [
  {id:'focus',icon:'🧠',name:'Memory & Focus',text:'Practise remembering, recognising and concentrating.'},
  {id:'reason',icon:'🧩',name:'Thinking & Reasoning',text:'Explore patterns, connections and logical challenges.'},
  {id:'solve',icon:'💡',name:'Problem-Solving',text:'Encourage children to discover solutions independently.'},
  {id:'create',icon:'🎨',name:'Creativity & Imagination',text:'Inspire original ideas and creative expression.'},
  {id:'language',icon:'🗣️',name:'Language & Communication',text:'Build vocabulary, comprehension and self-expression.'},
  {id:'motor',icon:'✍️',name:'Motor Skills & Coordination',text:'Practise pencil control, precision and coordination.'},
  {id:'social',icon:'❤️',name:'Social & Emotional Skills',text:'Explore empathy, kindness and responsible choices.'},
  {id:'confidence',icon:'🌱',name:'Confidence & Independence',text:'Encourage children to try, practise and celebrate progress.'}
];

export function bookSkills(saved:string|null|undefined,...parts:(string|undefined)[]){
  if(saved!=null) return saved.split(',').filter(Boolean);
  const text=parts.join(' ').replace(/[_-]/g,' ').toLowerCase();
  const ids=['focus'];
  if(/math|number|count|pattern|shape|logic|reasoning|puzzle|maze|science|experiment|clock|time telling|telling time|addition|division|subtraction|multipli|fraction|place value/.test(text)) ids.push('reason','solve');
  if(/drawing|colouring|coloring|craft|origami|creative|photography|imagin|story writing/.test(text)) ids.push('create');
  if(/alphabet|phonics|tracing letters|words?|story|stories|read|writing|language|grammar|vocabulary|french|hindi|english|[\u0900-\u097f]/.test(text)) ids.push('language');
  if(/trac(e|ing)|handwriting|sulekh|craft|scissor|cutting|origami|drawing|colou?ring|सुलेख/.test(text)) ids.push('motor');
  if(/manners|kindness|empathy|feelings|emotions?|friendship|sharing|morals|fair and kind/.test(text)) ids.push('social');
  if(ids.length===1||/daily|routine|independence|self care|step by step|school readiness/.test(text)) ids.push('confidence');
  return ids;
}
