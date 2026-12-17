import {mkdirSync,cpSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
const root=dirname(createRequire(import.meta.url).resolve('pdfjs-dist/package.json'));
const dest='public/pdf-preview-4.10.38';
mkdirSync(dest,{recursive:true});
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs'])
  cpSync(join(root,'legacy/build',file),join(dest,file));
for(const item of ['standard_fonts','cmaps','LICENSE'])
  cpSync(join(root,item),join(dest,item),{recursive:true});
