import { getStore } from '@netlify/blobs';

export const uploadChunkSize = 3 * 1024 * 1024;
// Uploads must be readable immediately for previews and paid downloads.
export function uploadStore() {
  return getStore({ name: 'store-files', consistency: 'strong' });
}
export function imageContentType(bytes: Uint8Array): string | null {
  if (bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b)) return 'image/png';
  if (bytes.length >= 3 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return 'image/jpeg';
  if (bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0,4))==='RIFF' && new TextDecoder().decode(bytes.slice(8,12))==='WEBP') return 'image/webp';
  return null;
}
