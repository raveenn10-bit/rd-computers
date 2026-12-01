import { NextResponse } from 'next/server';
import { cloudflareAdminRequest, isAuthed, sameOrigin } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function forward(req: Request, id: string, method: 'PUT' | 'DELETE') {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in again' }, { status: 401 });
  try {
    const response = await cloudflareAdminRequest(`/api/admin/sales/${encodeURIComponent(id)}`, {
      method,
      ...(method === 'PUT' ? { headers: { 'Content-Type': 'application/json' }, body: await req.text() } : {}),
    });
    return NextResponse.json(await response.json());
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward(req, id, 'PUT');
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward(req, id, 'DELETE');
}
