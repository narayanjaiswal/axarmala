import {createIsomorphicCanvasFactory,getDocumentProxy} from 'unpdf';
import * as canvas from '@napi-rs/canvas';

export async function renderPreview(bytes:ArrayBuffer,number:number){
  const CanvasFactory=await createIsomorphicCanvasFactory(async()=>canvas);
  const pdf=await getDocumentProxy(new Uint8Array(bytes),{CanvasFactory,isEvalSupported:false});
  try {
    if(number>pdf.numPages) return null;
    const page=await pdf.getPage(number);
    const size=page.getViewport({scale:1});
    const viewport=page.getViewport({scale:1800/Math.max(size.width,size.height)});
    const image=canvas.createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
    const context=image.getContext('2d') as unknown as CanvasRenderingContext2D;
    await page.render({canvasContext:context,viewport,canvas:context.canvas}).promise;
    return {bytes:new Uint8Array(image.toBuffer('image/jpeg',90)),count:pdf.numPages};
  } finally {await pdf.destroy();}
}
