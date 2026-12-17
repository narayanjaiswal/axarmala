const assets='/pdf-preview-4.10.38/';

export function previewPages(total:number){
  if(total<2) return [];
  const targets=[2,Math.max(3,Math.ceil(total/2)),Math.min(total,Math.max(4,total-1))];
  const pages=new Set<number>();
  for(const offset of [0,1,-1,2,-2,3,-3]){
    for(const target of targets){
      const n=target+offset;
      if(n>=2 && n<=total) pages.add(n);
    }
  }
  return [...pages];
}

export async function makePreviews(file:File) {
  const url=assets+'pdf.min.mjs';
  const pdfjs:typeof import('pdfjs-dist')=await import(/* webpackIgnore: true */ url);
  pdfjs.GlobalWorkerOptions.workerSrc=assets+'pdf.worker.min.mjs';
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,
    standardFontDataUrl:assets+'standard_fonts/',cMapUrl:assets+'cmaps/',cMapPacked:true});
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const previews:{page:number;file:File}[]=[];
  try {
    if(!ctx) return previews;
    const pdf=await task.promise;
    for(const n of previewPages(pdf.numPages)){
      if(previews.length===3) break;
      try {
        const page=await pdf.getPage(n);
        const bounds=page.getViewport({scale:1});
        const viewport=page.getViewport({scale:1400/Math.max(bounds.width,bounds.height)});
        canvas.width=Math.ceil(viewport.width);
        canvas.height=Math.ceil(viewport.height);
        await page.render({canvasContext:ctx,viewport,background:'white'}).promise;
        page.cleanup();
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        let marks=0;
        for(let i=0;i<pixels.length;i+=28){
          if(pixels[i]+pixels[i+1]+pixels[i+2]<700) marks++;
        }
        if(marks < pixels.length/28*0.002) continue;
        ctx.save();
        ctx.translate(canvas.width/2,canvas.height/2);
        ctx.rotate(-Math.PI/6);
        ctx.font='bold '+Math.round(canvas.width/15)+'px sans-serif';
        ctx.textAlign='center';
        ctx.fillStyle='rgba(28,47,90,0.18)';
        ctx.fillText('Axarmala.com · Preview',0,0,canvas.width*0.88);
        ctx.restore();
        const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',0.88));
        if(blob) previews.push({page:n,file:new File([blob],'preview-'+n+'.jpg',{type:'image/jpeg'})});
      } catch { /* Skip unreadable pages and try nearby pages. */ }
    }
    return previews.sort((a,b)=>a.page-b.page);
  } finally {
    canvas.width=canvas.height=0;
    await task.destroy();
  }
}
