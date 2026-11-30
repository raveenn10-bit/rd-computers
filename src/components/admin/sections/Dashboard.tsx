'use client';

import { useMemo } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import { STOCK_FROM_LABEL } from '@/components/admin/ui';

/**
 * Overview built only from real website data (products, prices, stock, categories, settings).
 * Orders are taken on WhatsApp, so there are no sales figures here — nothing is made up.
 */
export function Dashboard({ ctx }: { ctx: AdminCtx }) {
  const { files, catalog, categories } = ctx;

  const items = useMemo(() => {
    const edits = files.products.edits;
    const base = catalog.filter((p) => !p.added).map((p) => {
      const e = edits[p.slug] ?? {};
      return {
        slug: p.slug, name: e.name ?? p.name, category: e.category ?? p.category,
        price: e.price !== undefined ? e.price : p.price,
        oldPrice: e.oldPrice !== undefined ? e.oldPrice : p.oldPrice,
        stock: e.stock ?? STOCK_FROM_LABEL[p.stock] ?? 'ask',
        hidden: Boolean(e.hidden), deleted: Boolean(e.deleted),
      };
    });
    const added = files.products.added.map((a) => ({
      slug: a.slug, name: a.name, category: a.category, price: a.price, oldPrice: a.oldPrice ?? null,
      stock: a.stock ?? 'ask', hidden: Boolean(a.hidden), deleted: false,
    }));
    return [...base, ...added].filter((p) => !p.deleted);
  }, [files.products, catalog]);

  const live = items.filter((p) => !p.hidden);
  const onSale = live.filter((p) => p.price && p.oldPrice && p.oldPrice > p.price);
  const noPrice = live.filter((p) => !p.price);
  const stock = {
    'in-stock': live.filter((p) => p.stock === 'in-stock').length,
    'pre-order': live.filter((p) => p.stock === 'pre-order').length,
    'out-of-stock': live.filter((p) => p.stock === 'out-of-stock').length,
    ask: live.filter((p) => p.stock === 'ask').length,
  };

  const topOf = (slug: string) => {
    let cur: string | null = slug;
    let last = slug;
    while (cur) { last = cur; cur = categories.find((c) => c.slug === cur)?.parent ?? null; }
    return last;
  };
  const perCat = categories
    .filter((c) => !c.parent)
    .map((c) => ({ name: c.name, n: live.filter((p) => topOf(p.category) === c.slug).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n);
  const maxN = Math.max(1, ...perCat.map((c) => c.n));

  const decor = files.site.christmas ?? {};
  const decorOn = ['snow', 'lights', 'trees', 'bells', 'gifts', 'bokeh'].filter((k) => decor[k as keyof typeof decor] !== false).length;

  const quick = [
    { label: 'Add a product', sub: 'New item with photos and price', view: 'products', q: '__new__', tone: 'bg-sky-50' },
    { label: 'Update prices', sub: 'Prices, discounts and stock', view: 'prices', tone: 'bg-amber-50' },
    { label: 'Top bar messages', sub: 'The thin bar at the top', view: 'home', tone: 'bg-emerald-50' },
    { label: 'Christmas decor', sub: 'Snow, lights, trees on/off', view: 'christmas', tone: 'bg-violet-50' },
  ];

  const stat = (label: string, value: number | string, note: string, view?: string) => (
    <button type="button" onClick={() => view && ctx.go(view)} className="text-left rounded-2xl bg-white border border-gray-100 p-5 hover:border-gray-300 transition">
      <p className="text-sm font-semibold text-gray-700">{label}</p>
      <p className="mt-3 font-heading text-4xl font-semibold tracking-tight">{value}</p>
      <p className="mt-2 text-xs text-gray-500">{note}</p>
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl">Dashboard</h1>
          <p className="mt-1 text-gray-500">Welcome back! Here’s what’s on your website today. · ආයුබෝවන්!</p>
        </div>
        <button type="button" onClick={() => ctx.go('products', '__new__')} className="h-11 px-5 rounded-full bg-[#101114] text-white text-sm font-semibold hover:bg-[#D71920]">+ New product</button>
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quick.map((q) => (
          <button key={q.label} type="button" onClick={() => ctx.go(q.view, q.q)} className={`${q.tone} text-left rounded-xl px-4 py-3 hover:brightness-95 transition`}>
            <span className="flex items-center justify-between text-sm font-semibold">{q.label} <span aria-hidden>↗</span></span>
            <span className="block text-xs text-gray-500 mt-0.5">{q.sub}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid xl:grid-cols-[1fr_320px] gap-4">
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {stat('Products on website', live.length, `${items.length - live.length} hidden`, 'products')}
            {stat('On sale', onSale.length, 'Have an old price shown', 'prices')}
            {stat('In stock', stock['in-stock'], `${stock['pre-order']} pre-order · ${stock['out-of-stock']} out`, 'prices')}
            {stat('Need a price', noPrice.length, 'Show “Call for price”', 'prices')}
            {stat('Categories', perCat.length, 'With products in the menu', 'categories')}
            {stat('Christmas decor', `${decorOn}/6`, 'Decorations switched on', 'christmas')}
          </div>

          <div className="rounded-2xl bg-white border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Products by category</h2>
              <span className="text-xs text-gray-500">{live.length} total</span>
            </div>
            <div className="mt-6 h-56 flex items-end gap-2 sm:gap-4" role="img" aria-label="Number of products in each category">
              {perCat.map((c) => (
                <div key={c.name} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2">
                  <span className="text-xs font-semibold text-gray-600">{c.n}</span>
                  <div className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#ffe6a8]/40 to-[#FFC94D]" style={{ height: `${(c.n / maxN) * 100}%`, minHeight: 6 }} />
                  <span className="w-full truncate text-center text-[10px] sm:text-xs text-gray-500" title={c.name}>{c.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-gray-100 p-5">
            <h2 className="font-semibold">Stock overview</h2>
            <ul className="mt-4 space-y-3">
              {([
                ['In stock', stock['in-stock'], 'bg-emerald-500'],
                ['Pre-order', stock['pre-order'], 'bg-sky-500'],
                ['Ask for availability', stock.ask, 'bg-amber-500'],
                ['Out of stock', stock['out-of-stock'], 'bg-gray-400'],
              ] as const).map(([label, n, color]) => (
                <li key={label}>
                  <div className="flex justify-between text-sm"><span>{label}</span><span className="font-semibold">{n}</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-gray-100"><div className={`h-2 rounded-full ${color}`} style={{ width: `${live.length ? (n / live.length) * 100 : 0}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-gray-100 p-5">
            <h2 className="font-semibold">Active offers</h2>
            <ul className="mt-3 divide-y divide-gray-100">
              {onSale.slice(0, 5).map((p) => (
                <li key={p.slug} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium truncate">{p.name}</span>
                    <span className="block text-xs text-gray-500">Rs. {p.price?.toLocaleString('en-LK')} <s className="ml-1">Rs. {p.oldPrice?.toLocaleString('en-LK')}</s></span>
                  </span>
                  <span className="shrink-0 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1">
                    -{Math.round((1 - (p.price ?? 0) / (p.oldPrice ?? 1)) * 100)}%
                  </span>
                </li>
              ))}
              {!onSale.length && <li className="py-3 text-sm text-gray-500">No discounts right now.</li>}
            </ul>
            {onSale.length > 5 && <button type="button" onClick={() => ctx.go('prices')} className="mt-2 text-sm font-semibold text-[#D71920]">See all {onSale.length} →</button>}
          </div>
        </div>
      </div>
      <p className="mt-6 text-xs text-gray-400">Orders come in on WhatsApp, so this page shows your products and settings rather than sales figures.</p>
    </div>
  );
}
