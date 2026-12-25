import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { DocList } from '@/components/docs';
import { Filter } from '@/components/filter';
import { Directory, Lead, Team } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { PageHead, Photo } from '@/components/ui';
import { api, loc, site, type LP, type Page } from '@/lib/api';
import { date, dict, href, plural, type Dict, type Locale } from '@/lib/i18n';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => {
  const { locale, slug } = await params, l = loc(locale);
  if (!/^[\w-]+$/.test(slug)) notFound();
  const p = await api<Page | { redirect: string; permanent: boolean }>(`/pages/${slug}`, l);
  if ('redirect' in p) {
    if (p.permanent) permanentRedirect(href(l, p.redirect));
    redirect(href(l, p.redirect));
  }
  return { l, p };
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await load(params);
  return { title: p.title };
}

/** Ichki sahifalar: har biri yonida ichida nima borligi yoziladi */
function Subpages({ list, l, d, title }: { list: Page['children']; l: Locale; d: Dict; title?: string }) {
  if (!list.length) return null;
  const inside = (c: Page['children'][number]) => (['docs', 'pages', 'people'] as const).filter((k) => c[k] > 0).slice(0, 2).map((k) => `${c[k]} ${plural(l, c[k], d.inside[k])}`).join(', ');
  return (
    <nav aria-label={title ?? d.subpages}>
      {title && <h2 className="h-sec mb-5">{title}</h2>}
      <ul className={`grid gap-x-10 border-t border-line ${list.length > 5 ? 'sm:cols-2' : 'max-w-[70ch]'}`}>
        {list.map((c) => (
          <li key={c.slug} className="border-b border-line">
            <Link href={href(l, c.url ?? `/${c.slug}`)} className="row-link -mx-3 h-full min-h-14 py-3">
              <span><span className="leading-snug font-medium">{c.title}</span>{inside(c) && <span className="mt-0.5 block text-sm text-muted">{inside(c)}</span>}</span>
              <ChevronRight size={18} aria-hidden className="go" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Xodimlar soniga qarab: telefon daftari, rahbar va jamoasi yoki qidiruvli ro'yxat */
function People({ p, l, d }: { p: Page; l: Locale; d: Dict }) {
  const [first, ...rest] = p.staff;
  if (!first) return null;
  if (isDirectory(p)) return <Directory list={p.staff} l={l} d={d} />;
  if (p.staff.length > 40) {
    return (
      <Filter label={d.findName} none={d.nothing}>
        <ul className="grid gap-x-8 gap-y-1 sm:cols-3">
          {p.staff.map((s, i) => (
            <li key={i} className="relative -mx-2 flex items-center gap-3.5 rounded-md p-2 transition-colors duration-150 has-[a]:hover:bg-tint">
              <Photo src={s.photo} />
              <div className="min-w-0 leading-snug">{s.href ? <Link href={href(l, s.href)} className="font-medium after:absolute after:inset-0 hover:text-link">{s.name}</Link> : <span className="font-medium">{s.name}</span>}{s.role && <p className="text-sm text-muted">{s.role}</p>}</div>
            </li>
          ))}
        </ul>
      </Filter>
    );
  }
  const own = (s: Page['staff'][number]) => ({ ...s, href: s.href === `/${p.slug}` ? null : s.href });
  return <div className="space-y-10"><Lead m={own(first)} l={l} d={d} big={p.slug === 'rektorat'} />{rest.length > 0 && <Team list={rest.map(own)} l={l} d={d} />}</div>;
}
/** Kartalari boshqa bo'limlarga olib boradigan sahifa: «Bölimlar» */
const isDirectory = (p: Page) => p.staff.filter((s) => s.unit).length > Math.max(5, p.staff.length / 2);

export default async function ContentPage({ params }: P) {
  const { l, p } = await load(params);
  const d = dict(l), section = (await site(l)).menu.find((m) => [m, ...m.groups].some((g) => g.key === p.sectionKey));
  // Yon ro'yxat: ichki sahifada qo'shni sahifalar, menyudagi sahifada shu guruhning o'zi
  const up = p.trail.at(-1), group = section && [section, ...section.groups].find((g) => g.key === p.sectionKey);
  const side = up ? { title: up.title, to: `/${up.slug}`, items: p.siblings } : group && { title: group.title, to: '', items: group.items };
  const near = side && side.items.length > 1 ? side : null, doc = read(p.body, l, p.title), aside = near || hasToc(doc);
  // Telefon daftarida bor bo'limlar pastda takrorlanmaydi
  const directory = isDirectory(p), listed = new Set(directory ? p.staff.map((s) => s.href) : []), kids = p.children.filter((c) => !listed.has(`/${c.slug}`));
  const empty = !p.body && !p.documents.length && !p.staff.length && !p.children.length;
  return (
    <>
      <PageHead l={l} d={d} title={p.title} crumbs={[...(section && !section.hidden ? [{ name: section.title }] : []), ...p.trail.map((x) => ({ name: x.title, to: `/${x.slug}` })), { name: p.title }]} />
      <div className={`wrap grid gap-x-14 gap-y-14 pt-10 lg:pt-14 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_min(17rem,30%)]' : ''}`}>
        <div className="min-w-0 space-y-12">
          {empty && <p className="text-muted">{d.empty}</p>}
          <People p={p} l={l} d={d} />
          <Subpages list={kids} l={l} d={d} title={directory ? d.otherUnits : undefined} />
          {doc.blocks.length > 0 && <div><TocTop doc={doc} d={d} /><Text doc={doc} d={d} untranslated={p.untranslated} /></div>}
          <DocList docs={p.documents} d={d} />
          <p className="text-sm text-muted">{d.updated}: {date(l, p.updatedAt)}</p>
        </div>
        {aside && (
          <div className="space-y-10">
            {near && (
              <nav aria-label={near.title} className="no-print">
                <h2 className="mb-3 font-sans leading-snug font-semibold">{near.to ? <Link href={href(l, near.to)} className="qlink hover:text-link">{near.title}</Link> : near.title}</h2>
                <ul className="border-l border-line text-[0.95rem]">{near.items.map((i) => <li key={i.slug}><Link href={href(l, i.url ?? `/${i.slug}`)} aria-current={i.slug === p.slug ? 'page' : undefined} className="side-link">{i.title}</Link></li>)}</ul>
              </nav>
            )}
            <TocSide doc={doc} d={d} />
          </div>
        )}
      </div>
    </>
  );
}
