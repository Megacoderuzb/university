import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Search } from 'lucide-react';
import { Often } from '@/components/often';
import { Courses } from '@/components/programs';
import { Band, PageHead, PersonRow } from '@/components/ui';
import { api, loc, str, type LP, type Member, type Post, type Program } from '@/lib/api';
import { simple } from '@/lib/find';
import { date, dict, href, plural, type Locale } from '@/lib/i18n';
import { courses } from '@/lib/tongues';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).search, robots: { index: false } });
type Result = { units: { href: string; name: string; of: string }[]; programs: Program[]; pages: { slug: string; title: string; excerpt: string }[]; posts: Post[]; people: Member[] };

/** Qidirilgan so'zlar matnda qalin chiqadi */
const Mark = ({ text, terms }: { text: string; terms: string[] }) => text.split(/(\s+)/).map((w, i) => (w.trim() && terms.some((t) => simple(w).includes(t)) ? <mark key={i} className="bg-transparent font-semibold text-ink">{w}</mark> : w));

export default async function SearchPage({ params, searchParams }: LP) {
  const l: Locale = loc((await params).locale), d = dict(l), q = str((await searchParams).q).trim().slice(0, 100);
  const r = q.length >= 2 ? await api<Result>('/search', l, { q }) : null, terms = simple(q).split(' ').filter(Boolean);
  const list = r ? courses(r.programs) : [], shown = list.slice(0, 8);
  const groups = r ? ([['bolinma', d.facultiesAll, r.units.length], ['dastur', d.programs, list.length], ['sahifa', d.pagesT, r.pages.length], ['xodim', d.people, r.people.length], ['xabar', d.news, r.posts.length]] as const).filter((g) => g[2]) : [];
  return (
    <>
      <PageHead l={l} d={d} title={d.search} crumbs={[{ name: d.search }]}>
        <form action={href(l, '/qidiruv')} role="search" className="relative mt-8 max-w-3xl">
          <input name="q" type="search" defaultValue={q} autoFocus={!q} aria-label={d.search} placeholder={d.searchPh} className="field h-15 rounded-full pr-32 pl-6 text-lg sm:pr-36" maxLength={100} />
          <button className="btn-main absolute top-2 right-2"><Search size={18} aria-hidden />{d.find}</button>
        </form>
        {q.length === 1 && <p role="status" className="mt-4 text-muted">{d.minChars}</p>}
        {groups.length > 1 && <nav aria-label={d.search} className="mt-6 flex flex-wrap gap-x-6 gap-y-1">{groups.map(([id, name, n]) => <a key={id} href={`#${id}`} className="tlink inline-flex min-h-11 items-center gap-1.5">{name}<span className="text-muted tabular-nums">{n}</span></a>)}</nav>}
      </PageHead>
      <div className="wrap space-y-12 pt-10 lg:pt-14">
        {r && !groups.length && <div role="status"><p className="text-2xl leading-snug font-display wrap-anywhere">{d.nothingFor.replace('{q}', q)}</p><p className="mt-2 text-muted">{d.tryThis}</p></div>}
        {!groups.length && <Often l={l} d={d} />}
        {r && r.units.length > 0 && (
          <Band id="bolinma" name={d.facultiesAll} n={r.units.length}>
            <ul className="-mt-3 divide-y divide-line">{r.units.map((u) => <li key={u.href}><Link href={href(l, u.href)} className="row-link -mx-3 min-h-14 py-3"><span><span className="text-lg leading-snug font-medium">{u.name}</span>{u.of && <span className="mt-0.5 block text-sm text-muted">{u.of}</span>}</span><ChevronRight size={18} aria-hidden className="go" /></Link></li>)}</ul>
          </Band>
        )}
        {shown.length > 0 && (
          <Band id="dastur" name={d.programs} n={list.length}>
            {(['bachelor', 'master'] as const).map((k) => { const own = shown.filter((c) => c.level === k); return own.length > 0 && <div key={k} className="not-first:mt-6"><h3 className="font-sans font-semibold text-muted">{d[k]}</h3><Courses list={own} d={d} /></div>; })}
            {list.length > shown.length && <Link href={href(l, '/dasturlar')} className="btn-line mt-4">{d.allPrograms}: {list.length}</Link>}
          </Band>
        )}
        {r && r.pages.length > 0 && (
          <Band id="sahifa" name={d.pagesT} n={r.pages.length}>
            <ul className="space-y-6">{r.pages.map((p) => <li key={p.slug}><Link href={href(l, `/${p.slug}`)} className="tlink text-lg leading-snug font-medium">{p.title}</Link>{p.excerpt && <p className="mt-1 text-muted"><Mark text={p.excerpt} terms={terms} /></p>}</li>)}</ul>
          </Band>
        )}
        {r && r.people.length > 0 && (
          <Band id="xodim" name={d.people} n={r.people.length}>
            <ul className="-mt-2 grid gap-x-10 gap-y-1 sm:grid-cols-2">{r.people.map((m) => <PersonRow key={m.id} m={m} l={l} />)}</ul>
            {r.people.length === 12 && <Link href={`${href(l, '/staff')}?q=${encodeURIComponent(q)}`} className="btn-line mt-4">{d.staffT}</Link>}
          </Band>
        )}
        {r && r.posts.length > 0 && (
          <Band id="xabar" name={d.news} n={r.posts.length}>
            <ul className="space-y-6">{r.posts.map((p) => <li key={p.slug}><time dateTime={p.publishedAt} className="text-sm text-muted">{date(l, p.publishedAt)}</time><p className="mt-0.5"><Link href={href(l, `/news/${p.slug}`)} className="tlink text-lg leading-snug font-medium">{p.title}</Link></p></li>)}</ul>
          </Band>
        )}
      </div>
    </>
  );
}
