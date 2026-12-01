import { NextResponse } from 'next/server';
import { cloudflareAdminRequest, isAuthed, sameOrigin } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function requireAuth() {
  return isAuthed();
}

export async function GET(req: Request) {
  if (!(await requireAuth())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });
  const url = new URL(req.url);
  const params = new URLSearchParams();
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  try {
    const response = await cloudflareAdminRequest(`/api/admin/sales?${params.toString()}`);
    return NextResponse.json(await response.json());
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!(await requireAuth())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });
  const body = await req.text();
  try {
    const response = await cloudflareAdminRequest('/api/admin/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    return NextResponse.json(await response.json(), { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
