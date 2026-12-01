'use client';

import { useState } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { SiteFile } from '@/data/admin-types';
import { Card, Field, SaveBar, SectionHeader, Toggle, inputCls, useDraft } from '@/components/admin/ui';

const METHODS = [
  { id: 'cash', label: 'Cash' },
  { id: 'card', label: 'Card (Visa / Mastercard / Amex)' },
  { id: 'bank', label: 'Bank transfer' },
  { id: 'koko', label: 'KOKO (pay in 3)' },
] as const;

export function PaymentsSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<SiteFile>(ctx.files.site);
  const [saving, setSaving] = useState(false);
  const pay = draft.payments ?? {};
  const fee = draft.onlineFeePercent;
  const save = async () => {
    if (!METHODS.some((m) => pay[m.id] !== false)) { ctx.notify('Keep at least one payment method on', 'error'); return; }
    setSaving(true); await ctx.save('site', draft, 'Update payment settings'); setSaving(false);
  };
  return (
    <div>
      <SectionHeader title="Payments" sub="Manage accepted payment methods and the online order fee." onBack={ctx.back} />
      <div className="space-y-6">
        <Card className="space-y-3">
          <h2 className="font-heading font-bold text-lg">Payment methods shown on the website</h2>
          {METHODS.map((m) => (
            <Toggle key={m.id} label={m.label} checked={pay[m.id] !== false} onChange={(v) => setDraft({ ...draft, payments: { ...pay, [m.id]: v } })} />
          ))}
        </Card>
        <Card className="space-y-3">
          <h2 className="font-heading font-bold text-lg">Prices by payment method</h2>
          <p className="text-sm text-gray-500">Product price = Cash price. Enter the extra % for each method (0 = same as cash). Leave empty to hide that row on product pages.</p>
          {(['card', 'bank', 'koko'] as const).map((id) => (
            <Field key={id} label={`${id === 'card' ? 'Card' : id === 'bank' ? 'Bank transfer' : 'KOKO'} price (+%)`}>
              <input type="number" min={0} max={50} step={0.5} className={`${inputCls} max-w-[160px]`} value={draft.priceAdjust?.[id] ?? ''} placeholder="not shown"
                onChange={(e) => setDraft({ ...draft, priceAdjust: { ...(draft.priceAdjust ?? {}), [id]: e.target.value === '' ? null : Math.max(0, Math.min(50, Number(e.target.value))) } })} />
            </Field>
          ))}
        </Card>
        <Card>
          <Field label="Online order fee (%)" hint="Added to orders placed through the website. Currently 3%. Use 0 for no fee.">
            <input type="number" min={0} max={20} step={0.5} className={`${inputCls} max-w-[160px]`} value={fee ?? ''} placeholder="3"
              onChange={(e) => setDraft({ ...draft, onlineFeePercent: e.target.value === '' ? null : Math.max(0, Math.min(20, Number(e.target.value))) })} />
          </Field>
        </Card>
      </div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
