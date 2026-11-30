import { NextResponse } from 'next/server';
import { ADMIN_FILES, type AdminFileKey } from '@/data/admin-types';
import { adminEnv, isAuthed, readRepoFile } from '@/lib/admin/server';
import { ALL_PRODUCTS_FOR_ADMIN, CATEGORIES } from '@/data/catalog';
import siteLocal from '../../../../../data/admin/site.json';
import productsLocal from '../../../../../data/admin/products.json';
import categoriesLocal from '../../../../../data/admin/categories.json';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOCAL: Record<AdminFileKey, unknown> = { site: siteLocal, products: productsLocal, categories: categoriesLocal };

/** Current admin files (latest from GitHub when connected, else the deployed copy) + the catalogue for pickers. */
export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Please log in' }, { status: 401 });
  const files: Record<string, { data: unknown; sha: string | null }> = {};
  for (const key of Object.keys(ADMIN_FILES) as AdminFileKey[]) {
    let entry: { data: unknown; sha: string | null } = { data: LOCAL[key], sha: null };
    if (adminEnv().token) {
      try {
        const f = await readRepoFile(ADMIN_FILES[key]);
        if (f) entry = { data: JSON.parse(f.text), sha: f.sha };
      } catch { /* fall back to deployed copy */ }
    }
    files[key] = entry;
  }
  const catalog = ALL_PRODUCTS_FOR_ADMIN.map((p) => ({
    slug: p.slug, name: p.name, brand: p.brand, category: p.categorySlug, price: p.priceLkr, oldPrice: p.originalPriceLkr ?? null,
    stock: p.stockStatus, image: p.image, images: p.gallery, warranty: p.warranty, keySpecs: p.keySpecs, highlights: p.highlights,
    added: p.id.startsWith('admin-'),
  }));
  const categories = CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, parent: c.parent, count: c.count }));
  return NextResponse.json({ files, catalog, categories, canSave: Boolean(adminEnv().token) }, { headers: { 'Cache-Control': 'no-store' } });
}
