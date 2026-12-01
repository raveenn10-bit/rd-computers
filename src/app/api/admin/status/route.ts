import { NextResponse } from 'next/server';
import { adminEnv, cloudflareConfigured, deployState, isAuthed } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const env = adminEnv();
  const authed = await isAuthed();
  const configured = { password: env.password.length >= 8, github: Boolean(env.token), cloudflare: cloudflareConfigured() };
  const deploy = authed && configured.github ? await deployState().catch(() => ({ state: 'unknown' as const })) : null;
  return NextResponse.json({ authed, configured, deploy }, { headers: { 'Cache-Control': 'no-store' } });
}
