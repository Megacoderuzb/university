import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { PageHead } from '@/components/heads';
import { Logo } from '@/components/logo';
import { Often } from '@/components/often';
import { Courses } from '@/components/programs';
import { Subpages } from '@/components/subpages';
import { Band, Img, PEOPLE, PersonCard } from '@/components/ui';
import { api, loc, str, type LP, type Member, type Post, type Program } from '@/lib/api';
import { simple } from '@/lib/find';
import { date, dict, href, plural, type Locale } from '@/lib/i18n';
import { courses } from '@/lib/tongues';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(await loc((await params).locale)).search, robots: { index: false } });
type Result = { /** So'z xato yozilgan bo'lsa, qaysi so'z bo'yicha qidirilgani */ fixed: string | null; units: { href: string; name: string; of: string }[]; programs: Program[]; pages: { slug: string; title: string; excerpt: string }[]; posts: Post[]; people: (Omit<Member, 'id'> & { id: number | null; href: string; unit: string })[] };

/** Qidirilgan so'zlar matnda qalin chiqadi */
const Mark = ({ text, terms }: { text: string; terms: string[] }) => text.split(/(\s+)/).map((w, i) => (w.trim() && terms.some((t) => simple(w).includes(t)) ? <mark key={i} className="bg-transparent font-semibold text-ink">{w}</mark> : w));

export default async function SearchPage({ params, searchParams }: LP) {
  const l: Locale = await loc((await params).locale), d = dict(l), q = str((await searchParams).q).trim().slice(0, 100);
  const r = q.length >= 2 ? await api<Result>('/search', l, { q }) : null, terms = simple(r?.fixed ?? q).split(' ').filter(Boolean);
  const list = r ? courses(r.programs) : [], shown = list.slice(0, 8);
  const groups = r ? ([['bolinma', d.facultiesAll, r.units.length], ['dastur', d.programs, list.length], ['sahifa', d.pagesT, r.pages.length], ['xodim', d.people, r.people.length], ['xabar', d.news, r.posts.length]] as const).filter((g) => g[2]) : [];
  const people = r && r.people.length > 0 && (
    <Band key="xodim" id="xodim" name={d.people} n={r.people.length}>
      <ul className={PEOPLE}>{r.people.map((m) => <PersonCard key={m.href + m.name} m={m} l={l} d={d} />)}</ul>
      {r.people.length === 12 && <Link href={`${href(l, '/staff')}?q=${encodeURIComponent(r.fixed ?? q)}`} className="btn-line mt-4">{d.staffT}</Link>}
    </Band>
  );
  // Ism qidirilganda avval odamlar, mavzu qidirilganda avval sahifalar
  const named = !!r && !r.pages.some((p) => terms.some((t) => simple(p.title).includes(t)));
  return (
    <>
      <PageHead l={l} d={d} title={d.search} crumbs={[{ name: d.search }]} plain>
        <form action={href(l, '/qidiruv')} role="search" className="mt-6 flex max-w-4xl gap-2">
          <input name="q" type="search" defaultValue={q} autoFocus={!q} aria-label={d.search} placeholder={d.searchPh} className="field min-h-15 w-auto! min-w-0 flex-1 border-paper! text-lg" maxLength={100} />
          <button className="btn-mint min-h-15 shrink-0 text-lg max-sm:px-5 sm:px-8"><Search size={20} aria-hidden /><span className="max-sm:sr-only">{d.find}</span></button>
        </form>
        {q.length === 1 && <p role="status" className="mt-4 text-onsoft">{d.minChars}</p>}
        {groups.length > 1 && <nav aria-label={d.search} className="mt-6 flex flex-wrap gap-2">{groups.map(([id, name, n]) => <a key={id} href={`#${id}`} className="btn-ghost px-4">{name}<span className="tabular-nums opacity-80">{n}</span></a>)}</nav>}
      </PageHead>
      <div className="wrap space-y-12 pt-10 lg:pt-14">
        {r && !groups.length && <div role="status"><p className="h-sec disp wrap-anywhere">{d.nothingFor.replace('{q}', q)}</p><p className="mt-2 text-muted">{d.tryThis}</p></div>}
        {r?.fixed && groups.length > 0 && <div role="status"><p className="h-sec disp wrap-anywhere">{d.byWord.replace('{q}', r.fixed)}</p><p className="mt-2 text-muted">{d.typed.replace('{q}', q)}</p></div>}
        {!groups.length && <Often l={l} d={d} />}
        {r && r.units.length > 0 && (
          <Band id="bolinma" name={d.facultiesAll} n={r.units.length}>
            <Subpages d={d} compact list={r.units.map((u) => ({ title: u.name, to: href(l, u.href), inside: u.of, kind: 'people' }))} />
          </Band>
        )}
        {shown.length > 0 && (
          <Band id="dastur" name={d.programs} n={list.length}>
            {(['bachelor', 'master'] as const).map((k) => { const own = shown.filter((c) => c.level === k); return own.length > 0 && <div key={k} className="not-first:mt-6"><h3 className="mb-3 text-xl title">{d[k]}</h3><Courses list={own} d={d} /></div>; })}
            {list.length > shown.length && <Link href={href(l, '/dasturlar')} className="btn-line mt-4">{d.allPrograms}: {list.length}</Link>}
          </Band>
        )}
        {named && people}
        {r && r.pages.length > 0 && (
          <Band id="sahifa" name={d.pagesT} n={r.pages.length}>
            <ul className="wall sm:grid-cols-2">{r.pages.map((p) => <li key={p.slug}><Link href={href(l, `/${p.slug}`)} className="card-link flex h-full items-start justify-between gap-4 px-6 py-5"><span className="min-w-0"><span className="title block text-lg leading-snug text-pretty">{p.title}</span>{p.excerpt && <span className="mt-1.5 line-clamp-3 text-[0.9375rem] leading-normal text-muted"><Mark text={p.excerpt} terms={terms} /></span>}</span><ArrowRight size={20} aria-hidden className="go mt-1" /></Link></li>)}</ul>
          </Band>
        )}
        {!named && people}
        {r && r.posts.length > 0 && (
          <Band id="xabar" name={d.news} n={r.posts.length}>
            <ul className="wall sm:grid-cols-2">{r.posts.map((p) => <li key={p.slug} className="card-link relative flex items-center gap-4 p-3 pr-5">{p.cover ? <Img src={p.cover} alt="" sizes="112px" className="h-20 w-28 shrink-0 rounded-[1.5rem] object-cover" /> : <span aria-hidden className="grid h-20 w-28 shrink-0 place-items-center rounded-[1.5rem] bg-leaf"><Logo className="size-11" /></span>}<div className="min-w-0"><h3 className="leading-snug font-bold text-pretty"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-3 after:absolute after:inset-0">{p.title}</Link></h3><time dateTime={p.publishedAt} className="mt-1 block text-sm text-muted">{date(l, p.publishedAt)}</time></div></li>)}</ul>
          </Band>
        )}
      </div>
    </>
  );
}
