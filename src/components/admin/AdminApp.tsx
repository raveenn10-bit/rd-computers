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
import { SalesSection } from '@/components/admin/sections/Sales';
import { CategoryIcon } from '@/components/CategoryIcon';

export type CatalogItem = {
  slug: string; name: string; brand: string; category: string; price: number | null; oldPrice: number | null;
  cardPrice: number | null; bankPrice: number | null; kokoMonthlyPrice: number | null; kokoFeePercent: number | null; stock: string;
  image: string; images: string[]; warranty: string | null; keySpecs: string[]; specs: Record<string, string>; highlights: string[]; added: boolean;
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

type Status = { authed: boolean; configured: { password: boolean; github: boolean; cloudflare: boolean }; deploy: { state: string } | null };

const TILES = [
  { id: 'dashboard', icon: 'LayoutGrid', title: 'Dashboard', desc: 'Overview of your website' },
  { id: 'products', icon: 'Package', title: 'Products', desc: 'Add, edit or delete products and photos' },
  { id: 'sales', icon: 'ChartNoAxesCombined', title: 'Sales & Profit', desc: 'Daily sales, expenses and profit records' },
  { id: 'prices', icon: 'Tag', title: 'Prices & Stock', desc: 'Change prices, discounts, stock and hide items' },
  { id: 'categories', icon: 'FolderTree', title: 'Categories', desc: 'Add, rename, hide or delete categories' },
  { id: 'home', icon: 'House', title: 'Homepage', desc: 'Headline, top bar messages and Christmas sale' },
  { id: 'info', icon: 'Store', title: 'Shop Details', desc: 'Phone, WhatsApp, address, hours and social links' },
  { id: 'payments', icon: 'CreditCard', title: 'Payments', desc: 'Payment methods and online fee' },
  { id: 'christmas', icon: 'TreePine', title: 'Christmas Decor', desc: 'Snow, lights, trees, bells and gifts' },
  { id: 'security', icon: 'LockKeyhole', title: 'Security', desc: 'Change the administrator password' },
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
    setStatus(s ?? { authed: false, configured: { password: false, github: false, cloudflare: false }, deploy: null });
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
        setPublishing(false);
        notify('Website updated live ✓');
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
        notify('Photo uploaded to Cloudflare storage ✓');
        return j.url as string;
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, search]);

  const authedReady = Boolean(status?.authed && ctx);

  // Admin always uses the light theme, even when the website is in dark mode.
  useEffect(() => {
    const root = document.documentElement;
    const was = root.classList.contains('dark');
    root.classList.remove('dark');
    root.classList.add('admin-light');
    return () => { root.classList.remove('admin-light'); if (was) root.classList.add('dark'); };
  }, []);

  return (
    <div data-lenis-prevent className="admin-selvo fixed inset-0 z-[100] overflow-y-auto text-[#101114] bg-[#EEF0EB]">
      <div className="mx-auto max-w-[1500px] p-0 lg:p-5">
        <div className="min-h-screen lg:min-h-[calc(100vh-40px)] lg:grid lg:grid-cols-[240px_1fr] lg:gap-4">
          {/* Sidebar */}
          <aside className={`${authedReady ? '' : 'lg:hidden'} ${navOpen ? 'fixed inset-0 z-[140] bg-black/40 lg:static lg:bg-transparent' : 'hidden lg:block'}`} onClick={(e) => e.target === e.currentTarget && setNavOpen(false)}>
            <div className="h-full lg:h-[calc(100vh-40px)] lg:sticky lg:top-5 w-[250px] lg:w-auto bg-white lg:rounded-[22px] lg:border lg:border-[#E4E7E1] lg:shadow-[0_10px_40px_-30px_rgba(16,17,20,0.35)] p-4 flex flex-col overflow-y-auto">
              <div className="flex items-center gap-3 px-2 py-1">
                <Image src="/images/rd-logo-stacked.webp" alt="RD Computers" width={640} height={317} className="h-8 w-auto" />
                <span className="rounded-full bg-[#D71920]/10 px-2.5 py-1 text-[10px] font-bold text-[#D71920] uppercase tracking-[0.16em]">Admin</span>
              </div>
              <p className="mt-6 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">Workspace</p>
              <nav className="mt-2 space-y-0.5" aria-label="Admin sections">
                {TILES.map((t) => {
                  const active = view === t.id;
                  return (
                    <button key={t.id} type="button" onClick={() => { ctx?.go(t.id); setNavOpen(false); }}
                      className={`w-full flex items-center gap-2.5 h-9 px-3 rounded-[10px] text-[13px] font-medium transition-all duration-200 ${active ? 'bg-[#101114] text-white shadow-md shadow-black/15' : 'text-gray-600 hover:bg-[#F1F3EF] hover:text-[#101114]'}`}>
                      <CategoryIcon name={t.icon} className="w-4 h-4" /> {t.title}
                      {t.id === 'products' && ctx && <span className={`ml-auto text-xs ${active ? 'text-white/70' : 'text-gray-400'}`}>{ctx.catalog.length}</span>}
                    </button>
                  );
                })}
              </nav>
              <div className="mt-auto pt-6 space-y-2">
                <button type="button" onClick={() => { ctx?.go('products', '__new__'); setNavOpen(false); }} className="w-full h-10 rounded-full bg-[#101114] text-white text-sm font-semibold hover:bg-black transition shadow-md shadow-black/15">+ Add Product</button>
                <a href="/" target="_blank" rel="noopener noreferrer" className="block text-center text-sm font-semibold text-gray-500 hover:text-[#101114] py-2">View website ↗</a>
                <button type="button" onClick={logout} className="w-full text-sm font-semibold text-gray-500 hover:text-red-600 py-2">Log out</button>
              </div>
            </div>
          </aside>

          <div className="min-w-0 lg:rounded-[22px] lg:bg-[#F7F8F5] lg:border lg:border-[#E4E7E1] lg:shadow-[0_10px_40px_-30px_rgba(16,17,20,0.35)] lg:overflow-hidden">
            {/* Top bar */}
            <header className="sticky top-0 z-20 bg-[#F7F8F5]/85 backdrop-blur-xl border-b border-[#E4E7E1]">
              <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3">
                {authedReady && (
                  <button type="button" onClick={() => setNavOpen(true)} className="lg:hidden w-10 h-10 rounded-lg border border-gray-200 grid place-items-center" aria-label="Open menu">☰</button>
                )}
                <Image src="/images/rd-logo-stacked.webp" alt="RD Computers" width={640} height={317} className={`h-8 w-auto ${authedReady ? 'lg:hidden' : ''}`} />
                {authedReady && (
                  <form className="ml-auto flex-1 max-w-sm" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q') as string; ctx?.go('products', q); }}>
                    <input name="q" placeholder="Search products…" aria-label="Search products"
                      className="w-full h-9 px-4 rounded-full bg-white border border-[#E4E7E1] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#9BE5B8]" />
                  </form>
                )}
                {authedReady && (
                  <div className="hidden sm:flex items-center gap-2 pl-2">
                    <span className="w-9 h-9 rounded-full bg-[#C9F2D8] text-[#0F5132] grid place-items-center text-sm font-bold ring-2 ring-white">A</span>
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

            <main key={view} className="admin-fade px-4 sm:px-6 lg:px-8 py-6 pb-32">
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
                  <strong>Cloudflare storage is not connected yet.</strong> Add the
                  <code className="mx-1 rounded bg-white px-1">CLOUDFLARE_API_URL</code> and
                  <code className="mx-1 rounded bg-white px-1">CLOUDFLARE_API_SECRET</code> settings on Vercel.
                </div>
              )}

              {ctx && view === 'dashboard' && <Dashboard ctx={ctx} />}
              {ctx && view === 'prices' && <PricesStock ctx={ctx} />}
              {ctx && view === 'sales' && <SalesSection ctx={ctx} />}
              {ctx && view === 'products' && <ProductsSection key={ctx.search} ctx={ctx} />}
              {ctx && view === 'home' && <HomepageSection ctx={ctx} />}
              {ctx && view === 'info' && <ShopInfoSection ctx={ctx} />}
              {ctx && view === 'payments' && <PaymentsSection ctx={ctx} />}
              {ctx && view === 'categories' && <CategoriesSection ctx={ctx} />}
              {ctx && view === 'christmas' && <ChristmasSection ctx={ctx} />}
              {ctx && view === 'security' && <PasswordSection ctx={ctx} />}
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

function PasswordSection({ ctx }: { ctx: AdminCtx }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    setSaving(true);
    const response = await fetch('/api/admin/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(body.error ?? 'Could not change the password');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    ctx.notify('Administrator password changed securely ✓');
  };

  return (
    <section className="max-w-2xl">
      <button type="button" onClick={ctx.back} className="mb-5 text-sm font-semibold text-gray-500 hover:text-[#101114]">Back to dashboard</button>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#D71920]/10 text-[#D71920]">
            <CategoryIcon name="LockKeyhole" className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">Change admin password</h1>
            <p className="mt-1 text-sm leading-6 text-gray-500">Your password is securely hashed before it is stored. Use at least 8 characters.</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-5">
          <label className="block text-sm font-semibold">
            Current password
            <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-gray-300 px-4 text-base focus:outline-none focus:ring-2 focus:ring-[#D71920]/30" required />
          </label>
          <label className="block text-sm font-semibold">
            New password
            <input type="password" autoComplete="new-password" minLength={8} maxLength={128} value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-gray-300 px-4 text-base focus:outline-none focus:ring-2 focus:ring-[#D71920]/30" required />
          </label>
          <label className="block text-sm font-semibold">
            Confirm new password
            <input type="password" autoComplete="new-password" minLength={8} maxLength={128} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-gray-300 px-4 text-base focus:outline-none focus:ring-2 focus:ring-[#D71920]/30" required />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={saving || !currentPassword || !newPassword || !confirmPassword}
            className="h-12 rounded-xl bg-[#D71920] px-6 text-sm font-bold text-white transition hover:bg-[#B01218] disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? 'Changing password…' : 'Change password'}
          </button>
        </form>
      </div>
    </section>
  );
}

function SetupNotice() {
  return (
    <div className="max-w-xl mx-auto mt-6 rounded-2xl bg-white border border-gray-200 p-6">
      <h1 className="font-heading font-bold text-2xl">Admin panel setup</h1>
      <p className="mt-2 text-sm text-gray-600">The admin panel needs its server settings. Add the administrator password and Cloudflare backend variables in Vercel, then redeploy once.</p>
    </div>
  );
}
