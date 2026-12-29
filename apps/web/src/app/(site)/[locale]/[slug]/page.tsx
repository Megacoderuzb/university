import { ArrowRight, ChevronDown } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { AdmissionHelp } from '@/components/admission';
import { GoalArch, goalOf, GoalStrip } from '@/components/goal';
import { DocList } from '@/components/docs';
import { PageHead } from '@/components/heads';
import { NearRow, SideNav } from '@/components/side';
import { special } from '@/components/special';
import { childRow, Steps, Subpages, type Row } from '@/components/subpages';
import { Directory, Lead, People, Team } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { Facts } from '@/components/ui';
import { api, loc, pickPages, site, tree, type LP, type Page } from '@/lib/api';
import { bare as path, date, dict, href, plural, type Dict, type Locale } from '@/lib/i18n';
import { pageText } from '@/lib/page-text';
import { links } from '@/lib/prose';
import { ROUTES } from '@/lib/routes';
import { shotOf } from '@/lib/shots';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => {
  const { locale, slug } = await params, l = await loc(locale);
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
  const route = [p.slug, ...p.aka].map((s) => ROUTES[s]).find(Boolean);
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
  const rows = inner.map((x) => { const slug = path(x.url).slice(1), n = all.find((y) => y.slug === slug); return { title: n?.title ?? x.title, to: n?.url ? href(l, n.url) : x.url }; });
  return { rows, files: refs.filter((x) => !inner.includes(x)) };
}

/** Xodimlar soniga qarab: bo'limlar kartalari, rahbar va jamoasi yoki qidiruvli ro'yxat. Jamoa katta bo'lsa, `late` matndan keyin chiqadi */
function staff(p: Page, l: Locale, d: Dict): { top?: ReactNode; late?: ReactNode } {
  const [first, ...rest] = p.staff;
  if (!first) return {};
  if (isDirectory(p)) return { top: <Directory list={p.staff} l={l} d={d} /> };
  if (p.staff.length > 40) return { top: <People list={p.staff} l={l} d={d} /> };
  const own = (s: Page['staff'][number]) => ({ ...s, href: s.href === `/${p.slug}` ? null : s.href });
  const lead = <Lead m={own(first)} l={l} d={d} big={p.slug === 'rektorat' || p.aka.includes('rektorat')} />, team = rest.length > 0 && <Team list={rest.map(own)} l={l} d={d} />;
  return rest.length > 4 && p.body ? { top: lead, late: <section><h2 className="h-sec mb-6">{d.people}</h2>{team}</section> } : { top: <div className="space-y-5">{lead}{team}</div> };
}
/** Kartalari boshqa bo'limlarga olib boradigan sahifa: «Bölimlar» */
const isDirectory = (p: Page) => p.staff.filter((s) => s.unit).length > Math.max(5, p.staff.length / 2);

export default async function ContentPage({ params }: P) {
  const { l, p } = await load(params);
  const d = dict(l), t = pageText(l), { menu, settings } = await site(l), section = menu.find((m) => [m, ...m.groups].some((g) => g.key === p.sectionKey));
  // Yon ro'yxat: ichki sahifada qo'shni sahifalar, menyudagi sahifada shu guruhning o'zi
  const up = p.trail.at(-1), group = section && [section, ...section.groups].find((g) => g.key === p.sectionKey);
  const side = up ? { title: up.title, to: `/${up.slug}`, items: p.siblings } : group && { title: group.title, to: section?.key === 'sdg' ? '/brm' : '', items: group.items };
  const beside = (items: { slug: string; title: string; url?: string | null }[]) => items.map((i) => ({ title: i.title, to: href(l, i.url ?? `/${i.slug}`), on: i.slug === p.slug }));
  const goal = section?.key === 'sdg' ? goalOf(p.title) : null, near = !goal && side && side.items.length > 1 ? side : null;
  const { list: refs, doc } = links(read(p.body, l, p.title)), help = section?.key === 'applicants' && settings.admission;
  const [route, extra, own] = await Promise.all([steps(p, l, d), sorted(refs, l), special({ p, l, d, doc, settings })]);
  const people = staff(p, l, d), words = own.text === 'hide' ? null : doc, toc = words && own.text !== 'fold' && hasToc(words) ? words : null;
  // Bo'limlar kartalarida yoki bosqichlarda bor sahifalar pastda takrorlanmaydi
  const directory = isDirectory(p), listed = new Set([...(directory ? p.staff.map((s) => s.href && href(l, s.href)) : []), ...(route ?? []).flatMap((s) => s.rows.map((r) => r.to))]);
  const kids = p.children.map((c) => childRow(c, l, d)), more = [...kids, ...extra.rows.filter((r) => !kids.some((k) => k.to === r.to))].filter((r) => !listed.has(r.to));
  const text = words && words.blocks.length > 0 && <div>{toc && <TocTop doc={toc} d={d} />}<Text doc={words} d={d} untranslated={p.untranslated} short={own.text === 'short'} /></div>;
  const files = [...extra.files, ...p.documents], bare = !text && !own.main && !more.length && !p.staff.length && !route;
  const empty = bare && !files.length && !own.wide;
  // Sarlavha ostida: sahifada nechta hujjat va ichki sahifa borligi
  const n = (k: 'docs' | 'pages', x: number) => (x > 1 ? [`${x}${l === 'cn' ? '' : ' '}${plural(l, x, d.inside[k])}`] : []), sums = [...n('pages', p.children.length), ...n('docs', files.filter((x) => /\.(?:pdf|docx?|xlsx?|pptx?)(?:[?#]|$)/i.test(x.url)).length)].join(l === 'cn' ? '，' : ', ');
  // Asosiy mazmuni keng ko'rinishning o'zi bo'lsa, u tepada turadi
  const top = !!own.wide && (!text || own.text === 'fold') && !own.main && !route && !p.staff.length, wide = own.wide && <div className={`wrap space-y-18 lg:space-y-24 ${top ? 'pt-10 lg:pt-14' : 'pt-18 lg:pt-24'}`}>{own.wide}</div>;
  // Keng mazmunli sahifada yon ustun yolg'iz qolib, chapi bo'sh turardi: qo'shni sahifalar pastda butun qatorda
  const row = top && near && !help && !toc ? near : null, aside = (!row && near) || help || toc;
  const at = near ? near.items.findIndex((i) => i.slug === p.slug) : -1, next = near && at >= 0 ? near.items[at + 1] : undefined;
  return (
    <>
      <PageHead l={l} d={d} title={goal?.name ?? p.title} lead={own.facts || goal ? undefined : sums} shot={goal ? undefined : shotOf(p.slug, section?.key)} src={(!goal && p.image) || undefined} big={!up && !goal} art={goal && <GoalArch g={goal} />}
        crumbs={[...(section?.key === 'sdg' ? [{ name: d.sdg, to: '/brm' }] : section && !section.hidden ? [{ name: section.title }] : []), ...p.trail.map((x) => ({ name: x.title, to: `/${x.slug}` })), { name: p.title }]}>
        {own.facts && <Facts list={own.facts} />}
        {own.actions && <div className="mt-8 flex flex-wrap gap-3">{own.actions}</div>}
      </PageHead>
      {goal && <GoalStrip items={group!.items} now={goal.n} here={p.slug} l={l} d={d} />}
      {top && wide}
      <div className={`wrap grid gap-x-14 gap-y-14 pt-12 lg:pt-18 ${aside ? 'panes lg:grid-cols-[minmax(0,1fr)_min(21rem,30%)]' : ''}`}>
        <div className="min-w-0 space-y-14">
          {own.note}
          {empty && <p className="text-muted">{d.empty}</p>}
          {people.top}
          {own.main}
          {route ? <>{text && <div className="r-panel bg-leaf p-6 sm:p-8">{text}</div>}<Steps list={route} d={d} /><Subpages list={more} d={d} title={d.otherPages} /></> : (
            <>
              <Subpages list={more} d={d} title={directory ? d.otherUnits : own.main || own.wide ? d.otherPages : undefined} />
              {text && (own.text === 'fold' ? <details className="unfold group r-card overflow-clip bg-mist"><summary className="flex min-h-14 list-none items-center justify-between gap-4 px-5 py-3 font-semibold sm:px-6">{p.title}<ChevronDown size={20} aria-hidden className="shrink-0 text-link transition-transform duration-200 group-open:rotate-180" /></summary><div className="px-5 pb-6 sm:px-6">{text}</div></details> : text)}
            </>
          )}
          {people.late}
          <DocList docs={files} d={d} l={l} alone={bare && !own.wide} page={p.title} />
          {row && <NearRow title={row.title} items={beside(row.items)} />}
          {(p.editedAt || (next && !row)) && <p className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
            {p.editedAt && <span className="text-sm text-muted">{d.updated}: {date(l, p.editedAt)}</span>}
            {next && !row && <Link href={href(l, next.url ?? `/${next.slug}`)} className="group ml-auto flex max-w-full items-center gap-5 rounded-[2rem] bg-mist py-3 pr-3 pl-6 leading-snug transition-colors duration-150 hover:bg-hover hover:text-onhover active:bg-hover"><span className="min-w-0"><span className="block text-sm text-muted group-hover:text-onhover">{t.nextUp}</span><span className="block font-bold">{next.title}</span></span><span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-ink transition-transform duration-200 group-hover:translate-x-1"><ArrowRight size={19} /></span></Link>}
          </p>}
        </div>
        {aside && (
          <div className="flex flex-col gap-y-6">
            {help && <div className="max-lg:order-first"><AdmissionHelp a={help} l={l} d={d} /></div>}
            {near && !row && <SideNav title={near.title} to={near.to && href(l, near.to)} items={beside(near.items)} more={d.all} />}
            {toc && <TocSide doc={toc} d={d} />}
          </div>
        )}
      </div>
      {!top && wide}
    </>
  );
}
