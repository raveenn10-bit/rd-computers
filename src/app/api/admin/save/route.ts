import { NextResponse } from 'next/server';
import { ADMIN_FILES, type AdminFileKey } from '@/data/admin-types';
import { adminEnv, cloudflareConfigured, isAuthed, readRepoFile, sameOrigin, writeCloudflareDocument, writeRepoFile } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 400_000;

function validate(key: AdminFileKey, data: unknown): string | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Invalid data';
  const d = data as Record<string, unknown>;
  if (key === 'products' && (typeof d.edits !== 'object' || !Array.isArray(d.added))) return 'Invalid products file';
  if (key === 'categories' && (!Array.isArray(d.hidden) || typeof d.renamed !== 'object')) return 'Invalid categories file';
  if (key === 'site' && typeof d.business !== 'object') return 'Invalid site file';
  return null;
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });
  if (!cloudflareConfigured()) return NextResponse.json({ error: 'Cloudflare backend is not connected yet.' }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { file?: AdminFileKey; data?: unknown; summary?: string } | null;
  if (!body?.file || !(body.file in ADMIN_FILES)) return NextResponse.json({ error: 'Unknown file' }, { status: 400 });
  const err = validate(body.file, body.data);
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  const text = `${JSON.stringify(body.data, null, 2)}\n`;
  if (text.length > MAX_BYTES) return NextResponse.json({ error: 'Too much data' }, { status: 413 });

  try {
    const saved = await writeCloudflareDocument(body.file, body.data);
    let mirrored = false;
    let sha = `d1-${saved.version}`;
    let warning: string | undefined;

    if (adminEnv().token) {
      try {
        const path = ADMIN_FILES[body.file];
        const current = await readRepoFile(path);
        const summary = (body.summary ?? '').replace(/[\r\n]+/g, ' ').slice(0, 120) || `Update ${body.file}`;
        const result = await writeRepoFile(path, text, `Admin: ${summary}`, current?.sha);
        sha = result.sha;
        mirrored = true;
      } catch {
        warning = 'Saved in Cloudflare, but website publishing is delayed.';
      }
    }

    return NextResponse.json({ ok: true, sha, version: saved.version, mirrored, warning });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
