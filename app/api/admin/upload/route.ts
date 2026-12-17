import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { uploadStore, uploadChunkSize, imageContentType } from '@/lib/uploads';
import { randomUUID } from 'node:crypto';

async function countPages(bytes:Uint8Array) {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const pdf = await PDFDocument.load(bytes, {updateMetadata:false});
    const count = pdf.getPageCount();
    return count > 0 ? count : null;
  } catch {
    // Encrypted PDFs may require manual entry.
    return null;
  }
}

export const runtime = 'nodejs';
export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const data = await req.formData();
    const file = data.get('file');
    const kind = data.get('kind');
    if (!(file instanceof File) || !['pdf', 'cover'].includes(String(kind))) {
      return NextResponse.json({ error: 'Invalid upload' }, { status: 400 });
    }
    const isPdf = kind === 'pdf';
    const max = (isPdf ? 30 : 8) * 1024 * 1024;
    const uploadId = String(data.get('uploadId') || randomUUID());
    const part = Number(data.get('part') || 0);
    const parts = Number(data.get('parts') || 1);
    if (!/^[0-9a-f-]{36}$/i.test(uploadId) || !Number.isInteger(part) || !Number.isInteger(parts) || parts < 1 || parts > Math.ceil(max / uploadChunkSize) || part < 0 || part >= parts) {
      return NextResponse.json({ error: 'Invalid upload sequence' }, { status: 400 });
    }
    if (!file.size || file.size > uploadChunkSize) {
      return NextResponse.json({ error: 'Upload request is too large. Please refresh and try again.' }, { status: 413 });
    }
    const store = uploadStore();
    const prefix = `pending/${user.id}/${uploadId}/${kind}`;
    const chunk = await file.arrayBuffer();
    if (parts > 1) {
      await store.set(`${prefix}/${part}`, chunk);
      if (part < parts - 1) return NextResponse.json({ pending: true });
    }
    // The final request assembles the file; every request stays below the function payload limit.
    const chunks: ArrayBuffer[] = [];
    if (parts > 1) {
      for (let index = 0; index < parts; index++) {
        const value = await store.get(`${prefix}/${index}`, { type: 'arrayBuffer' });
        if (!value || value.byteLength > uploadChunkSize) {
          return NextResponse.json({ error: 'An upload part is missing. Please upload the file again.' }, { status: 400 });
        }
        chunks.push(value);
      }
    } else chunks.push(chunk);
    const size = chunks.reduce((sum, value) => sum + value.byteLength, 0);
    if (size > max) return NextResponse.json({ error: `File must be at most ${max / 1024 / 1024}MB` }, { status: 400 });
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const value of chunks) { bytes.set(new Uint8Array(value), offset); offset += value.byteLength; }
    const type = isPdf ? (new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-' ? 'application/pdf' : null) : imageContentType(bytes);
    if (!type) return NextResponse.json({ error: 'Invalid file format. Choose a PDF, PNG, JPEG or WebP file.' }, { status: 400 });
    const extension = isPdf ? 'pdf' : type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${isPdf ? 'pdf' : 'covers'}/${randomUUID()}.${extension}`;
    await store.set(path, bytes.buffer);
    // Cleanup must not turn a successful file upload into an error.
    if (parts > 1) await Promise.allSettled(chunks.map((_, index) => store.delete(`${prefix}/${index}`)));
    return NextResponse.json(isPdf ? { path: `blob:${path}`, pages: await countPages(bytes) } : { url: `/api/media/${path.slice('covers/'.length)}` });
  } catch {
    return NextResponse.json({ error: 'Upload could not be completed. Please try again.' }, { status: 503 });
  }
}
