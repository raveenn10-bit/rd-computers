import { NextResponse } from 'next/server';
import { type AdminFileKey } from '@/data/admin-types';
import { cloudflareConfigured, isAuthed, readCloudflareDocuments } from '@/lib/admin/server';
import { ALL_PRODUCTS_FOR_ADMIN, CATEGORIES } from '@/data/catalog';
import siteLocal from '../../../../../data/admin/site.json';
import productsLocal from '../../../../../data/admin/products.json';
import categoriesLocal from '../../../../../data/admin/categories.json';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOCAL: Record<AdminFileKey, unknown> = { site: siteLocal, products: productsLocal, categories: categoriesLocal };

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in' }, { status: 401 });
  const files: Record<string, { data: unknown; sha: string | null }> = {};
  for (const key of Object.keys(LOCAL) as AdminFileKey[]) files[key] = { data: LOCAL[key], sha: null };

  if (cloudflareConfigured()) {
    try {
      const remote = await readCloudflareDocuments();
      for (const key of Object.keys(LOCAL) as AdminFileKey[]) {
        const entry = remote.files[key];
        if (entry) files[key] = { data: entry.data, sha: `d1-${entry.version}` };
      }
    } catch {
      // Keep the deployed snapshot available if Cloudflare is temporarily unreachable.
    }
  }

  const catalog = ALL_PRODUCTS_FOR_ADMIN.map((p) => ({
    slug: p.slug, name: p.name, brand: p.brand, category: p.categorySlug, price: p.priceLkr, oldPrice: p.originalPriceLkr ?? null,
    cardPrice: p.cardPriceLkr ?? null, bankPrice: p.bankPriceLkr ?? null, kokoMonthlyPrice: p.kokoMonthlyPrice ?? null, kokoFeePercent: p.kokoFeePercent ?? null,
    stock: p.stockStatus, image: p.image, images: p.gallery, warranty: p.warranty, keySpecs: p.keySpecs, specs: p.specs, highlights: p.highlights,
    added: p.id.startsWith('admin-'),
  }));
  const categories = CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, parent: c.parent, count: c.count }));
  return NextResponse.json({ files, catalog, categories, canSave: cloudflareConfigured() }, { headers: { 'Cache-Control': 'no-store' } });
}
