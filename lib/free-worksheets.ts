const sheets = [
  {slug:'hindi-alphabet-chart',name:'Hindi Alphabet Chart',subject:'Hindi',ageMin:3,ageMax:6,
    description:'Explore हिन्दी वर्णमाला with vowels, consonants and common joined letters grouped in colourful rows. Point to a letter, say it aloud and find it again in a word.'},
  {slug:'hindi-counting-chart-1-to-100',name:'Hindi Counting Chart 1 to 100',subject:'Hindi numbers',ageMin:5,ageMax:8,
    description:'Count from एक to सौ. Each box pairs a number with its Devanagari numeral and Hindi word. Read across one row at a time, then cover the words and try again.'},
  {slug:'multiplication-tables-chart-2-to-20',name:'Multiplication Tables Chart 2 to 20',subject:'Maths',ageMin:6,ageMax:9,
    description:'Practise the 2 to 20 times tables with ten multiplication facts per table. Cover the answers as you go, then try the ten mixed questions in the last panel.'},
  {slug:'hindi-letter-am-tracing-worksheet',name:'Hindi Letter Am (अं) Tracing Worksheet',subject:'Hindi handwriting',ageMin:3,ageMax:6,
    description:'Trace अं on the dotted guides, then write it on your own. Remember the dot above the letter. Find अं in अंगूर (grapes), अंगूठा (thumb) and अंक (number).'}
];

export function freeWorksheets(country:string,query='') {
  const terms=query.toLowerCase().trim().slice(0,100).split(/\s+/);
  return sheets.filter(s=>{
    const text=[s.name,s.subject,s.description,'free worksheets printable pdf'].join(' ').toLowerCase();
    return terms.every(t=>text.includes(t));
  }).map(s=>({
    ...s,language:s.slug.startsWith('hindi-')?'Hindi':'English',id:'free-'+s.slug,kind:'WORKSHEET' as const,published:true,pages:1,
    coverUrl:'/worksheet-previews/'+s.slug+'-preview.webp',
    previewUrl:null,pdfPath:null,
    prices:[{countryCode:country,amount:0,compareAt:null,country:{currency:'USD'}}]
  }));
}
