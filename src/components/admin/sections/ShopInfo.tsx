'use client';

import { useState } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { SiteFile } from '@/data/admin-types';
import { BUSINESS_INFO } from '@/data/catalog';
import { Card, Field, SaveBar, SectionHeader, inputCls, useDraft } from '@/components/admin/ui';

const FIELDS: { key: keyof SiteFile['business']; label: string; hint?: string }[] = [
  { key: 'name', label: 'Business name' },
  { key: 'telephone', label: 'Phone number', hint: 'Shown on the site and used for the call button' },
  { key: 'whatsappNumber', label: 'WhatsApp number', hint: 'e.g. 077 393 5750 — all WhatsApp buttons use this' },
  { key: 'email', label: 'Email' },
  { key: 'address', label: 'Shop address' },
  { key: 'openingHours', label: 'Opening hours', hint: 'e.g. 9.30 AM – 6.30 PM' },
  { key: 'mapsUrl', label: 'Google Maps link' },
  { key: 'facebook', label: 'Facebook page link' },
  { key: 'instagram', label: 'Instagram link' },
  { key: 'instagramHandle', label: 'Instagram name', hint: 'e.g. @rd_computer1' },
  { key: 'tiktok', label: 'TikTok link' },
  { key: 'tiktokHandle', label: 'TikTok name', hint: 'e.g. @rdcomputer1' },
];

export function ShopInfoSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<SiteFile>(ctx.files.site);
  const [saving, setSaving] = useState(false);
  const b = draft.business ?? {};
  const save = async () => {
    const urls: (keyof SiteFile['business'])[] = ['mapsUrl', 'facebook', 'instagram', 'tiktok'];
    for (const k of urls) {
      const v = b[k];
      if (v && !/^https:\/\//.test(v)) { ctx.notify('Links must start with https://', 'error'); return; }
    }
    if (b.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email)) { ctx.notify('Please check the email address', 'error'); return; }
    setSaving(true); await ctx.save('site', draft, 'Update shop details'); setSaving(false);
  };
  return (
    <div>
      <SectionHeader title="Shop Details" sub="Manage phone, WhatsApp, address, opening hours and social links. Leave a field empty to keep the current value shown in grey." onBack={ctx.back} />
      <Card className={`flex items-center justify-between gap-4 ${draft.maintenance ? 'border-2 border-[#D71920]' : ''}`}>
        <div>
          <h2 className="font-heading font-bold text-lg">Maintenance mode</h2>
          <p className="text-sm text-gray-500">{draft.maintenance ? 'ON — visitors see the "Under maintenance" page. Admin still works.' : 'OFF — the website is open to everyone.'} Save to apply (within about 20 seconds).</p>
        </div>
        <button type="button" role="switch" aria-checked={!!draft.maintenance} onClick={() => setDraft({ ...draft, maintenance: !draft.maintenance })}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${draft.maintenance ? 'bg-[#D71920]' : 'bg-gray-300'}`}>
          <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${draft.maintenance ? 'left-7' : 'left-1'}`} />
        </button>
      </Card>
      <Card className="grid sm:grid-cols-2 gap-4">
        {FIELDS.map((f) => (
          <Field key={f.key} label={f.label} hint={f.hint}>
            <input className={inputCls} value={b[f.key] ?? ''} placeholder={String((BUSINESS_INFO as Record<string, string>)[f.key] ?? '')}
              onChange={(e) => setDraft({ ...draft, business: { ...b, [f.key]: e.target.value } })} />
          </Field>
        ))}
      </Card>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
