import { uploadStore } from '@/lib/uploads';

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^[0-9a-f-]{36}\.(png|jpg|webp)$/i.test(file)) return new Response('Not found', { status: 404 });
  try {
    const image = await uploadStore().get(`covers/${file}`, { type: 'stream' });
    if (!image) return new Response('Not found', { status: 404 });
    const type = file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    return new Response(image, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new Response('Image temporarily unavailable', { status: 503 }); }
}
