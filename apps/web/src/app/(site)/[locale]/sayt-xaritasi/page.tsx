import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Filter } from '@/components/filter';
import { PageHead } from '@/components/ui';
import { api, loc, site, tree, type Faculty, type LP, type Node, type Site } from '@/lib/api';
import { dict, href, plural, type Dict, type Locale } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).siteMap });

type Leaf = { key: string | number; title: string; to: string; kids?: Leaf[] };

/** Ichki sahifalar yopiq turadi, soni ko'rinadi. Qidiruv yozilsa, hammasi ochiladi */
function Branch({ items, l, d, forms, deep }: { items: Leaf[]; l: Locale; d: Dict; forms: string[]; deep?: boolean }) {
  return (
    <ul className={deep ? '' : 'grid items-start gap-x-10 sm:grid-cols-2'}>
      {items.map((n) => (
        <li key={n.key}>
          <Link href={href(l, n.to)} prefetch={false} className="qlink inline-block py-2 text-[1.0625rem] leading-snug font-medium wrap-anywhere">{n.title}</Link>
          {n.kids && (
            <details className="group/d mb-2">
              <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 rounded-md text-sm text-link hover:underline [&::-webkit-details-marker]:hidden"><ChevronRight size={15} aria-hidden className="transition-transform duration-200 group-open/d:rotate-90" />{n.kids.length}{l === 'cn' ? '' : ' '}{plural(l, n.kids.length, forms)}<span className="sr-only">: {n.title}</span></summary>
              <div className="mt-1 ml-1.5 border-l border-line pl-4 text-[0.95rem]"><Branch items={n.kids} l={l} d={d} forms={d.inside.pages} deep /></div>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

export default async function SiteMap({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  const [s, nodes, faculties] = await Promise.all([site(l), tree(l), api<Faculty[]>('/faculties', l)]);
  const all = Map.groupBy(nodes, (n) => n.parentId), top = all.get(null) ?? [];
  const leaf = (n: Node): Leaf => ({ key: n.id, title: n.title, to: n.url ?? `/${n.slug}`, kids: all.get(n.id)?.map(leaf) });
  const main = ([['/dasturlar', d.programs], ['/yangiliklar', d.news], ['/yangiliklar?kind=event', d.events], ['/yangiliklar?kind=announcement', d.announcements], ['/staff', d.staffT],
    ['/brm', d.sdg], ['/ochiq-malumotlar', d.openData], ['/murojaat', d.appeal], ['/aloqa', d.contact], ['/qidiruv', d.search], ['/maxfiylik', d.privacy]] as const).map(([to, title]) => ({ key: to, to, title }));
  const blocks = (m: Site['menu'][number]) => [m, ...m.groups].map((g) => ({ key: g.key, title: g === m ? '' : g.title, items: top.filter((n) => n.section === g.key).map(leaf) })).filter((g) => g.items.length);
  const known = new Set(s.menu.flatMap((m) => blocks(m).map((g) => g.key))), other = top.filter((n) => !known.has(n.section ?? '')).map(leaf);
  const units = faculties.map((f): Leaf => ({ key: f.slug, title: f.name, to: `/faculty/${f.slug}`, kids: f.chairs.length ? f.chairs.map((c) => ({ key: c.slug, title: c.name, to: `/chair/${c.slug}` })) : undefined }));
  const parts = [
    { key: 'home', title: d.home, blocks: [{ key: '', title: '', items: main }], forms: d.inside.pages },
    { key: 'units', title: d.facultiesAll, blocks: [{ key: '', title: '', items: units }], forms: d.units.chairs },
    ...s.menu.map((m) => ({ key: m.key, title: m.key === 'sdg' ? d.sdg : m.title, blocks: blocks(m), forms: d.inside.pages })),
    { key: 'other', title: d.otherPages, blocks: other.length ? [{ key: '', title: '', items: other }] : [], forms: d.inside.pages },
  ].filter((x) => x.blocks.length);
  return (
    <>
      <PageHead l={l} d={d} title={d.siteMap} crumbs={[{ name: d.siteMap }]} plain />
      <div className="wrap pt-10 lg:pt-14">
        <Filter label={d.findPage} none={d.nothing}>
          <ul className="mt-10 space-y-12">
            {parts.map((m) => (
              <li key={m.key} className="grid gap-x-12 gap-y-5 border-t-[3px] border-ink pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
                <h2 className="h-sec self-start lg:sticky lg:top-28">{m.title}</h2>
                <ul className="min-w-0 space-y-7 lg:-mt-1.5">{m.blocks.map((g) => <li key={g.key}>{g.title && <h3 className="mb-1 text-xl font-bold text-link">{g.title}</h3>}<Branch items={g.items} l={l} d={d} forms={m.forms} /></li>)}</ul>
              </li>
            ))}
          </ul>
        </Filter>
      </div>
    </>
  );
}
