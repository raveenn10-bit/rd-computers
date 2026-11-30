'use client';

import { useState } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { CategoriesFile } from '@/data/admin-types';
import { Card, SaveBar, SectionHeader, inputCls, useDraft } from '@/components/admin/ui';

export function CategoriesSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<CategoriesFile>(ctx.files.categories);
  const [saving, setSaving] = useState(false);
  const tops = ctx.categories.filter((c) => !c.parent);
  const save = async () => { setSaving(true); await ctx.save('categories', draft, 'Update categories'); setSaving(false); };

  // Plain render function (not a component) so inputs keep focus while typing.
  const row = ({ slug, name, count, child }: { slug: string; name: string; count: number; child?: boolean }) => {
    const hidden = draft.hidden.includes(slug);
    return (
      <div key={slug} className={`flex flex-col sm:flex-row sm:items-center gap-2 py-2 ${child ? 'sm:pl-8' : ''}`}>
        <input className={`${inputCls} ${child ? '' : 'font-semibold'}`} value={draft.renamed[slug] ?? ''} placeholder={name}
          aria-label={`Name for ${name}`}
          onChange={(e) => setDraft({ ...draft, renamed: { ...draft.renamed, [slug]: e.target.value } })} />
        <span className="text-xs text-gray-500 sm:w-24 shrink-0">{count} products</span>
        <button type="button" onClick={() => setDraft({ ...draft, hidden: hidden ? draft.hidden.filter((h) => h !== slug) : [...draft.hidden, slug] })}
          className={`h-10 px-3 shrink-0 rounded-lg text-sm font-semibold border ${hidden ? 'border-gray-300 text-gray-500' : 'border-emerald-300 bg-emerald-50 text-emerald-700'}`}>
          {hidden ? 'Hidden' : 'Shown in menu'}
        </button>
      </div>
    );
  };

  return (
    <div>
      <SectionHeader title="Categories" sub="කාණ්ඩ නම් වෙනස් කිරීම / මෙනුවෙන් සැඟවීම. Empty name box = keep the current name. Categories with no products are hidden automatically." onBack={ctx.back} />
      <div className="space-y-4">
        {tops.map((t) => (
          <Card key={t.slug} className="divide-y divide-gray-100">
            {row({ slug: t.slug, name: t.name, count: t.count })}
            {ctx.categories.filter((c) => c.parent === t.slug).map((c) => row({ slug: c.slug, name: c.name, count: c.count, child: true }))}
          </Card>
        ))}
      </div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
