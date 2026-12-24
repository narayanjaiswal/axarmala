import {path,line,dot,group,view} from './vector.js'
import {themes,place,headingArt,footerArt,pencil,sparkle} from './art.js'
import {labels} from './labels.js'
import {glyph,shapes} from './glyphs.js'

export const presets=[
  {age:'3–4 yrs', rows:3, slots:5, copies:3, height:100},
  {age:'4–5 yrs', rows:4, slots:6, copies:4, height:84},
  {age:'5–6 yrs', rows:5, slots:7, copies:3, height:70}
]
export const paperSizes={
  a4:{label:'A4',width:'210mm',height:'297mm',points:[210*72/25.4,297*72/25.4]},
  letter:{label:'US Letter',width:'8.5in',height:'11in',points:[612,792]}
}
export const initial=()=>({age:1,kind:'Letters',theme:'ocean',casing:'Uppercase',paper:'a4',values:{Letters:null,Numbers:null,Shapes:null}})
export const defaults=(kind,age)=>({Letters:'ABCDE',Numbers:'12345',Shapes:shapes})[kind].slice(0,presets[age].rows)
export const selection=s=>s.values[s.kind]??defaults(s.kind,s.age)

const navy='#183956', body='#405470', tint='#12aeaa'
function text(str,x,y,size,color=navy,anchor='middle'){
  const [width,d]=labels[str], s=size/1000
  return group(path(d,color),anchor==='middle'?x-width*s/2:x,y,s)
}
function header(s){
  const title='Trace the '+s.kind,theme=themes[s.theme]
  const width=Math.min(364,labels[title][0]*.046)
  return [
    text('Name:',51,66,19,body,'left'),line('M118 68 L373 68','#a9bbcd',1.6),
    text('Date:',501,66,19,body,'left'),line('M558 68 L749 68','#a9bbcd',1.6),
    headingArt(s.theme),
    text(title,400,157,width*1000/labels[title][0]),
    path('M318 172 Q385 162 483 171 Q490 173 481 176 Q406 171 320 177 Q312 175 318 172',theme.color),
    text(s.kind==='Shapes'?'Start at the dots and trace the shapes.':'Start at the dot and follow the dashes.',400,205,18.5,body)
  ]
}
function rules(left,top,height,shaped=false){
  const y=(val)=>top+height*val
  return [
    line('M'+left+' '+top+' L749 '+top,'#b9d3e5',1.4),
    !shaped&&line('M'+left+' '+y(.5)+' L749 '+y(.5),'#bfd2df',1.35,'7 7'),
    line('M'+left+' '+y(1)+' L749 '+y(1),'#87b5d4',1.65)
  ]
}
function mark(key,x,y,h,model){
  const d=glyph[key], [,startX,startY]=d.match(/^M([0-9.]+) ([0-9.]+)/)
  const color=model?navy:'#92a2b5'
  const thin=key.match(/^[a-z]$/)
  const width=model?(thin?10.5:11.8):4.3
  return group([
    line(d,color,width,model?null:thin?'5.2 8.1':'6.6 9.1'),
    (key==='i'||key==='j')&&dot(key==='i'?50:56,24,model?6.3:4.5,color),
    dot(+startX,+startY,model?6.9:5.8,'#12b299',model?'#fff':null,1.2)
  ],x-h/2,y,h/100)
}
function practiceRow(s,key,i,top,band){
  const {slots,height,copies}=presets[s.age]
  const shaped=s.kind==='Shapes'
  const cells=shaped?slots-1:slots
  const size=Math.min(height,band*(s.casing!=='Uppercase'&&s.kind==='Letters'?.57:.66))
  const y=top+(band-size)/2-(s.casing!=='Uppercase'&&s.kind==='Letters'?size*.12:0)
  const friend=themes[s.theme].friends[i]
  const traceCount=shaped?Math.min(copies,cells-2):copies
  return [
    place(friend,88,y+size*.47,[88,82,73][s.age],[-5,-4,6,-5,3][i],s.theme==='ocean'&&i===0),
    rules(147,y,size,shaped),
    ...Array.from({length:traceCount+1},(_,idx)=>mark(key,147+602*(idx+.5)/cells,y,size,idx===0))
  ]
}
function ending(s,h){
  const blank=h-223
  return [
    place(pencil,66,blank-38,39,30),text('Your turn!',92,blank-29,26,navy,'left'),
    rules(51,blank,Math.min(presets[s.age].height,96),s.kind==='Shapes'),
    footerArt(s.theme,h-104),
    text('I did it!',349,h-75,25),
    ...[424,466,508].map(x=>group(path(glyph.Star,null,'#eca72c',5),x-15,h-100,.30)),
    sparkle(280,h-80,.78),sparkle(539,h-99,.51)
  ]
}
export function worksheets(s){
  let items=Array.from(selection(s))
  if(s.kind==='Letters'){
    if(s.casing==='Lowercase')items=items.map(a=>a.toLowerCase())
    if(s.casing==='Both')items=items.flatMap(a=>[a,a.toLowerCase()])
  }
  const rows=presets[s.age].rows
  const {points}=paperSizes[s.paper], w=800, h=w*points[1]/points[0]
  const pages=[]
  if(!items.length)return pages
  const top=235, band=(h-527)/rows
  for(let start=0;start<items.length;start+=rows){
    const part=items.slice(start,start+rows)
    const keys=Array.from({length:rows},(_,i)=>part[i%part.length])
    const tree=[header(s),...keys.map((key,i)=>practiceRow(s,key,i,top+band*i,band)),ending(s,h)]
    pages.push({w,h,tree,points,keys})
  }
  return pages
}
export const previewSVG=page=>view(page.tree,page.w,page.h,'Trace '+page.keys.join(', ')+'. Then try on your own.')


// Allow a small tolerance for browsers rounding a sheet to whole device pixels.
export function printLayout(pages,size){
  const paper=paperSizes[size]
  const height=Number((paper.points[1]*25.4/72-.4).toFixed(2))
  return {
    rule:'@page {size: '+paper.width+' '+paper.height+'; margin: 0}',
    content:pages.map(p=>'<div class="print-page" style="width:'+paper.width+';height:'+height+'mm">'+previewSVG(p)+'</div>').join('')
  }
}
