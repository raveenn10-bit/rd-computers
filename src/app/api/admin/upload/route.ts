import { NextResponse } from 'next/server';
import { adminEnv, isAuthed, sameOrigin, writeRepoFile } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const MAX = 3_000_000;

/** Upload a photo (already resized in the browser) into public/images/uploads/ via a commit. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });
  if (!adminEnv().token) return NextResponse.json({ error: 'Saving is not connected yet (GITHUB_TOKEN missing).' }, { status: 503 });

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  const name = String(form?.get('name') ?? 'photo');
  if (!(file instanceof Blob) || !TYPES[file.type]) return NextResponse.json({ error: 'Please choose a JPG, PNG or WebP photo' }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: 'Photo is too large (max 3 MB)' }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  // Verify magic bytes match the declared type.
  const sig = buf.subarray(0, 12).toString('hex');
  const ok = (file.type === 'image/jpeg' && sig.startsWith('ffd8ff')) || (file.type === 'image/png' && sig.startsWith('89504e47')) || (file.type === 'image/webp' && sig.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP');
  if (!ok) return NextResponse.json({ error: 'That file is not a valid image' }, { status: 400 });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'photo';
  const path = `public/images/uploads/${new Date().toISOString().slice(0, 10)}-${slug}-${Math.random().toString(36).slice(2, 7)}.${TYPES[file.type]}`;
  try {
    await writeRepoFile(path, buf, `Admin: upload photo ${slug}`);
    return NextResponse.json({ ok: true, url: path.replace(/^public/, '') });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
