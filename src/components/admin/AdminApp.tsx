'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import type { AdminFileKey, CategoriesFile, ProductsFile, SiteFile } from '@/data/admin-types';
import { PricesStock } from '@/components/admin/sections/PricesStock';
import { ProductsSection } from '@/components/admin/sections/Products';
import { HomepageSection } from '@/components/admin/sections/Homepage';
import { ShopInfoSection } from '@/components/admin/sections/ShopInfo';
import { PaymentsSection } from '@/components/admin/sections/Payments';
import { CategoriesSection } from '@/components/admin/sections/Categories';
import { ChristmasSection } from '@/components/admin/sections/Christmas';
import { Dashboard } from '@/components/admin/sections/Dashboard';
import { CategoryIcon } from '@/components/CategoryIcon';

export type CatalogItem = {
  slug: string; name: string; brand: string; category: string; price: number | null; oldPrice: number | null; stock: string;
  image: string; images: string[]; warranty: string | null; keySpecs: string[]; highlights: string[]; added: boolean;
};
export type CategoryItem = { slug: string; name: string; parent: string | null; count: number };
type Files = { site: SiteFile; products: ProductsFile; categories: CategoriesFile };
type Shas = Record<AdminFileKey, string | null>;

export type AdminCtx = {
  files: Files;
  catalog: CatalogItem[];
  categories: CategoryItem[];
  canSave: boolean;
  save: <K extends AdminFileKey>(key: K, data: Files[K], summary: string) => Promise<boolean>;
  upload: (file: File, name: string) => Promise<string | null>;
  back: () => void;
  notify: (msg: string, tone?: 'ok' | 'error') => void;
  go: (view: string, search?: string) => void;
  search: string;
};

type Status = { authed: boolean; configured: { password: boolean; github: boolean }; deploy: { state: string } | null };

const TILES = [
  { id: 'dashboard', icon: 'LayoutGrid', title: 'Dashboard', desc: 'Overview of your website' },
  { id: 'products', icon: 'Package', title: 'Products', desc: 'Add, edit or delete products and photos' },
  { id: 'prices', icon: 'Tag', title: 'Prices & Stock', desc: 'Change prices, discounts, stock and hide items' },
  { id: 'categories', icon: 'FolderTree', title: 'Categories', desc: 'Add, rename, hide or delete categories' },
  { id: 'home', icon: 'House', title: 'Homepage', desc: 'Headline, top bar messages and Christmas sale' },
  { id: 'info', icon: 'Store', title: 'Shop Details', desc: 'Phone, WhatsApp, address, hours and social links' },
  { id: 'payments', icon: 'CreditCard', title: 'Payments', desc: 'Payment methods and online fee' },
  { id: 'christmas', icon: 'TreePine', title: 'Christmas Decor', desc: 'Snow, lights, trees, bells and gifts' },
] as const;
type TileId = (typeof TILES)[number]['id'];

export function AdminApp() {
  const [status, setStatus] = useState<Status | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [data, setData] = useState<{ files: Files; shas: Shas; catalog: CatalogItem[]; categories: CategoryItem[]; canSave: boolean } | null>(null);
  const [view, setView] = useState<TileId>('dashboard');
  const [search, setSearch] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'error' } | null>(null);
  const [publishing, setPublishing] = useState(false);

  const loadStatus = useCallback(async () => {
    const s = (await fetch('/api/admin/status', { cache: 'no-store' }).then((r) => r.json()).catch(() => null)) as Status | null;
    setStatus(s ?? { authed: false, configured: { password: false, github: false }, deploy: null });
    return s;
  }, []);

  const loadContent = useCallback(async () => {
    const r = await fetch('/api/admin/content', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    const files = {} as Files;
    const shas = {} as Shas;
    for (const k of Object.keys(j.files) as AdminFileKey[]) {
      (files as Record<string, unknown>)[k] = j.files[k].data;
      shas[k] = j.files[k].sha;
    }
    setData({ files, shas, catalog: j.catalog, categories: j.categories, canSave: j.canSave });
  }, []);

  useEffect(() => {
    loadStatus().then((s) => { if (s?.authed) loadContent(); });
  }, [loadStatus, loadContent]);

  // After a save, watch the deployment until it is live.
  useEffect(() => {
    if (!publishing) return;
    const t = setInterval(async () => {
      const s = await loadStatus();
      if (s?.deploy?.state === 'success') { setPublishing(false); notify('Your changes are now live on the website ✓'); }
      if (s?.deploy?.state === 'failure' || s?.deploy?.state === 'error') { setPublishing(false); notify('Publishing failed. Please contact your web developer.', 'error'); }
    }, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publishing, loadStatus]);

  const notify = (msg: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 5000);
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    setLoggingIn(false);
    if (r.ok) { setPassword(''); await loadStatus(); await loadContent(); }
    else setLoginError((await r.json().catch(() => ({}))).error ?? 'Could not log in');
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setData(null);
    setView('dashboard');
    loadStatus();
  };

  const ctx: AdminCtx | null = useMemo(() => {
    if (!data) return null;
    return {
      files: data.files,
      catalog: data.catalog,
      categories: data.categories,
      canSave: data.canSave,
      back: () => setView('dashboard'),
      go: (v: string, q?: string) => { setSearch(q ?? ''); setView(v as TileId); window.scrollTo(0, 0); },
      search,
      notify,
      save: async (key, value, summary) => {
        const r = await fetch('/api/admin/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: key, data: value, sha: data.shas[key], summary }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { notify(j.error ?? 'Could not save', 'error'); if (r.status === 401) loadStatus(); return false; }
        setData((d) => (d ? { ...d, files: { ...d.files, [key]: value }, shas: { ...d.shas, [key]: j.sha } } : d));
        setPublishing(true);
        notify('Saved ✓ The website will update in about 2 minutes.');
        return true;
      },
      upload: async (file, name) => {
        const { resizeImage } = await import('@/components/admin/ui');
        const blob = await resizeImage(file);
        const fd = new FormData();
        fd.append('file', new File([blob], 'photo.webp', { type: blob.type || 'image/webp' }));
        fd.append('name', name);
        const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { notify(j.error ?? 'Upload failed', 'error'); return null; }
        setPublishing(true);
        return j.url as string;
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, search]);

  const authedReady = Boolean(status?.authed && ctx);

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto text-[#101114] bg-[#f3f4f6]">
      <div className="mx-auto max-w-[1500px] p-0 lg:p-5">
        <div className="min-h-screen lg:min-h-[calc(100vh-40px)] lg:rounded-[26px] lg:bg-white lg:border lg:border-gray-200 lg:shadow-[0_24px_70px_-38px_rgba(16,17,20,0.45)] lg:grid lg:grid-cols-[270px_1fr] overflow-hidden">
          {/* Sidebar */}
          <aside className={`${authedReady ? '' : 'lg:hidden'} ${navOpen ? 'fixed inset-0 z-[140] bg-black/40 lg:static lg:bg-transparent' : 'hidden lg:block'}`} onClick={(e) => e.target === e.currentTarget && setNavOpen(false)}>
            <div className="h-full w-[270px] lg:w-auto bg-white border-r border-gray-100 p-5 flex flex-col">
              <div className="flex items-center gap-3 px-2 py-1">
                <Image src="/images/rd-logo-stacked.webp" alt="RD Computers" width={640} height={317} className="h-10 w-auto" />
                <span className="rounded-full bg-[#D71920]/10 px-2.5 py-1 text-[10px] font-bold text-[#D71920] uppercase tracking-[0.16em]">Admin</span>
              </div>
              <p className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Workspace</p>
              <nav className="mt-3 space-y-1.5" aria-label="Admin sections">
                {TILES.map((t) => {
                  const active = view === t.id;
                  return (
                    <button key={t.id} type="button" onClick={() => { ctx?.go(t.id); setNavOpen(false); }}
                      className={`w-full flex items-center gap-3 h-11 px-3.5 rounded-xl text-sm font-semibold transition ${active ? 'bg-[#101114] text-white shadow-lg shadow-black/10' : 'text-gray-600 hover:bg-gray-100 hover:text-[#101114]'}`}>
                      <CategoryIcon name={t.icon} className="w-[18px] h-[18px]" /> {t.title}
                      {t.id === 'products' && ctx && <span className={`ml-auto text-xs ${active ? 'text-white/70' : 'text-gray-400'}`}>{ctx.catalog.length}</span>}
                    </button>
                  );
                })}
              </nav>
              <div className="mt-auto pt-6 space-y-2">
                <button type="button" onClick={() => { ctx?.go('products', '__new__'); setNavOpen(false); }} className="w-full h-11 rounded-xl bg-[#D71920] text-white text-sm font-semibold hover:bg-[#B01218] transition shadow-lg shadow-red-900/10">+ Add Product</button>
                <a href="/" target="_blank" rel="noopener noreferrer" className="block text-center text-sm font-semibold text-gray-500 hover:text-[#101114] py-2">View website ↗</a>
                <button type="button" onClick={logout} className="w-full text-sm font-semibold text-gray-500 hover:text-red-600 py-2">Log out</button>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            {/* Top bar */}
            <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-gray-100">
              <div className="px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center gap-3">
                {authedReady && (
                  <button type="button" onClick={() => setNavOpen(true)} className="lg:hidden w-10 h-10 rounded-lg border border-gray-200 grid place-items-center" aria-label="Open menu">☰</button>
                )}
                <Image src="/images/rd-logo-stacked.webp" alt="RD Computers" width={640} height={317} className={`h-8 w-auto ${authedReady ? 'lg:hidden' : ''}`} />
                {authedReady && (
                  <form className="ml-auto flex-1 max-w-sm" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q') as string; ctx?.go('products', q); }}>
                    <input name="q" placeholder="Search products…" aria-label="Search products"
                      className="w-full h-11 px-4 rounded-full bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#D71920]/30" />
                  </form>
                )}
                {authedReady && (
                  <div className="hidden sm:flex items-center gap-2 pl-2">
                    <span className="w-10 h-10 rounded-full bg-[#D71920] text-white grid place-items-center font-bold">A</span>
                    <span className="leading-tight"><span className="block text-sm font-semibold">Admin</span><span className="block text-xs text-gray-500">RD Computers</span></span>
                  </div>
                )}
              </div>
              {publishing && (
                <div className="bg-amber-50 border-y border-amber-200 text-amber-900 text-sm px-4 sm:px-8 py-2.5 flex items-center gap-2">
                  <span className="inline-block w-3 h-3 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
                  Publishing your changes… the website updates in about 2 minutes. You can keep working.
                </div>
              )}
            </header>

            <main className="px-4 sm:px-6 lg:px-8 py-6 pb-32">
              {!status && <p className="text-gray-500">Loading…</p>}
              {status && !status.configured.password && <SetupNotice />}

              {status && status.configured.password && !status.authed && (
                <form onSubmit={login} className="max-w-sm mx-auto mt-10 rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
                  <h1 className="font-heading font-bold text-2xl">Admin login</h1>
                  <p className="text-sm text-gray-500 mt-1">Enter your administrator password to continue.</p>
                  <label className="block mt-6 text-sm font-semibold" htmlFor="pw">Password</label>
                  <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full h-12 px-3 rounded-lg border border-gray-300 text-base focus:outline-none focus:ring-2 focus:ring-[#D71920]/40" autoFocus />
                  {loginError && <p className="mt-2 text-sm text-red-600" role="alert">{loginError}</p>}
                  <button type="submit" disabled={!password || loggingIn} className="mt-5 w-full h-12 rounded-lg bg-[#D71920] text-white font-bold disabled:opacity-50">
                    {loggingIn ? 'Checking…' : 'Log in'}
                  </button>
                </form>
              )}

              {status?.authed && !ctx && <p className="text-gray-500">Loading your website data…</p>}

              {authedReady && ctx && !ctx.canSave && (
                <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                  <strong>Saving is not connected yet.</strong> You can look around, but changes can’t be published until the
                  <code className="mx-1 rounded bg-white px-1">GITHUB_TOKEN</code> setting is added on Vercel.
                </div>
              )}

              {ctx && view === 'dashboard' && <Dashboard ctx={ctx} />}
              {ctx && view === 'prices' && <PricesStock ctx={ctx} />}
              {ctx && view === 'products' && <ProductsSection key={ctx.search} ctx={ctx} />}
              {ctx && view === 'home' && <HomepageSection ctx={ctx} />}
              {ctx && view === 'info' && <ShopInfoSection ctx={ctx} />}
              {ctx && view === 'payments' && <PaymentsSection ctx={ctx} />}
              {ctx && view === 'categories' && <CategoriesSection ctx={ctx} />}
              {ctx && view === 'christmas' && <ChristmasSection ctx={ctx} />}
            </main>
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className={`fixed top-20 left-1/2 -translate-x-1/2 z-[150] max-w-[92vw] rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${toast.tone === 'ok' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

function SetupNotice() {
  return (
    <div className="max-w-xl mx-auto mt-6 rounded-2xl bg-white border border-gray-200 p-6">
      <h1 className="font-heading font-bold text-2xl">Admin panel setup</h1>
      <p className="mt-2 text-sm text-gray-600">The admin panel is installed but not switched on yet. In Vercel → Project → Settings → Environment Variables, add:</p>
      <ul className="mt-4 space-y-2 text-sm">
        <li><code className="rounded bg-gray-100 px-1.5 py-0.5">ADMIN_PASSWORD</code> — the password for this page (at least 8 characters)</li>
        <li><code className="rounded bg-gray-100 px-1.5 py-0.5">GITHUB_TOKEN</code> — a GitHub fine-grained token with “Contents: Read and write” on the website repository</li>
      </ul>
      <p className="mt-4 text-sm text-gray-600">Then redeploy the site once. After that, log in here with the password.</p>
    </div>
  );
}
