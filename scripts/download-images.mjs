#!/usr/bin/env node
/**
 * Downloads every original product image listed in data/products.json from the live
 * WordPress media library into public/images/products/, then records the local paths
 * in each product's `localImages` field. The site uses local copies when present.
 *
 * Run once (needs internet access to rdcomputers.lk) BEFORE pointing the domain at the
 * new site, then commit public/images/products and data/products.json:
 *   node scripts/download-images.mjs
 */
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dataFile = path.join(root, 'data', 'products.json');
const outDir = path.join(root, 'public', 'images', 'products');
await mkdir(outDir, { recursive: true });

const products = JSON.parse(await readFile(dataFile, 'utf8'));
const exists = async (p) => stat(p).then(() => true, () => false);
let downloaded = 0;
let failed = 0;

for (const product of products) {
  const local = [];
  for (const url of product.images) {
    if (!/^https?:/.test(url)) {
      local.push(url); // already a local file (e.g. client studio images)
      continue;
    }
    const base = decodeURIComponent(new URL(url).pathname.split('/').pop())
      .normalize('NFKD').replace(/[^\w.-]+/g, '-').toLowerCase();
    const file = `${product.id}-${base}`;
    const dest = path.join(outDir, file);
    if (!(await exists(dest))) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await writeFile(dest, Buffer.from(await res.arrayBuffer()));
        downloaded++;
      } catch (err) {
        failed++;
        console.error(`✗ ${url}: ${err.message}`);
        continue;
      }
    }
    local.push(`/images/products/${file}`);
  }
  if (local.length) product.localImages = local;
}

await writeFile(dataFile, JSON.stringify(products, null, 2) + '\n');
console.log(`Downloaded ${downloaded} new image(s), ${failed} failed. Updated data/products.json.`);
process.exit(failed ? 1 : 0);
