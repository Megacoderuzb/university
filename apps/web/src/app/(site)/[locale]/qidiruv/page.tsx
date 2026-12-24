import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, PersonRow } from '@/components/ui';
import { api, loc, str, type LP, type Member, type Post } from '@/lib/api';
import { date, dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).search, robots: { index: false } });
type Result = { pages: { slug: string; title: string; excerpt: string }[]; posts: Post[]; people: Omit<Member, 'position'>[] };

export default async function SearchPage({ params, searchParams }: LP) {
  const l = loc((await params).locale), d = dict(l), q = str((await searchParams).q).trim().slice(0, 100);
  const r = q.length >= 2 ? await api<Result>('/search', l, { q }) : null;
  const none = r && !r.pages.length && !r.posts.length && !r.people.length;
  return (
    <>
      <PageHead l={l} d={d} title={d.search} crumbs={[{ name: d.search }]}>
        <form action={href(l, '/qidiruv')} role="search" className="mt-8 flex max-w-2xl gap-2"><input name="q" type="search" defaultValue={q} autoFocus={!q} aria-label={d.search} placeholder={d.searchPh} className="field text-lg" maxLength={100} /><button className="btn-main">{d.find}</button></form>
      </PageHead>
      <div className="wrap max-w-[80rem] space-y-14 pt-10">
        {q.length === 1 && <p className="text-muted">{d.minChars}</p>}
        {none && <p className="text-muted">{d.nothing}</p>}
        {!!r?.pages.length && <ul className="max-w-[75ch] space-y-6">{r.pages.map((p) => <li key={p.slug}><Link href={href(l, `/${p.slug}`)} className="tlink text-lg font-medium">{p.title}</Link>{p.excerpt && <p className="mt-1 line-clamp-2 text-muted">{p.excerpt}</p>}</li>)}</ul>}
        {!!r?.people.length && <section><h2 className="h-sec mb-5">{d.people}</h2><ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">{r.people.map((m) => <PersonRow key={m.id} m={{ ...m, position: '' }} l={l} />)}</ul></section>}
        {!!r?.posts.length && <section><h2 className="h-sec mb-5">{d.news}</h2><ul className="max-w-[75ch] divide-y divide-line border-y border-line">{r.posts.map((p) => <li key={p.slug} className="py-4"><time className="text-sm text-muted">{date(l, p.publishedAt)}</time><Link href={href(l, `/news/${p.slug}`)} className="qlink mt-0.5 block font-medium hover:text-link">{p.title}</Link></li>)}</ul></section>}
      </div>
    </>
  );
}
