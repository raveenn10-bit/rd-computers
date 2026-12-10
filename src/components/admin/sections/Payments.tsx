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
  const settings = draft.paymentSettings ?? {};
  const updateSettings = (patch: NonNullable<SiteFile['paymentSettings']>) =>
    setDraft({ ...draft, paymentSettings: { ...settings, ...patch } });

  const save = async () => {
    if (!METHODS.some((m) => pay[m.id] !== false)) {
      ctx.notify('Keep at least one payment method on', 'error');
      return;
    }
    setSaving(true);
    await ctx.save('site', draft, 'Update checkout and payment settings');
    setSaving(false);
  };

  return (
    <div>
      <SectionHeader title="Payments" sub="Manage checkout methods, bank details, advance payments and future gateway links." onBack={ctx.back} />
      <div className="space-y-6">
        <Card className="space-y-3">
          <h2 className="font-heading font-bold text-lg">Payment methods shown on the website</h2>
          {METHODS.map((m) => (
            <Toggle key={m.id} label={m.label} checked={pay[m.id] !== false}
              onChange={(v) => setDraft({ ...draft, payments: { ...pay, [m.id]: v } })} />
          ))}
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="font-heading font-bold text-lg">Cash & advance payment</h2>
            <p className="mt-1 text-sm text-gray-500">Customers can choose full cash payment or reserve the order with an advance.</p>
          </div>
          <Field label="Default advance payment (%)" hint="The checkout calculates this amount automatically.">
            <input type="number" min={1} max={100} step={1} className={`${inputCls} max-w-[180px]`}
              value={settings.cashAdvancePercent ?? 20}
              onChange={(e) => updateSettings({ cashAdvancePercent: Math.max(1, Math.min(100, Number(e.target.value) || 20)) })} />
          </Field>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="font-heading font-bold text-lg">Bank transfer details</h2>
            <p className="mt-1 text-sm text-gray-500">These details appear only after the customer selects Bank Transfer.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Bank name"><input className={inputCls} value={settings.bankName ?? ''} onChange={(e) => updateSettings({ bankName: e.target.value })} placeholder="e.g. Commercial Bank" /></Field>
            <Field label="Branch"><input className={inputCls} value={settings.bankBranch ?? ''} onChange={(e) => updateSettings({ bankBranch: e.target.value })} placeholder="e.g. Minuwangoda" /></Field>
            <Field label="Account name"><input className={inputCls} value={settings.bankAccountName ?? ''} onChange={(e) => updateSettings({ bankAccountName: e.target.value })} placeholder="RD Computer Services" /></Field>
            <Field label="Account number"><input inputMode="numeric" className={inputCls} value={settings.bankAccountNumber ?? ''} onChange={(e) => updateSettings({ bankAccountNumber: e.target.value })} placeholder="Enter account number" /></Field>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="font-heading font-bold text-lg">Online payment gateway links</h2>
            <p className="mt-1 text-sm text-gray-500">Optional. Add the secure payment URL supplied by your Card or KOKO provider. Until then, checkout will request confirmation through WhatsApp.</p>
          </div>
          <Field label="Card payment URL" hint="HTTPS link from the payment gateway">
            <input type="url" className={inputCls} value={settings.cardPaymentUrl ?? ''} onChange={(e) => updateSettings({ cardPaymentUrl: e.target.value })} placeholder="https://..." />
          </Field>
          <Field label="KOKO payment URL" hint="HTTPS link supplied by KOKO">
            <input type="url" className={inputCls} value={settings.kokoPaymentUrl ?? ''} onChange={(e) => updateSettings({ kokoPaymentUrl: e.target.value })} placeholder="https://..." />
          </Field>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-heading font-bold text-lg">Prices by payment method</h2>
          <p className="text-sm text-gray-500">Product price = Cash price. Enter the extra % for each method. Leave empty to hide that row on product pages.</p>
          {(['card', 'bank', 'koko'] as const).map((id) => (
            <Field key={id} label={`${id === 'card' ? 'Card' : id === 'bank' ? 'Bank transfer' : 'KOKO'} price (+%)`}>
              <input type="number" min={0} max={50} step={0.5} className={`${inputCls} max-w-[160px]`}
                value={draft.priceAdjust?.[id] ?? ''} placeholder="not shown"
                onChange={(e) => setDraft({ ...draft, priceAdjust: { ...(draft.priceAdjust ?? {}), [id]: e.target.value === '' ? null : Math.max(0, Math.min(50, Number(e.target.value))) } })} />
            </Field>
          ))}
        </Card>

        <Card className="space-y-3">
          <h2 className="font-heading font-bold text-lg">Dark mode colours</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[['crimson', 'Crimson Night', '#1A1416', '#550416'], ['midnight', 'Midnight', '#0B0D12', '#161A22'], ['graphite', 'Graphite', '#121212', '#1E1E1E'], ['navy', 'Deep Navy', '#0A1220', '#13203A'], ['wine', 'Christmas Wine', '#140A0C', '#24121A']].map(([id, name, bg, card]) => (
              <button key={id} type="button" onClick={() => setDraft({ ...draft, darkPalette: id })}
                className={`rounded-xl border-2 p-2 text-left text-xs font-semibold ${(draft.darkPalette ?? 'crimson') === id ? 'border-[#D71920]' : 'border-gray-200'}`}>
                <span className="flex h-10 overflow-hidden rounded-lg"><span className="flex-1" style={{ background: bg }} /><span className="flex-1" style={{ background: card }} /><span className="w-3 bg-[#E5262E]" /></span>
                <span className="mt-1 block">{name}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <Field label="Card payment fee (%)" hint="Added only when the customer pays by card at checkout. Not added to quotations or other payment methods. Use 0 for no fee.">
            <input type="number" min={0} max={20} step={0.5} className={`${inputCls} max-w-[160px]`}
              value={fee ?? ''} placeholder="3"
              onChange={(e) => setDraft({ ...draft, onlineFeePercent: e.target.value === '' ? null : Math.max(0, Math.min(20, Number(e.target.value))) })} />
          </Field>
        </Card>
      </div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
