// Keep existing single sample URLs readable alongside the versioned gallery.
const prefix = 'gallery-v1:';
export function isGalleryImage(value:unknown):value is string {
  return typeof value==='string' && /^\/api\/media\/[a-f0-9-]{36}\.(png|jpg|webp)$/i.test(value);
}
export function readGallery(value?:string|null):{sample:string|null; images:string[]} {
  if (value?.startsWith(prefix)) {
    try {
      const data=JSON.parse(value.slice(prefix.length));
      return {sample:typeof data.sample==='string'?data.sample:null,images:data.images.filter(isGalleryImage)};
    } catch {return {sample:null,images:[]};}
  }
  return {sample:value||null,images:[]};
}
export function writeGallery(images:string[],sample:string|null) {
  return images.length ? prefix+JSON.stringify({sample,images}) : sample;
}
