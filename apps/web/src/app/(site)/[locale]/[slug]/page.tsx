import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { AdmissionHelp } from '@/components/admission';
import { goalOf, GoalStrip } from '@/components/goal';
import { DocList } from '@/components/docs';
import { Filter } from '@/components/filter';
import { Fields } from '@/components/programs';
import { childRow, Steps, Subpages, type Row } from '@/components/subpages';
import { Directory, Lead, Team } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { PageHead, Photo } from '@/components/ui';
import { api, loc, pickPages, site, tree, type LP, type Page, type Program } from '@/lib/api';
import { date, dict, href, type Dict, type Locale } from '@/lib/i18n';
import { links } from '@/lib/prose';
import { PROGRAM_PAGES, ROUTES } from '@/lib/routes';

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

/** Bosqichli sahifa: har bosqichga kerakli sahifalar, ichki sahifa bo'lmasa menyudagi nomi bilan. Biror bosqich bo'sh qolsa, oddiy ro'yxat chiqadi */
async function steps(p: Page, l: Locale, d: Dict) {
  const route = ROUTES[p.slug];
  if (!route) return null;
  const all = await tree(l), row = (slug: string): Row[] => {
    const own = p.children.find((c) => c.slug === slug);
    if (own) return [childRow(own, l, d)];
    return slug === 'dasturlar' ? [{ title: d.programs, to: href(l, '/dasturlar') }] : pickPages(all, [slug]).map((x) => ({ title: x.title, to: href(l, x.to) }));
  };
  const list = route.map((s) => ({ ...s, rows: s.pages.flatMap(row) }));
  return list.every((s) => s.rows.length || s.site) ? list : null;
}
/** Faqat havolalardan iborat matn: ichki sahifalar o'z nomi bilan qatorlarga, tashqi manzillar hujjatlarga qo'shiladi */
async function sorted(refs: { title: string; url: string }[], l: Locale) {
  const inner = refs.filter((x) => /^\/(?!uploads\/)/.test(x.url)), all = inner.length ? await tree(l) : [];
  const rows = inner.map((x) => { const slug = x.url.replace(/^\/(?:ru|en|cn)(?=\/)/, '').slice(1), n = all.find((y) => y.slug === slug); return { title: n?.title ?? x.title, to: n?.url ? href(l, n.url) : x.url }; });
  return { rows, files: refs.filter((x) => !inner.includes(x)) };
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
  const d = dict(l), { menu, settings } = await site(l), section = menu.find((m) => [m, ...m.groups].some((g) => g.key === p.sectionKey));
  // Yon ro'yxat: ichki sahifada qo'shni sahifalar, menyudagi sahifada shu guruhning o'zi
  const up = p.trail.at(-1), group = section && [section, ...section.groups].find((g) => g.key === p.sectionKey);
  const side = up ? { title: up.title, to: `/${up.slug}`, items: p.siblings } : group && { title: group.title, to: '', items: group.items };
  const goal = section?.key === 'sdg' ? goalOf(p.title) : null;
  const near = !goal && side && side.items.length > 1 ? side : null, { list: refs, doc } = links(read(p.body, l, p.title)), help = section?.key === 'applicants' && settings.admission, aside = near || help || hasToc(doc);
  const level = PROGRAM_PAGES[p.slug];
  const [route, extra, programs] = await Promise.all([steps(p, l, d), sorted(refs, l), level ? api<Program[]>('/programs', l) : []]);
  // Telefon daftarida yoki bosqichlarda bor sahifalar pastda takrorlanmaydi
  const directory = isDirectory(p), listed = new Set([...(directory ? p.staff.map((s) => s.href && href(l, s.href)) : []), ...(route ?? []).flatMap((s) => s.rows.map((r) => r.to))]);
  const kids = p.children.map((c) => childRow(c, l, d)), more = [...kids, ...extra.rows.filter((r) => !kids.some((k) => k.to === r.to))].filter((r) => !listed.has(r.to));
  const text = doc.blocks.length > 0 && <div><TocTop doc={doc} d={d} /><Text doc={doc} d={d} untranslated={p.untranslated} /></div>;
  const empty = !p.body && !p.documents.length && !p.staff.length && !p.children.length && !programs.length;
  return (
    <>
      <PageHead l={l} d={d} title={goal?.name ?? p.title} crumbs={[...(section?.key === 'sdg' ? [{ name: d.sdg, to: '/brm' }] : section && !section.hidden ? [{ name: section.title }] : []), ...p.trail.map((x) => ({ name: x.title, to: `/${x.slug}` })), { name: p.title }]}>{goal && <GoalStrip items={group!.items} now={p.slug} l={l} d={d} />}</PageHead>
      <div className={`wrap grid gap-x-14 gap-y-14 pt-10 lg:pt-14 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_min(18.5rem,30%)]' : ''}`}>
        <div className="min-w-0 space-y-12">
          {empty && <p className="text-muted">{d.empty}</p>}
          <People p={p} l={l} d={d} />
          {route ? <>{text}<Steps list={route} d={d} /><Subpages list={more} d={d} title={d.otherPages} /></> : (
            <>
              {level && <Fields programs={programs.filter((x) => x.level === level)} l={l} d={d} />}
              <Subpages list={more} d={d} title={directory ? d.otherUnits : programs.length > 0 ? d.otherPages : undefined} />
              {text}
            </>
          )}
          <DocList docs={[...extra.files, ...p.documents]} d={d} />
          <p className="text-sm text-muted">{d.updated}: {date(l, p.updatedAt)}</p>
        </div>
        {aside && (
          <div className="flex flex-col gap-y-10">
            {near && (
              <nav aria-label={near.title} className="no-print">
                <h2 className="mb-3 font-sans leading-snug font-semibold">{near.to ? <Link href={href(l, near.to)} className="qlink hover:text-link">{near.title}</Link> : near.title}</h2>
                <ul className="border-l border-line text-[0.95rem]">{near.items.map((i) => <li key={i.slug}><Link href={href(l, i.url ?? `/${i.slug}`)} aria-current={i.slug === p.slug ? 'page' : undefined} className="side-link">{i.title}</Link></li>)}</ul>
              </nav>
            )}
            {help && <div className="max-lg:order-first"><AdmissionHelp a={help} l={l} d={d} /></div>}
            <TocSide doc={doc} d={d} />
          </div>
        )}
      </div>
    </>
  );
}
