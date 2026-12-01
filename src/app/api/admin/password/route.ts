import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, isAuthed, makeSession, passwordMatches, sameOrigin, setAdminPassword } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { currentPassword?: string; newPassword?: string };
  const currentPassword = String(body.currentPassword ?? '');
  const newPassword = String(body.newPassword ?? '');

  if (!(await passwordMatches(currentPassword))) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 });
  }
  if (newPassword.length < 8) return NextResponse.json({ error: 'New password must contain at least 8 characters' }, { status: 400 });
  if (newPassword.length > 128) return NextResponse.json({ error: 'New password is too long' }, { status: 400 });
  if (newPassword === currentPassword) return NextResponse.json({ error: 'Choose a different password' }, { status: 400 });

  try {
    await setAdminPassword(newPassword);
    const session = await makeSession();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, session.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: session.maxAge,
    });
    return res;
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
