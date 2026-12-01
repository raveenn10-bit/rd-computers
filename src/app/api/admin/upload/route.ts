import { NextResponse } from 'next/server';
import { cloudflareConfigured, isAuthed, sameOrigin, uploadCloudflareImage } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const MAX = 3_000_000;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });
  if (!cloudflareConfigured()) return NextResponse.json({ error: 'Cloudflare image storage is not connected yet.' }, { status: 503 });

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  const name = String(form?.get('name') ?? 'photo');
  if (!(file instanceof Blob) || !TYPES[file.type]) return NextResponse.json({ error: 'Please choose a JPG, PNG or WebP photo' }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: 'Photo is too large (max 3 MB)' }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const sig = buf.subarray(0, 12).toString('hex');
  const ok = (file.type === 'image/jpeg' && sig.startsWith('ffd8ff')) || (file.type === 'image/png' && sig.startsWith('89504e47')) || (file.type === 'image/webp' && sig.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP');
  if (!ok) return NextResponse.json({ error: 'That file is not a valid image' }, { status: 400 });

  try {
    const uploaded = await uploadCloudflareImage(new Blob([buf], { type: file.type }), name);
    return NextResponse.json(uploaded);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
