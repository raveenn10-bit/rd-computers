'use client';

import { useEffect, useState, type ReactNode } from 'react';

/** Small, consistent building blocks for the admin panel. */

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-[#101114]">{label}</span>
      {hint && <span className="block text-xs text-gray-500 mt-0.5">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export const inputCls =
  'w-full h-11 px-3 rounded-lg border border-gray-300 bg-white text-[15px] text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#D71920]/40 focus:border-[#D71920]';
export const textareaCls =
  'w-full min-h-[96px] px-3 py-2 rounded-lg border border-gray-300 bg-white text-[15px] text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#D71920]/40 focus:border-[#D71920]';

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left hover:border-gray-300"
    >
      <span>
        <span className="block text-sm font-semibold text-[#101114]">{label}</span>
        {hint && <span className="block text-xs text-gray-500 mt-0.5">{hint}</span>}
      </span>
      <span className={`relative shrink-0 w-12 h-7 rounded-full transition ${checked ? 'bg-[#34C77B]' : 'bg-gray-300'}`}>
        <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

export function SaveBar({ dirty, saving, onSave, onReset, disabled }: { dirty: boolean; saving: boolean; onSave: () => void; onReset: () => void; disabled?: boolean }) {
  if (!dirty && !saving) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[120] border-t border-gray-200 bg-white/95 backdrop-blur px-4 py-3 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.25)]">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#101114]">You have unsaved changes</p>
        <div className="flex gap-2">
          <button type="button" onClick={onReset} disabled={saving} className="h-10 px-4 rounded-full border border-[#E4E7E1] bg-white text-sm font-medium hover:bg-[#F1F3EF] disabled:opacity-50">
            Undo
          </button>
          <button type="button" onClick={onSave} disabled={saving || disabled} className="h-10 px-5 rounded-full bg-[#101114] text-white text-sm font-semibold hover:bg-black disabled:opacity-50">
            {saving ? 'Saving…' : 'Save & publish'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SectionHeader({ title, sub, onBack }: { title: string; sub?: string; onBack: () => void }) {
  return (
    <div className="mb-6">
      <button type="button" onClick={onBack} className="text-xs font-medium text-gray-500 hover:text-[#101114]">← Workspace / <span className="text-[#101114]">Dashboard</span></button>
      <h1 className="mt-2 font-heading font-semibold tracking-[-0.02em] text-2xl sm:text-[28px] text-[#101114]">{title}</h1>
      {sub && <p className="mt-1 text-sm text-gray-600">{sub}</p>}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[18px] border border-[#E4E7E1] bg-white p-4 sm:p-6 shadow-[0_8px_30px_-26px_rgba(16,17,20,0.4)] ${className}`}>{children}</div>;
}

export const STOCK_OPTIONS = [
  { value: 'in-stock', label: 'In stock' },
  { value: 'pre-order', label: 'Pre-order (1 day)' },
  { value: 'out-of-stock', label: 'Out of stock' },
  { value: 'ask', label: 'Ask for availability' },
] as const;

export const STOCK_FROM_LABEL: Record<string, string> = {
  'In Stock': 'in-stock', 'Pre-Order': 'pre-order', 'Out of Stock': 'out-of-stock', 'Ask for Availability': 'ask',
};

/** Resize a photo in the browser to max 1600px WebP before upload (keeps uploads small and fast). */
export async function resizeImage(file: File, max = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.88));
  return blob ?? file;
}


/** Local editable copy of a saved value, with dirty tracking and undo. */
export function useDraft<T>(saved: T) {
  const [draft, setDraft] = useState<T>(() => structuredClone(saved));
  useEffect(() => setDraft(structuredClone(saved)), [saved]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  return { draft, setDraft, dirty, reset: () => setDraft(structuredClone(saved)) };
}

/** Parse a Rs. amount typed by a person ("189,000", "Rs 189000") → number | null. */
export function parseRs(v: string): number | null {
  const n = Number(v.replace(/[^0-9.]/g, ''));
  return v.trim() === '' || !Number.isFinite(n) || n <= 0 ? null : Math.round(n);
}
export const fmtRs = (n: number | null | undefined) => (n ? n.toLocaleString('en-LK') : '');
