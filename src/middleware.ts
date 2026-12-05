import { NextResponse, type NextRequest } from 'next/server';
import { SITE } from '@/data/site';

/** Maintenance mode: every public page shows the maintenance screen. Admin, API and static files keep working.
 *  Switched on/off from Admin → Shop Details (env MAINTENANCE_MODE=on/off overrides). */
const MAINTENANCE_MODE = process.env.MAINTENANCE_MODE === 'on' || (SITE.maintenance && process.env.MAINTENANCE_MODE !== 'off');

export function middleware(req: NextRequest) {
  if (!MAINTENANCE_MODE) return NextResponse.next();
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
