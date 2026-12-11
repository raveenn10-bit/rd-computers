/** Category <select> options for the admin product form.
 *  A native <select> can't nest groups, so every category that has its own
 *  sub-categories (e.g. Components → Processor, Cooler, …) is shown twice:
 *  as an option inside its parent group (POS Items) AND as its own main group. */
export type CatLite = { slug: string; name: string; parent: string | null };
export type CatGroup = { key: string; label: string; options: { value: string; label: string }[] };

// Same order as the "Components" menu on the website (client's order).
const PREFERRED_ORDER: Record<string, string[]> = {
  'computer-components': ['processors', 'cpu-coolers', 'motherboards', 'memory-ram', 'optical-disk-drives', 'hard-disk-drives', 'solid-state-drives', 'power-supplies', 'computer-casing', 'graphics-cards'],
};

export function categoryGroups(cats: CatLite[]): CatGroup[] {
  const childrenOf = (slug: string) => {
    const kids = cats.filter((c) => c.parent === slug);
    const order = PREFERRED_ORDER[slug];
    if (!order) return kids;
    const rank = (s: string) => { const i = order.indexOf(s); return i < 0 ? order.length : i; };
    return [...kids].sort((a, b) => rank(a.slug) - rank(b.slug));
  };
  const hasKids = (slug: string) => cats.some((c) => c.parent === slug);
  const groups: CatGroup[] = [];
  const seen = new Set<string>();

  const build = (cat: CatLite, path: string[]) => {
    if (seen.has(cat.slug)) return;
    seen.add(cat.slug);
    const label = cat.name;
    const group: CatGroup = { key: cat.slug, label, options: [{ value: cat.slug, label: `${cat.name} (general)` }] };
    groups.push(group);
    const nested: CatLite[] = [];
    for (const k of childrenOf(cat.slug)) {
      if (hasKids(k.slug)) { nested.push(k); group.options.push({ value: k.slug, label: k.name }); }
      else if (!seen.has(k.slug)) { seen.add(k.slug); group.options.push({ value: k.slug, label: k.name }); }
    }
    for (const k of nested) build(k, [...path, cat.name]);
  };

  for (const top of cats.filter((c) => !c.parent)) build(top, []);
  return groups;
}
