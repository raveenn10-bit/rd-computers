'use client';

import { useState } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { CategoriesFile } from '@/data/admin-types';
import { Card, SaveBar, SectionHeader, inputCls, useDraft } from '@/components/admin/ui';

export function CategoriesSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<CategoriesFile>(ctx.files.categories);
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState('');
  const [newParent, setNewParent] = useState('');
  const added = draft.added ?? [];
  // Deployed categories + ones added in this session
  const all = [
    ...ctx.categories,
    ...added.filter((a) => !ctx.categories.some((c) => c.slug === a.slug)).map((a) => ({ slug: a.slug, name: a.name, parent: a.parent, count: 0 })),
  ];
  const tops = all.filter((c) => !c.parent);
  // Main cards: every top-level category, plus any category that has its own sub-categories
  // (e.g. Components under POS Items) so it also shows as a main category with its sub-categories.
  const groups: typeof all = [];
  const addGroup = (c: (typeof all)[number]) => {
    if (groups.some((g) => g.slug === c.slug)) return;
    groups.push(c);
    all.filter((k) => k.parent === c.slug && all.some((x) => x.parent === k.slug)).forEach(addGroup);
  };
  tops.forEach(addGroup);
  const isAdded = (slug: string) => added.some((a) => a.slug === slug);
  const addCategory = () => {
    const name = newName.trim();
    if (!name) { ctx.notify('Type a category name', 'error'); return; }
    let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    for (let i = 2; all.some((c) => c.slug === slug); i++) slug = `${slug}-${i}`;
    setDraft({ ...draft, added: [...added, { slug, name, parent: newParent || null }] });
    setNewName('');
    ctx.notify('Category added — it appears in the menu once it has products.');
  };
  const deleteCategory = (slug: string) => {
    if (!confirm('Delete this category? Products inside it stay, but move them to another category.')) return;
    setDraft({ ...draft, added: added.filter((a) => a.slug !== slug && a.parent !== slug) });
  };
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
        {isAdded(slug) && (
          <button type="button" onClick={() => deleteCategory(slug)} className="h-10 px-3 shrink-0 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button>
        )}
        <button type="button" onClick={() => setDraft({ ...draft, hidden: hidden ? draft.hidden.filter((h) => h !== slug) : [...draft.hidden, slug] })}
          className={`h-10 px-3 shrink-0 rounded-lg text-sm font-semibold border ${hidden ? 'border-gray-300 text-gray-500' : 'border-emerald-300 bg-emerald-50 text-emerald-700'}`}>
          {hidden ? 'Hidden' : 'Shown in menu'}
        </button>
      </div>
    );
  };

  return (
    <div>
      <SectionHeader title="Categories" sub="Rename categories or hide them from the menu. Leave the name empty to keep the current value. Empty categories are hidden automatically." onBack={ctx.back} />
      <Card className="mb-4">
        <h2 className="font-semibold">Add a new category</h2>
        <div className="mt-3 flex flex-col sm:flex-row gap-2">
          <input className={inputCls} placeholder="Category name, e.g. Routers" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <select className={`${inputCls} sm:max-w-[260px]`} value={newParent} onChange={(e) => setNewParent(e.target.value)} aria-label="Put it under">
            <option value="">Main menu (top level)</option>
            {groups.map((t) => <option key={t.slug} value={t.slug}>Under: {t.name}</option>)}
          </select>
          <button type="button" onClick={addCategory} className="h-11 px-5 shrink-0 rounded-lg bg-[#101114] text-white text-sm font-bold">Add</button>
        </div>
        <p className="mt-2 text-xs text-gray-500">Built-in categories can be hidden; categories you add can be deleted.</p>
      </Card>
      <div className="space-y-4">
        {groups.map((t) => (
          <Card key={t.slug} className="divide-y divide-gray-100">
            {row({ slug: t.slug, name: t.name, count: t.count })}
            {all.filter((c) => c.parent === t.slug).map((c) => row({ slug: c.slug, name: c.name, count: c.count, child: true }))}
          </Card>
        ))}
      </div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
