import {mkdirSync,cpSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
const root=dirname(createRequire(import.meta.url).resolve('pdfjs-dist/package.json'));
const dest='public/pdf-preview-4.10.38';
mkdirSync(dest,{recursive:true});
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs'])
  cpSync(join(root,'legacy/build',file),join(dest,file));
for(const item of ['standard_fonts','cmaps','LICENSE'])
  cpSync(join(root,item),join(dest,item),{recursive:true});

const resolve=createRequire(import.meta.url).resolve;
const ocr='public/age-ocr-v1';
mkdirSync(ocr,{recursive:true});
cpSync(resolve('tesseract.js/dist/worker.min.js'),join(ocr,'worker.min.js'));
for(const variant of ['lstm','simd-lstm']){
  const file='tesseract-core-'+variant+'.wasm.js';
  cpSync(resolve('tesseract.js-core/'+file),join(ocr,file));
}
cpSync(resolve('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'),join(ocr,'eng.traineddata.gz'));

// Bundle originals only into the server download handler.
const sheets='private/worksheets';
const files=readdirSync(sheets).filter(name=>/^[a-z0-9-]+\.(pdf|png)$/.test(name));
writeFileSync('lib/worksheet-data.json',JSON.stringify(Object.fromEntries(
  files.map(name=>[name,readFileSync(join(sheets,name)).toString('base64')])
)));
