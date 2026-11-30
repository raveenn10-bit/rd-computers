'use client';

import { useState } from 'react';
import type { AdminCtx } from '@/components/admin/AdminApp';
import type { SiteFile } from '@/data/admin-types';
import { HERO_DEFAULTS, SALE_DEFAULTS } from '@/data/site';
import { Card, Field, SaveBar, SectionHeader, inputCls, textareaCls, useDraft } from '@/components/admin/ui';

/** Homepage headline, top-bar messages and Christmas sale band. Empty boxes use the original text. */
export function HomepageSection({ ctx }: { ctx: AdminCtx }) {
  const { draft, setDraft, dirty, reset } = useDraft<SiteFile>(ctx.files.site);
  const [saving, setSaving] = useState(false);
  const hero = draft.hero ?? {};
  const sale = draft.christmasSale ?? {};
  const setHero = (k: keyof typeof HERO_DEFAULTS, v: string) => setDraft({ ...draft, hero: { ...hero, [k]: v } });
  const setSale = (k: keyof typeof SALE_DEFAULTS, v: string) => setDraft({ ...draft, christmasSale: { ...sale, [k]: v } });
  const ann = draft.announcements ?? [];

  const save = async () => { setSaving(true); await ctx.save('site', draft, 'Update homepage text'); setSaving(false); };

  return (
    <div>
      <SectionHeader title="Homepage Content" sub="Edit the homepage text. Leave a field empty to keep the original value shown in grey." onBack={ctx.back} />
      <div className="space-y-6">
        <Card className="space-y-4">
          <h2 className="font-heading font-bold text-lg">Big headline on the video</h2>
          <Field label="Small red tag"><input className={inputCls} value={hero.tag ?? ''} placeholder={HERO_DEFAULTS.tag} onChange={(e) => setHero('tag', e.target.value)} /></Field>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Headline line 1"><input className={inputCls} value={hero.line1 ?? ''} placeholder={HERO_DEFAULTS.line1} onChange={(e) => setHero('line1', e.target.value)} /></Field>
            <Field label="Line 2"><input className={inputCls} value={hero.line2 ?? ''} placeholder={HERO_DEFAULTS.line2} onChange={(e) => setHero('line2', e.target.value)} /></Field>
            <Field label="Line 3"><input className={inputCls} value={hero.line3 ?? ''} placeholder={HERO_DEFAULTS.line3} onChange={(e) => setHero('line3', e.target.value)} /></Field>
          </div>
          <Field label="Text under the headline" hint="Shown on tablets and computers">
            <textarea className={textareaCls} value={hero.text ?? ''} placeholder={HERO_DEFAULTS.text} onChange={(e) => setHero('text', e.target.value)} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Red button text"><input className={inputCls} value={hero.primaryLabel ?? ''} placeholder={HERO_DEFAULTS.primaryLabel} onChange={(e) => setHero('primaryLabel', e.target.value)} /></Field>
            <Field label="White button text"><input className={inputCls} value={hero.secondaryLabel ?? ''} placeholder={HERO_DEFAULTS.secondaryLabel} onChange={(e) => setHero('secondaryLabel', e.target.value)} /></Field>
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-heading font-bold text-lg">Top bar messages</h2>
          <p className="text-xs text-gray-500">The thin black bar at the very top. Messages rotate. If the list is empty, the original messages are used.</p>
          {ann.map((a, i) => (
            <div key={i} className="flex gap-2">
              <input className={inputCls} value={a} onChange={(e) => setDraft({ ...draft, announcements: ann.map((x, j) => (j === i ? e.target.value : x)) })} />
              <button type="button" aria-label="Remove message" onClick={() => setDraft({ ...draft, announcements: ann.filter((_, j) => j !== i) })}
                className="h-11 w-11 shrink-0 rounded-lg border border-gray-300 text-gray-500 hover:text-red-600">✕</button>
            </div>
          ))}
          <button type="button" onClick={() => setDraft({ ...draft, announcements: [...ann, ''] })} className="h-10 px-4 rounded-lg border border-gray-300 text-sm font-semibold">+ Add message</button>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-heading font-bold text-lg">Christmas sale band</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Small tag"><input className={inputCls} value={sale.kicker ?? ''} placeholder={SALE_DEFAULTS.kicker} onChange={(e) => setSale('kicker', e.target.value)} /></Field>
            <Field label="Countdown to (date)"><input type="date" className={inputCls} value={sale.countdownTo ?? ''} onChange={(e) => setSale('countdownTo', e.target.value)} /></Field>
          </div>
          <Field label="Title"><input className={inputCls} value={sale.title ?? ''} placeholder={SALE_DEFAULTS.title} onChange={(e) => setSale('title', e.target.value)} /></Field>
          <Field label="Text"><textarea className={textareaCls} value={sale.body ?? ''} placeholder={SALE_DEFAULTS.body} onChange={(e) => setSale('body', e.target.value)} /></Field>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Box 1 title"><input className={inputCls} value={sale.point1Title ?? ''} placeholder={SALE_DEFAULTS.point1Title} onChange={(e) => setSale('point1Title', e.target.value)} /></Field>
            <Field label="Box 2 title"><input className={inputCls} value={sale.point2Title ?? ''} placeholder={SALE_DEFAULTS.point2Title} onChange={(e) => setSale('point2Title', e.target.value)} /></Field>
            <Field label="Box 1 text"><textarea className={textareaCls} value={sale.point1Body ?? ''} placeholder={SALE_DEFAULTS.point1Body} onChange={(e) => setSale('point1Body', e.target.value)} /></Field>
            <Field label="Box 2 text"><textarea className={textareaCls} value={sale.point2Body ?? ''} placeholder={SALE_DEFAULTS.point2Body} onChange={(e) => setSale('point2Body', e.target.value)} /></Field>
          </div>
        </Card>
      </div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} disabled={!ctx.canSave} />
    </div>
  );
}
