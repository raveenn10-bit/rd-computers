import 'server-only';
import { unstable_noStore as noStore } from 'next/cache';
import type { ProductsFile } from '@/data/admin-types';
import { PRODUCTS, type Product } from '@/data/catalog';
import { productsFromAdminDocument } from '@/data/live-product-overlay';
import { cloudflareConfigured, readCloudflareDocuments } from '@/lib/admin/server';

export async function getLiveProducts(): Promise<Product[]> {
  noStore();
  if (!cloudflareConfigured()) return PRODUCTS;
  try {
    const documents = await readCloudflareDocuments();
    const data = documents.files.products?.data as ProductsFile | undefined;
    return data?.edits && Array.isArray(data.added) ? productsFromAdminDocument(data) : PRODUCTS;
  } catch {
    return PRODUCTS;
  }
}
