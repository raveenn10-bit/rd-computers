'use client';

import Image from 'next/image';
import { useMemo, useState, useCallback } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { ProductEdit, ProductsFile, StockCode } from '@/data/admin-types';
import { SaveBar, SectionHeader, STOCK_FROM_LABEL, STOCK_OPTIONS, fmtRs, inputCls, parseRs, useDraft } from '@/components/admin/ui';

/** Quick table: price, old price, stock and show/hide for every product. */
export function PricesStock({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<ProductsFile>(ctx.files.products);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [saving, setSaving] = useState(false);

  const topCats = ctx.categories.filter((c) => !c.parent && c.count > 0);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ctx.catalog.filter((p) => {
      if (draft.edits[p.slug]?.deleted) return false;
      if (needle && !`${p.name} ${p.brand}`.toLowerCase().includes(needle)) return false;
      if (cat) {
        let c: string | null = p.category;
        const chain: string[] = [];
        while (c) { chain.push(c); c = ctx.categories.find((x) => x.slug === c)?.parent ?? null; }
        if (!chain.includes(cat)) return false;
      }
      return true;
    });
  }, [ctx.catalog, ctx.categories, q, cat, draft.edits]);

  const value = useCallback(<K extends keyof ProductEdit>(slug: string, key: K, fallback: ProductEdit[K]): ProductEdit[K] => {
    const added = draft.added.find((a) => a.slug === slug);
    if (added) return (added[key] ?? fallback) as ProductEdit[K];
    const e = draft.edits[slug];
    return e && key in e ? (e[key] as ProductEdit[K]) : fallback;
  }, [draft]);

  const set = (slug: string, patch: ProductEdit) =>
    setDraft((d) => {
      const n = structuredClone(d);
      const ai = n.added.findIndex((a) => a.slug === slug);
      if (ai >= 0) n.added[ai] = { ...n.added[ai], ...patch } as typeof n.added[number];
      else n.edits[slug] = { ...(n.edits[slug] ?? {}), ...patch };
      return n;
    });

  const save = async () => {
    setSaving(true);
    await ctx.save('products', draft, 'Update prices and stock');
    setSaving(false);
  };

  return (
    <div>
      <SectionHeader title="Prices & Stock" sub="Manage prices, previous prices, stock status and product visibility. Leave Price empty to show Call / WhatsApp for price." onBack={ctx.back} />
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input className={inputCls} placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <select className={`${inputCls} sm:max-w-[240px]`} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {topCats.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({c.count})</option>)}
        </select>
      </div>
      <p className="text-xs text-gray-500 mb-3">{rows.length} products</p>

      <ul className="space-y-3">
        {rows.map((p) => {
          const price = value(p.slug, 'price', p.price);
          const oldPrice = value(p.slug, 'oldPrice', p.oldPrice);
          const stock = (value(p.slug, 'stock', STOCK_FROM_LABEL[p.stock] as StockCode) ?? 'ask') as StockCode;
          const hidden = Boolean(value(p.slug, 'hidden', false));
          const name = (value(p.slug, 'name', p.name) as string) || p.name;
          return (
            <li key={p.slug} className={`rounded-xl border bg-white p-3 sm:p-4 ${hidden ? 'border-dashed border-gray-300 opacity-70' : 'border-gray-200'}`}>
              <div className="flex gap-3">
                <div className="relative w-16 h-16 shrink-0 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden">
                  {p.image && <Image src={p.image} alt="" fill sizes="64px" className="object-contain p-1" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm leading-snug">{name}</p>
                  <p className="text-xs text-gray-500">{p.brand}{hidden && ' · Hidden from website'}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="text-xs font-semibold text-gray-600">Price (Rs.)
                  <input inputMode="numeric" className={`${inputCls} mt-1`} placeholder="Call for price" defaultValue={fmtRs(price)}
                    key={`p-${p.slug}-${price}`} onBlur={(e) => set(p.slug, { price: parseRs(e.target.value) })} />
                </label>
                <label className="text-xs font-semibold text-gray-600">Old price (optional)
                  <input inputMode="numeric" className={`${inputCls} mt-1`} placeholder="No discount" defaultValue={fmtRs(oldPrice)}
                    key={`o-${p.slug}-${oldPrice}`} onBlur={(e) => set(p.slug, { oldPrice: parseRs(e.target.value) })} />
                </label>
                <label className="text-xs font-semibold text-gray-600">Stock
                  <select className={`${inputCls} mt-1`} value={stock} onChange={(e) => set(p.slug, { stock: e.target.value as StockCode })}>
                    {STOCK_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-gray-600">On website
                  <select className={`${inputCls} mt-1`} value={hidden ? 'hide' : 'show'} onChange={(e) => set(p.slug, { hidden: e.target.value === 'hide' })}>
                    <option value="show">Show</option>
                    <option value="hide">Hide</option>
                  </select>
                </label>
              </div>
              {oldPrice && price && oldPrice <= price && (
                <p className="mt-2 text-xs text-amber-700">Old price must be higher than the price to show a discount.</p>
              )}
            </li>
          );
        })}
      </ul>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
