import {presets,paperSizes,initial,selection,worksheets,previewSVG,printLayout} from './sheet.js'
import {themes,themeIcon} from './art.js'
import {shapes,glyph} from './glyphs.js'
import {makePDF} from './vector.js'

const $=id=>document.getElementById(id)
const icon=key=>'<svg class="icon" aria-hidden="true"><use href="#i-'+key+'"/></svg>'
const state=initial()
let pages=[], current=0, zoom=100, expanded=false, timer
const choice=(id,value,label,mark='',attrs='')=>{
  $(id).insertAdjacentHTML('beforeend','<button type="button" data-value="'+value+'" '+attrs+'>'+mark+label+'</button>')
}
presets.forEach((a,i)=>choice('age',i,a.age))
choice('kind','Letters','Letters','<span aria-hidden="true" class="sample">Aa</span>')
choice('kind','Numbers','Numbers','<span aria-hidden="true" class="sample digits">123</span>')
choice('kind','Shapes','Shapes','<span class="sample" aria-hidden="true"><svg viewBox="0 0 50 36"><rect x="25" y="13" width="22" height="21" rx="4" fill="#a484e7" transform="rotate(5 36 23)"/><path d="M22 3Q24 0 26 3L37 22Q39 25 35 25H12Q10 25 11 22Z" fill="#ffbf3e"/><circle cx="13" cy="23" r="11" fill="#39bad0"/></svg></span>')
for(const c of ['Uppercase','Lowercase','Both'])choice('casing',c,c)
Object.entries(themes).forEach(([k,t])=>choice('theme',k,t.name,themeIcon(k)+'<span class="tick">'+icon('check')+'</span>','style="--tile:'+t.tint+'"'))
Object.entries(paperSizes).forEach(([k,p])=>choice('paper',k,p.label,icon(k==='a4'?'paper':'letterpaper')))
for(const name of shapes){
  choice('shapes',name,'','<svg aria-hidden="true" viewBox="-9 -9 118 118"><path d="'+glyph[name]+'" stroke="currentColor" stroke-linejoin="round" stroke-width="9" fill="none"/></svg>','aria-label="'+name+'" title="'+name+'"')
}
const content=$('content')
const isShape=()=>state.kind==='Shapes'
const numbers=()=>state.kind==='Numbers'
const inputMax=()=>numbers()?10:26
function configure(){
  const kind=state.kind
  $('caseBlock').hidden=kind!=='Letters'
  $('shapeValues').hidden=!isShape()
  $('textValues').hidden=isShape()
  $('contentLabel').textContent=kind+' to trace'
  $('inputHint').textContent=numbers()?'Enter up to 10 digits from 0 to 9. Each digit has its own row.':'Enter up to 26 letters from A to Z. Each letter has its own row.'
  if(!isShape()){
    content.placeholder=numbers()?'e.g. 1234':'e.g. ABCD'
    content.inputMode=numbers()?'numeric':'text'
    content.value=selection(state)
    content.style.textTransform=state.casing==='Lowercase'?'lowercase':'uppercase'
  }
  for(const group of document.querySelectorAll('.choices'))for(const b of group.children){
    const selected=group.id==='shapes' ? isShape()&&selection(state).includes(b.dataset.value) : String(state[group.id])===b.dataset.value
    b.setAttribute('aria-pressed',selected)
  }
}
function feedback(message=''){
  $('feedback').hidden=!message
  $('feedback').textContent=message
}
function notify(message){
  clearTimeout(timer)
  $('notice').hidden=false
  $('notice').textContent=message
  timer=setTimeout(()=>$('notice').hidden=true,2700)
}
for(const group of document.querySelectorAll('.choices')){
  group.addEventListener('click',event=>{
    const button=event.target.closest('button')
    if(!button)return
    const v=button.dataset.value
    if(group.id==='shapes'){
      let chosen=[...selection(state)]
      if(chosen.includes(v)){
        if(chosen.length===1)return feedback('Keep at least one shape selected.')
        chosen=chosen.filter(s=>s!==v)
      }else chosen.push(v)
      state.values.Shapes=chosen
    }else{
      state[group.id]=group.id==='age'?Number(v):v
    }
    configure()
    render()
  })
}
function edit(){
  const filter=numbers()?/[^0-9]/g:/[^a-zA-Z]/g
  const raw=content.value, max=inputMax()
  const clean=raw.replace(filter,'').toUpperCase()
  const value=clean.slice(0,max)
  const position=raw.slice(0,content.selectionStart).replace(filter,'').length
  if(raw!==value){
    content.value=value
    content.setSelectionRange(position,position)
  }
  state.values[state.kind]=value
  render()
  if(clean.length>max)feedback('Up to '+max+' '+(numbers()?'digits':'letters')+' at a time.')
  else if(value&&clean.length!==raw.replace(/[ ,]/g,'').length)feedback(numbers()?'Only digits 0–9 were kept.':'Only letters A–Z were kept.')
}
content.addEventListener('input',e=>{if(!e.isComposing)edit()})
content.addEventListener('compositionend',edit)
$('shuffle').addEventListener('click',()=>{
  const previous=selection(state)
  const length=previous.length||presets[state.age].rows
  let result
  do{
    let bag=Array.from(numbers()?'0123456789':'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    result=''
    while(result.length<length)result+=bag.splice(Math.floor(Math.random()*bag.length),1)[0]
  }while(result===previous)
  state.values[state.kind]=result
  configure();render()
})
$('reset').addEventListener('click',()=>{
  Object.assign(state,initial())
  zoom=100
  configure();render()
  notify('Worksheet reset')
})
function showPage(){
  const p=pages[current]
  $('sheet').innerHTML=p?previewSVG(p):'<div class="empty">'+themeIcon(state.theme)+'<strong>Ready to trace?</strong>Enter '+(numbers()?'a number':'a letter')+' or pick Shuffle to get started.</div>'
  $('pageNav').hidden=pages.length<2
  $('pageLabel').textContent=(current+1)+' / '+pages.length
  $('prev').disabled=current===0
  $('next').disabled=current>=pages.length-1
  $('announcement').textContent=p?'Worksheet updated. '+state.kind+', '+themes[state.theme].name+' theme. Page '+(current+1)+' of '+pages.length+'. '+p.keys.join(', '):'Enter something to trace.'
  $('caption').innerHTML=p?paperSizes[state.paper].label+'<span></span>'+pages.length+(pages.length===1?' page':' pages')+'<span></span>'+presets[state.age].age:''
  $('viewport').scrollTo(0,0)
  scale()
}
function render(){
  current=0
  const paper=paperSizes[state.paper]
  pages=worksheets(state)
  const empty=!pages.length
  feedback(empty?(numbers()?'Enter a digit from 0 to 9.':'Enter a letter from A to Z.'):'')
  $('save').disabled=$('print').disabled=empty
  const layout=printLayout(pages,state.paper)
  $('pageRule').textContent=layout.rule
  $('sheet').style.setProperty('--ratio',paper.points.join(' / '))
  $('printPages').innerHTML=layout.content
  showPage()
}
$('prev').onclick=()=>{if(current>0){current--;showPage()}}
$('next').onclick=()=>{if(current<pages.length-1){current++;showPage()}}
function scale(){
  $('zoomLabel').textContent=zoom+'%'
  $('minus').disabled=zoom<=50
  $('plus').disabled=zoom>=200
  $('sheet').style.setProperty('--zoom',zoom+'%')
  $('viewport').classList.toggle('magnified',zoom>100)
  if(expanded){
    const page=paperSizes[state.paper]
    const width=Math.min(window.innerWidth*.951,Math.max(200,($('viewport').clientHeight-36)*page.points[0]/page.points[1]))
    $('sheet').style.setProperty('--full-width',Math.round(width*zoom/100)+'px')
  }
}
$('minus').onclick=()=>{zoom=Math.max(50,zoom-25);scale()}
$('plus').onclick=()=>{zoom=Math.min(200,zoom+25);scale()}
$('zoomLabel').onclick=()=>{zoom=100;scale()}
function focusPreview(){
  expanded=!expanded
  zoom=100
  document.body.classList.toggle('focused',expanded)
  for(const el of [document.querySelector('.topbar'),$('editor')])el.inert=expanded
  $('expand').innerHTML=icon(expanded?'close':'expand')
  $('expand').title=expanded?'Close preview':'Expand preview'
  $('expand').setAttribute('aria-label',$('expand').title)
  if(expanded){
    $('preview').setAttribute('role','dialog')
    $('preview').setAttribute('aria-modal','true')
  }else{
    $('preview').removeAttribute('role')
    $('preview').removeAttribute('aria-modal')
  }
  $('expand').focus({preventScroll:true})
  scale()
}
$('expand').onclick=focusPreview
document.addEventListener('keydown',e=>{
  if(!expanded)return
  if(e.key==='Escape')focusPreview()
  else if(e.key==='ArrowRight'&&zoom<=100)$('next').click()
  else if(e.key==='ArrowLeft'&&zoom<=100)$('prev').click()
})
const mobile=window.matchMedia('(max-width:670px)')
function switchPanel(panel){
  $('studio').dataset.panel=panel
  $('editTab').setAttribute('aria-pressed',panel==='editor')
  $('viewTab').setAttribute('aria-pressed',panel==='preview')
  if(mobile.matches)window.scrollTo(0,0)
  scale()
}
$('editTab').onclick=()=>switchPanel('editor')
$('viewTab').onclick=()=>switchPanel('preview')
window.addEventListener('resize',()=>{
  if(expanded&&mobile.matches&&$('studio').dataset.panel!=='preview')switchPanel('preview')
  scale()
})
let printTimer
window.addEventListener('beforeprint',()=>clearTimeout(printTimer))
$('print').onclick=()=>{
  if(!pages.length)return
  const fallback=()=>notify('If the print window didn’t open, use Save PDF and print the file.')
  clearTimeout(printTimer)
  printTimer=setTimeout(fallback,1200)
  try{window.print()}catch{clearTimeout(printTimer);fallback()}
}
$('save').onclick=()=>{
  if(!pages.length)return
  try{
    const file=new Blob([makePDF(pages)],{type:'application/pdf'})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(file)
    a.download='DoodleSprout-'+state.kind+'-'+themes[state.theme].name+'-'+paperSizes[state.paper].label.replace(' ','-')+'.pdf'
    document.body.append(a)
    a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch{
    notify('Could not create the PDF. Choose Print and select Save as PDF.')
  }
}
configure()
render()
switchPanel('editor')
