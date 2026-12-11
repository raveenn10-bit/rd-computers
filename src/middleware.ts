import { NextResponse, type NextRequest } from 'next/server';
import { SITE } from '@/data/site';

/** Maintenance mode: every public page shows the maintenance screen. Admin, API and static files keep working.
 *  Switched on/off from Admin → Shop Details (env MAINTENANCE_MODE=on/off overrides). */
// Live value from the admin (Cloudflare), cached ~20s per server instance so toggling works without a redeploy.
let cached: { on: boolean; at: number } | null = null;
async function liveMaintenance(): Promise<boolean> {
  if (process.env.MAINTENANCE_MODE === 'on') return true;
  if (process.env.MAINTENANCE_MODE === 'off') return false;
  if (cached && Date.now() - cached.at < 20_000) return cached.on;
  const url = (process.env.CLOUDFLARE_API_URL ?? process.env.CF_API_URL ?? '').replace(/\/$/, '');
  const secret = process.env.CLOUDFLARE_API_SECRET ?? process.env.CF_API_SECRET ?? '';
  let on = SITE.maintenance;
  if (url.startsWith('https://') && secret) {
    try {
      const res = await fetch(`${url}/api/admin/content`, { headers: { Authorization: `Bearer ${secret}` }, cache: 'no-store', signal: AbortSignal.timeout(2500) });
      if (res.ok) {
        const j = (await res.json()) as { files?: { site?: { data?: { maintenance?: boolean } } } };
        const v = j.files?.site?.data?.maintenance;
        if (typeof v === 'boolean') on = v;
      }
    } catch { /* keep last known / build value */ if (cached) on = cached.on; }
  }
  cached = { on, at: Date.now() };
  return on;
}

export async function middleware(req: NextRequest) {
  if (!(await liveMaintenance())) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/maintenance';
  const res = NextResponse.rewrite(url, { status: 503 });
  res.headers.set('Retry-After', '3600');
  res.headers.set('X-Robots-Tag', 'noindex');
  return res;
}

export const config = {
  matcher: ['/((?!admin|api|maintenance|_next|images|videos|favicon|icon|apple-icon|opengraph-image|twitter-image|robots.txt|sitemap.xml|manifest|google|llms.txt|.*\\.(?:png|jpg|jpeg|webp|svg|ico|mp4|webm|txt|xml|html|woff2?)$).*)'],
};
