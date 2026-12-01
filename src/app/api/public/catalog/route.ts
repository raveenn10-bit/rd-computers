import { NextResponse } from 'next/server';
import { getLiveProducts } from '@/lib/live-products';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    { products: await getLiveProducts(), updatedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
