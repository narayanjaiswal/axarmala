import { getDocumentProxy } from 'unpdf';

export async function pdfDetails(bytes:Uint8Array) {
  try {
    const pdf=await getDocumentProxy(bytes.slice(),{isEvalSupported:false});
    try {
      const pages=pdf.numPages;
      const meta=await pdf.getMetadata().catch(()=>null);
      const info=meta?.info as {Title?:string;Subject?:string}|undefined;
      const samples:string[]=[];
      let lang:string|undefined;
      for(const i of new Set([1,2,3,4,5,Math.ceil(pages/2),pages-1,pages])){
        if(i<1 || i>pages) continue;
        try {
          const page=await pdf.getPage(i);
          const text=await page.getTextContent();
          if(!lang && 'lang' in text && typeof text.lang==='string') lang=text.lang;
          samples.push(text.items.map(item=>'str' in item?item.str:'').join(' ').slice(0,900));
          page.cleanup();
        } catch { samples.push(''); }
      }
      return {pages,lang,title:info?.Title?.slice(0,180),topic:info?.Subject?.slice(0,100),samples};
    } finally { await pdf.destroy(); }
  } catch {
    try {
      const {PDFDocument}=await import('pdf-lib');
      const pdf=await PDFDocument.load(bytes,{updateMetadata:false});
      return {pages:pdf.getPageCount(),title:pdf.getTitle(),samples:[]};
    } catch {return {pages:null,samples:[]};}
  }
}
