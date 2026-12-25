// A single, resolution-independent drawing tree for the screen, paper and PDF.
export const n = x => String(Math.round(x*10000)/10000)
export const path = (d,fill,stroke,width=1,dash) => ({d,fill,stroke,width,dash})
export const line = (d,stroke,width=2,dash) => path(d,null,stroke,width,dash)
export const oval = (x,y,rx,ry,fill,stroke,width) => ({x,y,rx,ry,fill,stroke,width})
export const dot = (x,y,r,...paint) => oval(x,y,r,r,...paint)
export const group = (children,x=0,y=0,sx=1,sy=sx,angle=0) => {
  const a=angle*Math.PI/180, c=Math.cos(a), s=Math.sin(a)
  return {children, matrix:[sx*c,sx*s,-sy*s,sy*c,x,y].map(n)}
}
export function svg(t) {
  if (!t) return ''
  if (Array.isArray(t)) return t.map(svg).join('')
  if (t.children) return '<g transform="matrix('+t.matrix.join(' ')+')">'+svg(t.children)+'</g>'
  const form=t.d ? 'path d="'+t.d+'"' : 'ellipse cx="'+t.x+'" cy="'+t.y+'" rx="'+t.rx+'" ry="'+t.ry+'"'
  return '<'+form+' fill="'+(t.fill||'none')+'"'+(t.stroke?' stroke="'+t.stroke+'" stroke-width="'+t.width+'"':'')+
    (t.dash?' stroke-dasharray="'+t.dash+'"':'')+'/>'
}
export function view(t,w,h,label=''){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n(w)+' '+n(h)+'" stroke-linecap="round" stroke-linejoin="round" '+
    (label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+svg(t)+'</svg>'
}

// Only absolute move, line, quadratic, cubic and close commands are used.
// Translate the same Bézier contours to PDF operators without rasterization.
function contours(d) {
  const tokens=d.match(/[A-Za-z]|-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/g)||[]
  let output='', i=0, x=0, y=0, cmd
  const get=()=>Number(tokens[i++])
  const pt=(a,b)=>n(a)+' '+n(b)+' '
  while (i<tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) cmd=tokens[i++]
    if(cmd==='Z'){ output+='h\n'; cmd=''; continue }
    if(cmd==='Q'){
      const qx=get(),qy=get()
      output+=pt((x+2*qx)/3,(y+2*qy)/3)
      x=get();y=get()
      output+=pt((x+2*qx)/3,(y+2*qy)/3)+pt(x,y)+'c\n'
    }else if(cmd==='C'){
      output+=pt(get(),get())+pt(get(),get())
      x=get();y=get();output+=pt(x,y)+'c\n'
    }else if(cmd==='M'||cmd==='L'){
      x=get();y=get();output+=pt(x,y)+cmd.toLowerCase()+'\n';cmd='L'
    }else throw Error('Unrecognized drawing instruction '+cmd)
  }
  return output
}
function ellipse({x,y,rx,ry}){
  const dx=rx*.55228475,dy=ry*.55228475
  return 'M'+[x+rx,y].join(' ')+'C'+[x+rx,y+dy,x+dx,y+ry,x,y+ry,x-dx,y+ry,x-rx,y+dy,x-rx,y,x-rx,y-dy,x-dx,y-ry,x,y-ry,x+dx,y-ry,x+rx,y-dy,x+rx,y].map(n).join(' ')+'Z'
}
function rgb(c) {
  if(c.length===4) c='#'+[...c.slice(1)].map(a=>a+a).join('')
  return c.slice(1).match(/../g).map(a=>n(parseInt(a,16)/255)).join(' ')
}
function drawPDF(t){
  if(!t)return ''
  if(Array.isArray(t))return t.map(drawPDF).join('')
  if(t.children)return 'q\n'+t.matrix.join(' ')+' cm\n'+drawPDF(t.children)+'Q\n'
  let out=t.fill?rgb(t.fill)+' rg\n':''
  if(t.stroke)out+=rgb(t.stroke)+' RG\n'+n(t.width)+' w\n['+(t.dash||'')+'] 0 d\n'
  return out+contours(t.d||ellipse(t))+(t.stroke?(t.fill?'B':'S'):'f')+'\n'
}
export function makePDF(pages) {
  const objects=['','<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((p,i)=>(3+i*2)+' 0 R').join(' ')+'] >>']
  pages.forEach(({tree,w,h,points:[pw,ph]},i)=>{
    const data='q\n1 J 1 j\n'+n(pw/w)+' 0 0 -'+n(ph/h)+' 0 '+n(ph)+' cm\n'+drawPDF(tree)+'Q\n'
    objects.push('<< /Type /Page /Parent 2 0 R /Resources << >> /MediaBox [0 0 '+n(pw)+' '+n(ph)+'] /Contents '+(i*2+4)+' 0 R >>')
    objects.push('<< /Length '+data.length+' >>\nstream\n'+data+'endstream')
  })
  // All stream operators and objects are ASCII, so string and byte offsets agree.
  let body='%PDF-1.4\n', table='xref\n0 '+objects.length+'\n0000000000 65535 f \n'
  for(let i=1;i<objects.length;i++){
    table+=String(body.length).padStart(10,'0')+' 00000 n \n'
    body+=i+' 0 obj\n'+objects[i]+'\nendobj\n'
  }
  return body+table+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+body.length+'\n%%EOF\n'
}
