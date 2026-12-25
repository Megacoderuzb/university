import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { api, loc, site, tree, type Faculty, type LP, type Node, type Site } from '@/lib/api';
import { dict, href, type Locale } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).siteMap });

function Branch({ items, all, l }: { items: Node[]; all: Map<number | null, Node[]>; l: Locale }) {
  return (
    <ul className="space-y-1">
      {items.map((n) => {
        const kids = all.get(n.id);
        return (
          <li key={n.id}>
            <Link href={href(l, n.url ?? `/${n.slug}`)} prefetch={false} className="qlink inline-block wrap-anywhere py-1 leading-snug hover:text-link">{n.title}</Link>
            {kids && <div className="my-1 ml-1 border-l border-line pl-4 text-[0.95rem]"><Branch items={kids} all={all} l={l} /></div>}
          </li>
        );
      })}
    </ul>
  );
}

export default async function SiteMap({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  const [s, nodes, faculties] = await Promise.all([site(l), tree(l), api<Faculty[]>('/faculties', l)]);
  const all = Map.groupBy(nodes, (n) => n.parentId);
  const top = all.get(null) ?? [];
  const main = [['/dasturlar', d.programs], ['/yangiliklar', d.news], ['/yangiliklar?kind=event', d.events], ['/yangiliklar?kind=announcement', d.announcements], ['/staff', d.staffT],
    ['/brm', d.sdg], ['/ochiq-malumotlar', d.openData], ['/murojaat', d.appeal], ['/aloqa', d.contact], ['/qidiruv', d.search], ['/maxfiylik', d.privacy]] as const;
  const blocks = (m: Site['menu'][number]) => [m, ...m.groups].map((g) => ({ key: g.key, title: g === m ? '' : g.title, items: top.filter((n) => n.section === g.key) })).filter((g) => g.items.length);
  const known = new Set(s.menu.flatMap((m) => blocks(m).map((g) => g.key))), other = top.filter((n) => !known.has(n.section ?? ''));
  return (
    <>
      <PageHead l={l} d={d} title={d.siteMap} crumbs={[{ name: d.siteMap }]} />
      <div className="wrap gap-x-12 pt-10 sm:columns-2 lg:columns-3 lg:pt-14 [&>section]:mb-10">
        <section className="break-inside-avoid"><h2 className="mb-3 text-xl font-semibold">{d.home}</h2><ul className="space-y-1">{main.map(([to, name]) => <li key={to}><Link href={href(l, to)} prefetch={false} className="qlink inline-block wrap-anywhere py-1 hover:text-link">{name}</Link></li>)}</ul></section>
        <section><h2 className="mb-3 text-xl font-semibold">{d.facultiesAll}</h2>
          <ul className="space-y-1">{faculties.map((f) => (
            <li key={f.slug}><Link href={href(l, `/faculty/${f.slug}`)} prefetch={false} className="qlink inline-block wrap-anywhere py-1 leading-snug hover:text-link">{f.name}</Link>
              {f.chairs.length > 0 && <ul className="my-1 ml-1 border-l border-line pl-4 text-[0.95rem]">{f.chairs.map((c) => <li key={c.slug}><Link href={href(l, `/chair/${c.slug}`)} prefetch={false} className="qlink inline-block wrap-anywhere py-1 leading-snug hover:text-link">{c.name}</Link></li>)}</ul>}</li>
          ))}</ul></section>
        {s.menu.filter((m) => blocks(m).length).map((m) => (
          <section key={m.key}><h2 className="mb-3 text-xl font-semibold">{m.key === 'sdg' ? d.sdg : m.title}</h2>
            {blocks(m).map((g) => <div key={g.key} className="mb-5">{g.title && <h3 className="mb-1 font-semibold">{g.title}</h3>}<Branch items={g.items} all={all} l={l} /></div>)}
          </section>
        ))}
        {other.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">{d.otherPages}</h2><Branch items={other} all={all} l={l} /></section>}
      </div>
    </>
  );
}
