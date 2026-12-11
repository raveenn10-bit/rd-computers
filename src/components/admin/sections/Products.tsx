'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import type { AdminCtx, CatalogItem } from '@/components/admin/AdminApp';
import type { AddedProduct, ProductEdit, ProductsFile, StockCode } from '@/data/admin-types';
import { Card, Field, SaveBar, SectionHeader, STOCK_FROM_LABEL, STOCK_OPTIONS, Toggle, fmtRs, inputCls, parseRs, textareaCls, useDraft } from '@/components/admin/ui';

type Form = {
  slug: string; name: string; brand: string; category: string; price: string; oldPrice: string;
  cardPrice: string; bankPrice: string; kokoMonthlyPrice: string; stock: StockCode;
  warranty: string; keySpecs: string; specs: { key: string; value: string }[]; highlights: string; images: string[]; hidden: boolean;
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

/** Add new products, or edit details of existing ones (name, photos, specs, warranty, category). */
export function ProductsSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<ProductsFile>(ctx.files.products);
  const startsNew = ctx.search === '__new__';
  const [q, setQ] = useState(startsNew ? '' : ctx.search);
  const [showDeleted, setShowDeleted] = useState(false);
  const blankForm = (): Form => ({ slug: '', name: '', brand: '', category: ctx.categories.find((c) => c.parent)?.slug ?? 'cables-adapters', price: '', oldPrice: '', cardPrice: '', bankPrice: '', kokoMonthlyPrice: '', stock: 'in-stock', warranty: '', keySpecs: '', specs: [], highlights: '', images: [], hidden: false });
  const [editing, setEditing] = useState<Form | null>(startsNew ? blankForm() : null);
  const [isNew, setIsNew] = useState(startsNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const catName = (slug: string) => ctx.categories.find((c) => c.slug === slug)?.name ?? slug;

  // Catalogue + products added in this session (not yet in the deployed catalogue)
  const list: CatalogItem[] = useMemo(() => {
    const extra = draft.added
      .filter((a) => !ctx.catalog.some((c) => c.slug === a.slug))
      .map((a) => ({ slug: a.slug, name: a.name, brand: a.brand, category: a.category, price: a.price, oldPrice: a.oldPrice ?? null, cardPrice: a.cardPrice ?? null, bankPrice: a.bankPrice ?? null, kokoMonthlyPrice: a.kokoMonthlyPrice ?? null, kokoFeePercent: a.kokoFeePercent ?? null, stock: 'Ask for Availability',
        image: a.images[0] ?? '', images: a.images, warranty: a.warranty ?? null, keySpecs: a.keySpecs ?? [], specs: a.specs ?? {}, highlights: a.highlights ?? [], added: true }));
    const n = q.trim().toLowerCase();
    return [...extra, ...ctx.catalog]
      .filter((p) => Boolean(draft.edits[p.slug]?.deleted) === showDeleted)
      .filter((p) => !n || `${p.name} ${p.brand}`.toLowerCase().includes(n));
  }, [ctx.catalog, draft.added, draft.edits, q, showDeleted]);

  const open = (p: CatalogItem) => {
    const a = draft.added.find((x) => x.slug === p.slug);
    const e: ProductEdit = a ?? draft.edits[p.slug] ?? {};
    setIsNew(false);
    setEditing({
      slug: p.slug,
      name: e.name ?? p.name,
      brand: e.brand ?? p.brand,
      category: e.category ?? p.category,
      price: fmtRs(e.price !== undefined ? e.price : p.price),
      oldPrice: fmtRs(e.oldPrice !== undefined ? e.oldPrice : p.oldPrice),
      cardPrice: fmtRs(e.cardPrice !== undefined ? e.cardPrice : p.cardPrice),
      bankPrice: fmtRs(e.bankPrice !== undefined ? e.bankPrice : p.bankPrice),
      kokoMonthlyPrice: fmtRs(e.kokoMonthlyPrice !== undefined ? e.kokoMonthlyPrice : p.kokoMonthlyPrice),
      stock: (e.stock ?? STOCK_FROM_LABEL[p.stock] ?? 'ask') as StockCode,
      warranty: (e.warranty !== undefined ? e.warranty : p.warranty) ?? '',
      keySpecs: (e.keySpecs ?? p.keySpecs).join(', '),
      specs: Object.entries(e.specs ?? p.specs ?? {}).map(([key, value]) => ({ key, value })),
      highlights: (e.highlights ?? p.highlights).join('\n'),
      images: e.images ?? p.images,
      hidden: Boolean(e.hidden),
    });
  };

  const startNew = () => {
    setIsNew(true);
    setEditing(blankForm());
  };

  const buildAppliedDraft = (): ProductsFile | null => {
    if (!editing) return null;
    if (!editing.name.trim()) { ctx.notify('Please enter a product name', 'error'); return null; }
    const patch: ProductEdit = {
      name: editing.name.trim(),
      brand: editing.brand.trim(),
      category: editing.category,
      price: parseRs(editing.price),
      oldPrice: parseRs(editing.oldPrice),
      cardPrice: parseRs(editing.cardPrice),
      bankPrice: parseRs(editing.bankPrice),
      kokoMonthlyPrice: parseRs(editing.kokoMonthlyPrice),
      stock: editing.stock,
      warranty: editing.warranty.trim() || null,
      keySpecs: editing.keySpecs.split(',').map((s) => s.trim()).filter(Boolean),
      specs: Object.fromEntries(editing.specs.map(({ key, value }) => [key.trim(), value.trim()]).filter(([key, value]) => key && value)),
      highlights: editing.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
      images: editing.images,
      hidden: editing.hidden,
    };
    const next = structuredClone(draft);
    if (isNew) {
      let slug = slugify(editing.name);
      const taken = (s: string) => ctx.catalog.some((item) => item.slug === s) || next.added.some((item) => item.slug === s);
      for (let i = 2; taken(slug); i++) slug = `${slugify(editing.name)}-${i}`;
      next.added.unshift({ ...patch, slug, name: patch.name!, brand: patch.brand ?? '', category: patch.category!, price: patch.price ?? null, images: patch.images ?? [], createdAt: new Date().toISOString() } as AddedProduct);
    } else {
      const addedIndex = next.added.findIndex((item) => item.slug === editing.slug);
      if (addedIndex >= 0) next.added[addedIndex] = { ...next.added[addedIndex], ...patch } as AddedProduct;
      else next.edits[editing.slug] = { ...(next.edits[editing.slug] ?? {}), ...patch };
    }
    return next;
  };

  const apply = () => {
    const next = buildAppliedDraft();
    if (!next) return;
    setDraft(next);
    setEditing(null);
    ctx.notify('Product saved as a draft. Press “Save & publish” to update the website.');
  };

  const publishEditing = async () => {
    const next = buildAppliedDraft();
    if (!next) return;
    setSaving(true);
    const saved = await ctx.save('products', next, isNew ? 'Add product' : 'Update product');
    setSaving(false);
    if (saved) {
      setDraft(next);
      setEditing(null);
    }
  };

  const removeProduct = (slug: string) => {
    if (!confirm('Delete this product from the website?')) return;
    setDraft((d) => {
      const n = structuredClone(d);
      if (n.added.some((a) => a.slug === slug)) n.added = n.added.filter((a) => a.slug !== slug);
      else n.edits[slug] = { ...(n.edits[slug] ?? {}), deleted: true };
      return n;
    });
    setEditing(null);
    ctx.notify('Deleted — press “Save & publish” to remove it from the website.');
  };
  const restore = (slug: string) => setDraft((d) => {
    const n = structuredClone(d);
    if (n.edits[slug]) delete n.edits[slug].deleted;
    return n;
  });

  const onPhoto = async (files: FileList | null) => {
    if (!files?.length || !editing) return;
    setUploading(true);
    for (const f of Array.from(files).slice(0, 6)) {
      const local = URL.createObjectURL(f);
      const url = await ctx.upload(f, editing.name || 'product');
      if (url) {
        setPreviews((p) => ({ ...p, [url]: local }));
        setEditing((e) => (e ? { ...e, images: [...e.images, url] } : e));
      }
    }
    setUploading(false);
  };

  const save = async () => {
    setSaving(true);
    await ctx.save('products', draft, 'Update products');
    setSaving(false);
  };

  if (editing) {
    const f = editing;
    const set = (patch: Partial<Form>) => setEditing({ ...f, ...patch });
    return (
      <div>
        <SectionHeader title={isNew ? 'Add a New Product' : 'Edit Product'} sub={isNew ? 'Create a product with images, pricing and specifications.' : 'Update product details, images, pricing and availability.'} onBack={() => setEditing(null)} />
        <Card className="space-y-5">
          <Field label="Product name" hint="e.g. HP 250 G10 Core i5 Laptop">
            <input className={inputCls} value={f.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Brand"><input className={inputCls} value={f.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="e.g. HP" /></Field>
            <Field label="Category">
              <select className={inputCls} value={f.category} onChange={(e) => set({ category: e.target.value })}>
                {ctx.categories.filter((c) => !c.parent).map((top) => {
                  // Show every level (e.g. POS Items → Components → Processors), not just direct children.
                  const rows: { slug: string; name: string; depth: number }[] = [];
                  const walk = (parent: string, depth: number, seen: Set<string>) => {
                    for (const c of ctx.categories.filter((x) => x.parent === parent)) {
                      if (seen.has(c.slug)) continue;
                      seen.add(c.slug);
                      rows.push({ slug: c.slug, name: c.name, depth });
                      walk(c.slug, depth + 1, seen);
                    }
                  };
                  walk(top.slug, 0, new Set([top.slug]));
                  return (
                    <optgroup key={top.slug} label={top.name}>
                      <option value={top.slug}>{top.name} (general)</option>
                      {rows.map((c) => <option key={c.slug} value={c.slug}>{`${'   '.repeat(c.depth)}${c.depth ? '↳ ' : ''}${c.name}`}</option>)}
                    </optgroup>
                  );
                })}
              </select>
            </Field>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4">
            <div className="mb-3">
              <p className="text-sm font-bold text-[#101114]">Payment pricing</p>
              <p className="text-xs text-gray-500">Cash is the main price. Leave Card or Bank empty to use the store default. Set the exact KOKO instalment amount.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Cash price (Rs.)" hint="Empty = “Call for price”"><input inputMode="numeric" className={inputCls} value={f.price} onChange={(e) => set({ price: e.target.value })} /></Field>
              <Field label="Card price (Rs.)" hint="Optional exact price"><input inputMode="numeric" className={inputCls} value={f.cardPrice} onChange={(e) => set({ cardPrice: e.target.value })} /></Field>
              <Field label="Bank transfer price (Rs.)" hint="Optional exact price"><input inputMode="numeric" className={inputCls} value={f.bankPrice} onChange={(e) => set({ bankPrice: e.target.value })} /></Field>
              <Field label="KOKO monthly payment (Rs.)" hint="Enter one instalment, e.g. 32,300 × 3"><input inputMode="numeric" className={inputCls} value={f.kokoMonthlyPrice} onChange={(e) => set({ kokoMonthlyPrice: e.target.value })} placeholder="e.g. 32300" /></Field>
              <Field label="Old price (Rs.)" hint="Optional, shows a discount"><input inputMode="numeric" className={inputCls} value={f.oldPrice} onChange={(e) => set({ oldPrice: e.target.value })} /></Field>
              <Field label="Stock">
                <select className={inputCls} value={f.stock} onChange={(e) => set({ stock: e.target.value as StockCode })}>
                  {STOCK_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
            </div>
            {parseRs(f.kokoMonthlyPrice) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F5C542]/40 bg-white px-4 py-3 text-sm">
                <span className="font-semibold text-gray-600">KOKO: 3 monthly payments</span>
                <span className="font-bold text-[#101114]">
                  {fmtRs(parseRs(f.kokoMonthlyPrice)! * 3)}
                  <span className="ml-2 text-[#D71920]">· 3 × {fmtRs(parseRs(f.kokoMonthlyPrice))}</span>
                </span>
              </div>
            )}
          </div>
          <Field label="Warranty" hint="e.g. 01 Year Company Warranty"><input className={inputCls} value={f.warranty} onChange={(e) => set({ warranty: e.target.value })} /></Field>
          <Field label="Key specs (short, separated by commas)" hint="Shown as small chips: Core i5, 8GB RAM, 512GB SSD">
            <input className={inputCls} value={f.keySpecs} onChange={(e) => set({ keySpecs: e.target.value })} />
          </Field>
          <Field label="Details (one per line)" hint="Shown on the product page">
            <textarea className={textareaCls} value={f.highlights} onChange={(e) => set({ highlights: e.target.value })} />
          </Field>

          <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#101114]">Technical Specifications</p>
                <p className="mt-1 text-xs text-gray-500">Add the fields needed for this product category. Empty rows are ignored.</p>
              </div>
              <button type="button" onClick={() => set({ specs: [...f.specs, { key: '', value: '' }] })} className="h-9 rounded-lg border border-[#D71920] bg-white px-3 text-sm font-bold text-[#D71920] hover:bg-red-50">+ Add specification</button>
            </div>
            <details className="mt-4 rounded-xl border border-dashed border-[#D71920]/50 bg-white p-3">
              <summary className="cursor-pointer text-sm font-bold text-[#D71920]">📋 Paste all specifications at once</summary>
              <p className="mt-2 text-xs text-gray-500">Copy the spec table from any website and paste it here. One spec per line — “Processor: Intel Core i5”, “Processor - Intel Core i5” or a copied table row all work.</p>
              <textarea id="spec-paste" className={`${textareaCls} mt-2 min-h-[140px]`} placeholder={'Processor\tIntel Core i5-1335U\nRAM: 8GB DDR4\nStorage - 512GB NVMe SSD'} />
              <div className="mt-2 flex gap-2">
                <button type="button" className="h-9 rounded-lg bg-[#D71920] px-4 text-sm font-bold text-white"
                  onClick={() => {
                    const el = document.getElementById('spec-paste') as HTMLTextAreaElement | null;
                    const lines = (el?.value ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                    const rows: { key: string; value: string }[] = [];
                    for (let i = 0; i < lines.length; i++) {
                      const m = lines[i].match(/^(.{1,60}?)\s*(?:\t+|:\s*|\s[-–—]\s|\s{2,})(.+)$/);
                      if (m) rows.push({ key: m[1].trim(), value: m[2].trim() });
                      else if (lines[i + 1] && lines[i].length <= 40) { rows.push({ key: lines[i], value: lines[i + 1] }); i++; }
                    }
                    if (!rows.length) { ctx.notify('Could not read any specs. Put each spec on its own line.', 'error'); return; }
                    const keep = f.specs.filter((r) => r.key.trim() || r.value.trim());
                    const byKey = new Map(keep.map((r) => [r.key.toLowerCase(), r]));
                    for (const r of rows) byKey.set(r.key.toLowerCase(), r);
                    set({ specs: [...byKey.values()] });
                    if (el) el.value = '';
                    ctx.notify(`Added ${rows.length} specifications`);
                  }}>Add these specs</button>
              </div>
            </details>
            <div className="mt-4 space-y-3">
              {f.specs.length === 0 && (
                <button type="button" onClick={() => set({ specs: [{ key: '', value: '' }] })} className="w-full rounded-xl border-2 border-dashed border-gray-300 bg-white px-4 py-5 text-sm font-semibold text-gray-500 hover:border-[#D71920] hover:text-[#D71920]">Add the first technical specification</button>
              )}
              {f.specs.map((spec, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)_44px]">
                  <input className={inputCls} value={spec.key} placeholder="Field, e.g. Processor" aria-label={`Specification ${index + 1} name`} onChange={(e) => set({ specs: f.specs.map((row, i) => i === index ? { ...row, key: e.target.value } : row) })} />
                  <input className={inputCls} value={spec.value} placeholder="Value, e.g. Intel Core i5-1355U" aria-label={`Specification ${index + 1} value`} onChange={(e) => set({ specs: f.specs.map((row, i) => i === index ? { ...row, value: e.target.value } : row) })} />
                  <button type="button" aria-label={`Remove specification ${index + 1}`} onClick={() => set({ specs: f.specs.filter((_, i) => i !== index) })} className="h-11 rounded-lg border border-gray-300 bg-white text-lg text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600">×</button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-500">Model, availability and warranty are already displayed automatically.</p>
          </div>

          <div>
            <p className="text-sm font-semibold">Photos</p>
            <p className="text-xs text-gray-500">The first photo is the main one. Tap ✕ to remove, ← to make it first.</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {f.images.map((src, i) => (
                <div key={src} className="relative w-24 h-24 rounded-lg border border-gray-200 bg-white overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previews[src] ?? src} alt="" className="w-full h-full object-contain p-1" />
                  <button type="button" aria-label="Remove photo" onClick={() => set({ images: f.images.filter((x) => x !== src) })}
                    className="absolute top-1 right-1 w-7 h-7 rounded-full bg-black/70 text-white text-xs">✕</button>
                  {i > 0 && (
                    <button type="button" aria-label="Make main photo" onClick={() => set({ images: [src, ...f.images.filter((x) => x !== src)] })}
                      className="absolute bottom-1 left-1 h-7 px-2 rounded-full bg-white/90 border text-xs font-bold">←</button>
                  )}
                  {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-[#D71920] px-1.5 text-[10px] font-bold text-white">MAIN</span>}
                </div>
              ))}
              <label className={`w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 grid place-items-center text-center text-xs font-semibold text-gray-500 cursor-pointer hover:border-[#D71920] ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                {uploading ? 'Uploading…' : '+ Add photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => onPhoto(e.target.files)} disabled={!ctx.canSave} />
              </label>
            </div>
          </div>

          <Toggle checked={!f.hidden} onChange={(v) => set({ hidden: !v })} label="Show on website" hint="Turn off to hide this product without deleting it" />

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={publishEditing} disabled={saving || uploading} className="h-11 px-5 rounded-lg bg-[#D71920] text-white text-sm font-bold disabled:opacity-50">{saving ? 'Publishing…' : isNew ? 'Add & publish' : 'Save & publish'}</button>
            <button type="button" onClick={apply} className="h-11 px-5 rounded-lg bg-[#101114] text-white text-sm font-bold">Save draft</button>
            <button type="button" onClick={() => setEditing(null)} className="h-11 px-5 rounded-lg border border-gray-300 text-sm font-semibold">Cancel</button>
            {!isNew && (
              <button type="button" onClick={() => removeProduct(f.slug)} className="h-11 px-5 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50">Delete product</button>
            )}
          </div>
        </Card>
        <SaveBar dirty={true} saving={saving} onSave={publishEditing} onReset={reset} disabled={!ctx.canSave || uploading} />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader title="Products" sub="Add or update products. Select a product to edit its details." onBack={ctx.back} />
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input className={inputCls} placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <button type="button" onClick={startNew} className="h-11 px-5 shrink-0 rounded-lg bg-[#D71920] text-white text-sm font-bold">+ Add new product</button>
      </div>
      <div className="mb-4 flex gap-2 text-sm">
        <button type="button" onClick={() => setShowDeleted(false)} className={`h-9 px-3 rounded-full font-semibold ${!showDeleted ? 'bg-[#101114] text-white' : 'bg-white border border-gray-200'}`}>All products</button>
        <button type="button" onClick={() => setShowDeleted(true)} className={`h-9 px-3 rounded-full font-semibold ${showDeleted ? 'bg-[#101114] text-white' : 'bg-white border border-gray-200'}`}>Deleted ({Object.values(draft.edits).filter((e) => e.deleted).length})</button>
      </div>
      <ul className="grid sm:grid-cols-2 gap-3">
        {list.map((p) => {
          const e = draft.added.find((a) => a.slug === p.slug) ?? draft.edits[p.slug];
          const img = e?.images?.[0] ?? p.image;
          return (
            <li key={p.slug}>
              <button type="button" onClick={() => (showDeleted ? restore(p.slug) : open(p))} title={showDeleted ? 'Tap to restore' : 'Tap to edit'} className="w-full flex gap-3 items-center text-left rounded-xl border border-gray-200 bg-white p-3 hover:border-[#D71920]">
                <span className="relative w-14 h-14 shrink-0 rounded-lg bg-gray-50 overflow-hidden">
                  {img && (img.startsWith('/images/uploads/') ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previews[img] ?? img} alt="" className="w-full h-full object-contain p-1" />
                  ) : (
                    <Image src={img} alt="" fill sizes="56px" className="object-contain p-1" />
                  ))}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug line-clamp-2">{e?.name ?? p.name}</span>
                  <span className="block text-xs text-gray-500">{catName(e?.category ?? p.category)}{p.added && ' · added by you'}{e?.hidden && ' · hidden'}{showDeleted && ' · tap to restore'}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
