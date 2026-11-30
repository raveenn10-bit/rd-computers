'use client';

import { useState } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { SiteFile } from '@/data/admin-types';
import { Card, SaveBar, SectionHeader, Toggle, useDraft } from '@/components/admin/ui';

const ITEMS = [
  { id: 'snow', label: 'Falling snow', hint: 'Snow over the pages (customers can still turn it off)' },
  { id: 'lights', label: 'Fairy lights', hint: 'Warm bulbs along the top of big sections' },
  { id: 'trees', label: 'Christmas trees', hint: 'Decorated trees in the Christmas sections' },
  { id: 'bells', label: 'Bells', hint: 'Golden bells hanging in sections and the footer' },
  { id: 'gifts', label: 'Gift boxes', hint: 'Wrapped presents at the bottom corners' },
  { id: 'bokeh', label: 'Soft glowing lights in the background', hint: 'Gold and red light circles' },
] as const;

export function ChristmasSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<SiteFile>(ctx.files.site);
  const [saving, setSaving] = useState(false);
  const x = draft.christmas ?? {};
  const allOff = ITEMS.every((i) => x[i.id] === false);
  const setAll = (v: boolean) => setDraft({ ...draft, christmas: Object.fromEntries(ITEMS.map((i) => [i.id, v])) });
  const save = async () => { setSaving(true); await ctx.save('site', draft, 'Update Christmas decorations'); setSaving(false); };
  return (
    <div>
      <SectionHeader title="Christmas Decorations" sub="Control seasonal decorations. After the season, select Turn everything off." onBack={ctx.back} />
      <Card className="space-y-3">
        <button type="button" onClick={() => setAll(allOff)} className="h-11 px-4 rounded-lg border border-gray-300 text-sm font-semibold">
          {allOff ? 'Turn everything on' : 'Turn everything off'}
        </button>
        {ITEMS.map((i) => (
          <Toggle key={i.id} label={i.label} hint={i.hint} checked={x[i.id] !== false} onChange={(v) => setDraft({ ...draft, christmas: { ...x, [i.id]: v } })} />
        ))}
      </Card>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
