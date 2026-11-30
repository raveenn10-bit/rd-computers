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
};

type Status = { authed: boolean; configured: { password: boolean; github: boolean }; deploy: { state: string } | null };

const TILES = [
  { id: 'prices', emoji: '🏷️', title: 'Prices & Stock', si: 'මිල සහ තොග', desc: 'Change prices, discounts, stock and hide items' },
  { id: 'products', emoji: '📦', title: 'Products', si: 'භාණ්ඩ', desc: 'Add new products, photos, specs and warranty' },
  { id: 'home', emoji: '🏠', title: 'Homepage text', si: 'මුල් පිටුව', desc: 'Big headline, top bar messages, Christmas sale' },
  { id: 'info', emoji: '🏪', title: 'Shop details', si: 'ආයතන විස්තර', desc: 'Phone, WhatsApp, email, address, hours, social links' },
  { id: 'payments', emoji: '💳', title: 'Payments', si: 'ගෙවීම් ක්‍රම', desc: 'Turn payment methods on/off and the online fee' },
  { id: 'categories', emoji: '🗂️', title: 'Categories', si: 'කාණ්ඩ', desc: 'Rename or hide menu categories' },
  { id: 'christmas', emoji: '🎄', title: 'Christmas decorations', si: 'නත්තල් සැරසිලි', desc: 'Snow, lights, trees, bells and gifts on/off' },
] as const;
type TileId = (typeof TILES)[number]['id'];

export function AdminApp() {
  const [status, setStatus] = useState<Status | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [data, setData] = useState<{ files: Files; shas: Shas; catalog: CatalogItem[]; categories: CategoryItem[]; canSave: boolean } | null>(null);
  const [view, setView] = useState<TileId | null>(null);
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
    setView(null);
    loadStatus();
  };

  const ctx: AdminCtx | null = useMemo(() => {
    if (!data) return null;
    return {
      files: data.files,
      catalog: data.catalog,
      categories: data.categories,
      canSave: data.canSave,
      back: () => setView(null),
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
  }, [data]);

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#F4F5F7] text-[#101114]">
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image src="/images/rd-logo-stacked.webp" alt="RD Computers" width={640} height={317} className="h-9 w-auto" />
            <span className="hidden sm:inline text-sm font-bold text-gray-500 border-l border-gray-200 pl-3">Admin panel</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="h-10 px-3 whitespace-nowrap rounded-lg border border-gray-300 text-sm font-semibold grid place-items-center hover:bg-gray-50">Website ↗</a>
            {status?.authed && (
              <button type="button" onClick={logout} className="h-10 px-3 whitespace-nowrap rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100">Log out</button>
            )}
          </div>
        </div>
      </header>

      {publishing && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm">
          <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
            Publishing your changes… the website updates in about 2 minutes. You can keep working.
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 py-8 pb-32">
        {!status && <p className="text-gray-500">Loading…</p>}

        {status && !status.configured.password && (
          <SetupNotice />
        )}

        {status && status.configured.password && !status.authed && (
          <form onSubmit={login} className="max-w-sm mx-auto mt-10 rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <h1 className="font-heading font-bold text-2xl">Admin login</h1>
            <p className="text-sm text-gray-500 mt-1">පරිපාලක මුරපදය ඇතුළත් කරන්න</p>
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

        {status?.authed && ctx && !ctx.canSave && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Saving is not connected yet.</strong> You can look around, but changes can’t be published until your web developer adds the
            <code className="mx-1 rounded bg-white px-1">GITHUB_TOKEN</code> setting on Vercel.
          </div>
        )}

        {status?.authed && ctx && view === null && (
          <>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl">What would you like to change?</h1>
            <p className="mt-1 text-gray-600 text-sm">ඔබට වෙනස් කිරීමට අවශ්‍ය දේ තෝරන්න. Changes appear on the website about 2 minutes after you press <strong>Save &amp; publish</strong>.</p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TILES.map((t) => (
                <button key={t.id} type="button" onClick={() => setView(t.id)}
                  className="group text-left rounded-2xl bg-white border border-gray-200 p-5 hover:border-[#D71920] hover:shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]">
                  <span className="text-3xl" aria-hidden>{t.emoji}</span>
                  <span className="mt-3 block font-heading font-bold text-lg group-hover:text-[#D71920]">{t.title}</span>
                  <span className="block text-xs font-semibold text-gray-400">{t.si}</span>
                  <span className="mt-1.5 block text-sm text-gray-600">{t.desc}</span>
                </button>
              ))}
            </div>
            <p className="mt-8 text-xs text-gray-400">Every change is saved with a history, so your web developer can undo anything if needed.</p>
          </>
        )}

        {ctx && view === 'prices' && <PricesStock ctx={ctx} />}
        {ctx && view === 'products' && <ProductsSection ctx={ctx} />}
        {ctx && view === 'home' && <HomepageSection ctx={ctx} />}
        {ctx && view === 'info' && <ShopInfoSection ctx={ctx} />}
        {ctx && view === 'payments' && <PaymentsSection ctx={ctx} />}
        {ctx && view === 'categories' && <CategoriesSection ctx={ctx} />}
        {ctx && view === 'christmas' && <ChristmasSection ctx={ctx} />}
      </main>

      {toast && (
        <div role="status" className={`fixed top-20 left-1/2 -translate-x-1/2 z-[130] max-w-[92vw] rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${toast.tone === 'ok' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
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
