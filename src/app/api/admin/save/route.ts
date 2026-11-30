import { NextResponse } from 'next/server';
import { ADMIN_FILES, type AdminFileKey } from '@/data/admin-types';
import { adminEnv, isAuthed, readRepoFile, sameOrigin, writeRepoFile } from '@/lib/admin/server';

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
  if (!adminEnv().token) return NextResponse.json({ error: 'Saving is not connected yet (GITHUB_TOKEN missing).' }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { file?: AdminFileKey; data?: unknown; sha?: string | null; summary?: string } | null;
  if (!body?.file || !(body.file in ADMIN_FILES)) return NextResponse.json({ error: 'Unknown file' }, { status: 400 });
  const err = validate(body.file, body.data);
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  const text = `${JSON.stringify(body.data, null, 2)}\n`;
  if (text.length > MAX_BYTES) return NextResponse.json({ error: 'Too much data' }, { status: 413 });

  const path = ADMIN_FILES[body.file];
  const summary = (body.summary ?? '').replace(/[\r\n]+/g, ' ').slice(0, 120) || `Update ${body.file}`;
  try {
    // Use the caller's sha so two people editing at once don't overwrite each other.
    const sha = body.sha ?? (await readRepoFile(path))?.sha;
    const r = await writeRepoFile(path, text, `Admin: ${summary}`, sha ?? undefined);
    return NextResponse.json({ ok: true, sha: r.sha, commit: r.commit });
  } catch (e) {
    if ((e as { status?: number }).status === 409) {
      return NextResponse.json({ error: 'This was changed somewhere else a moment ago. Reload the page and try again.' }, { status: 409 });
    }
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
