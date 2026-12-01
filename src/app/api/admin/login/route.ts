import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, adminEnv, makeSession, passwordMatches, sameOrigin } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Tiny in-memory throttle (per server instance) against password guessing.
const attempts = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!adminEnv().password) return NextResponse.json({ error: 'ADMIN_PASSWORD is not set on the server yet.' }, { status: 503 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const a = attempts.get(ip);
  if (a && a.until > Date.now()) return NextResponse.json({ error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });

  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (!password || !(await passwordMatches(password))) {
    const n = (a?.n ?? 0) + 1;
    attempts.set(ip, { n, until: n >= 5 ? Date.now() + 5 * 60_000 : 0 });
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
  }
  attempts.delete(ip);
  const s = await makeSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, s.value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: s.maxAge });
  return res;
}
