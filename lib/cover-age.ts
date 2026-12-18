import {readAge} from './pdf-age';

export async function coverAge(file:File) {
  const url='/pdf-preview-4.10.38/pdf.min.mjs';
  const pdfjs:typeof import('pdfjs-dist')=await import(/* webpackIgnore: true */ url);
  pdfjs.GlobalWorkerOptions.workerSrc='/pdf-preview-4.10.38/pdf.worker.min.mjs';
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
  const canvas=document.createElement('canvas');
  try {
    const page=await (await task.promise).getPage(1);
    const size=page.getViewport({scale:1});
    const viewport=page.getViewport({scale:1600/Math.max(size.width,size.height)});
    canvas.width=Math.round(viewport.width);
    canvas.height=Math.round(viewport.height);
    const ctx=canvas.getContext('2d');
    if(!ctx) return null;
    await page.render({canvasContext:ctx,viewport,background:'white'}).promise;
    const {createWorker,PSM}=await import('tesseract.js');
    const base=location.origin+'/age-ocr-v1';
    const worker=await createWorker('eng',1,{workerPath:base+'/worker.min.js',corePath:base,langPath:base,workerBlobURL:false});
    try {
      // Axarmala covers often use white lettering on a bright upper-right age badge.
      const badge=document.createElement('canvas');
      const w=Math.round(canvas.width*.118),h=Math.round(canvas.height*.09);
      badge.width=w+40;
      badge.height=h+40;
      const crop=badge.getContext('2d');
      if(crop){
        crop.fillStyle='white';
        crop.fillRect(0,0,badge.width,badge.height);
        crop.drawImage(canvas,Math.round(canvas.width*.82),Math.round(canvas.height*.037),w,h,20,20,w,h);
        const pixels=crop.getImageData(20,20,w,h);
        const d=pixels.data;
        for(let i=0;i<d.length;i+=4) d[i]=d[i+1]=d[i+2]=d[i]+d[i+1]+d[i+2]>570?0:255;
        crop.putImageData(pixels,20,20);
        await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK});
        const range=readAge((await worker.recognize(badge)).data.text);
        if(range) return range;
      }
      await worker.setParameters({tessedit_pageseg_mode:PSM.SPARSE_TEXT});
      return readAge((await worker.recognize(canvas)).data.text);
    } finally { await worker.terminate(); }
  } finally { canvas.width=canvas.height=0; await task.destroy(); }
}
