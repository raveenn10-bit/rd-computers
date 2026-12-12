'use client';

import { useEffect, useMemo, useState } from 'react';
import { Boxes, CircleDollarSign, FolderTree, PackageCheck, ShoppingCart, Sparkles, Tags, TrendingUp, Wallet } from 'lucide-react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import { STOCK_FROM_LABEL } from '@/components/admin/ui';

/**
 * Overview built only from real website data (products, prices, stock, categories, settings).
 * Orders are taken on WhatsApp, so there are no sales figures here — nothing is made up.
 */
export function Dashboard({ ctx }: { ctx: AdminCtx }) {
  const { files, catalog, categories } = ctx;
  const [todaySales, setTodaySales] = useState({ orders: 0, revenue: 0, grossProfit: 0, netProfit: 0 });
  const [salesLoading, setSalesLoading] = useState(true);

  useEffect(() => {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    fetch(`/api/admin/sales?from=${today}&to=${today}`, { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((body) => { if (body?.summary) setTodaySales(body.summary); })
      .finally(() => setSalesLoading(false));
  }, []);

  const money = (value: number) => `Rs. ${Math.round(value).toLocaleString('en-LK')}`;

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

  const statIcons = [Boxes, Tags, PackageCheck, CircleDollarSign, FolderTree, Sparkles];
  let statIndex = 0;
  const stat = (label: string, value: number | string, note: string, view?: string) => {
    const Icon = statIcons[statIndex++ % statIcons.length];
    return (
    <button type="button" onClick={() => view && ctx.go(view)} className="group text-left rounded-2xl bg-white border border-gray-200 p-3.5 sm:p-5 hover:border-[#D71920]/40 hover:shadow-[0_18px_40px_-28px_rgba(215,25,32,0.55)] transition">
      <span className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-semibold text-gray-600 leading-tight">{label}</span>
        <span className="w-9 h-9 rounded-xl bg-[#D71920]/8 text-[#D71920] grid place-items-center group-hover:bg-[#D71920] group-hover:text-white transition"><Icon className="w-4 h-4" /></span>
      </span>
      <p className="mt-2 sm:mt-4 font-heading text-2xl sm:text-4xl font-bold tracking-tight text-[#101114]">{value}</p>
      <p className="mt-2 text-xs text-gray-500">{note}</p>
    </button>
    );
  };

  return (
    <div className="max-w-[1180px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs text-gray-500" suppressHydrationWarning>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Colombo' })}</span>
          <h1 className="mt-1 font-heading font-semibold text-[26px] sm:text-4xl tracking-[-0.02em]" suppressHydrationWarning>{greeting()} 👋</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-500">Here is what is happening across RD Computers today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => ctx.go('products', '__new__')} className="h-11 px-5 rounded-xl border border-gray-300 bg-white text-sm font-semibold hover:border-[#101114] transition">+ New Product</button>
          <button type="button" onClick={() => ctx.go('sales')} className="h-11 px-5 rounded-xl bg-[#101114] text-white text-sm font-semibold hover:bg-[#D71920] transition shadow-lg shadow-black/10">Record Sale</button>
        </div>
      </div>

      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div><h2 className="font-heading text-xl font-bold">Today’s Performance</h2><p className="text-xs text-gray-500">Sri Lanka time · based on saved sales records</p></div>
          <button type="button" onClick={() => ctx.go('sales')} className="text-sm font-semibold text-[#D71920]">View records</button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {([
            ['Today Sales', money(todaySales.revenue), `${todaySales.orders} orders`, CircleDollarSign, 'bg-sky-50 text-sky-700'],
            ['Gross Profit', money(todaySales.grossProfit), 'Sales minus product cost', TrendingUp, 'bg-emerald-50 text-emerald-700'],
            ['Net Profit', money(todaySales.netProfit), 'After costs and expenses', Wallet, 'bg-violet-50 text-violet-700'],
            ['Sales Count', String(todaySales.orders), 'Transactions recorded today', ShoppingCart, 'bg-amber-50 text-amber-700'],
          ] as const).map(([label, value, note, Icon, tone]) => (
            <button key={label} type="button" onClick={() => ctx.go('sales')} className="rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg">
              <span className="flex items-center justify-between gap-3"><span className="text-xs sm:text-sm font-semibold text-gray-600 leading-tight">{label}</span><span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span></span>
              <span className="mt-4 block font-heading text-2xl font-bold sm:text-3xl">{salesLoading ? 'Loading…' : value}</span>
              <span className="mt-1 block text-xs text-gray-500">{note}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quick.map((q) => (
          <button key={q.label} type="button" onClick={() => ctx.go(q.view, q.q)} className={`${q.tone} relative overflow-hidden text-left rounded-2xl border border-black/5 px-4 py-4 hover:-translate-y-0.5 hover:shadow-md transition`}>
            <span className="absolute inset-y-0 left-0 w-1 bg-[#D71920]" />
            <span className="flex items-center justify-between text-sm font-semibold text-[#101114]">{q.label}</span>
            <span className="block text-xs text-gray-500 mt-0.5">{q.sub}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-4">
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {stat('Products on website', live.length, `${items.length - live.length} hidden`, 'products')}
            {stat('On sale', onSale.length, 'Have an old price shown', 'prices')}
            {stat('In stock', stock['in-stock'], `${stock['pre-order']} pre-order · ${stock['out-of-stock']} out`, 'prices')}
            {stat('Need a price', noPrice.length, 'Show “Call for price”', 'prices')}
            {stat('Categories', perCat.length, 'With products in the menu', 'categories')}
            {stat('Christmas decor', `${decorOn}/6`, 'Decorations switched on', 'christmas')}
          </div>

          <div className="min-w-0 rounded-2xl bg-white border border-gray-200 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Products by category</h2>
              <span className="text-xs text-gray-500">{live.length} total</span>
            </div>
            <div className="mt-6 h-48 sm:h-56 flex items-end gap-1.5 sm:gap-4" role="img" aria-label="Number of products in each category">
              {perCat.map((c) => (
                <div key={c.name} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2">
                  <span className="text-xs font-semibold text-gray-600">{c.n}</span>
                  <div className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#101114] to-[#D71920] shadow-[0_8px_20px_-12px_rgba(215,25,32,0.8)]" style={{ height: `${(c.n / maxN) * 100}%`, minHeight: 6 }} />
                  <span className="w-full truncate text-center text-[10px] sm:text-xs text-gray-500" title={c.name}>{c.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 xl:block xl:space-y-4">
          <div className="rounded-2xl bg-white border border-gray-200 p-5">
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

          <div className="rounded-2xl bg-white border border-gray-200 p-5">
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
      <p className="mt-6 text-xs text-gray-400">Sales and profit figures use the records saved under Sales & Profit. Product and category figures use the live website catalogue.</p>
    </div>
  );
}

function greeting() {
  const h = Number(new Date().toLocaleString('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Colombo' }));
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
