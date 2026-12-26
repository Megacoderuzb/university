import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, Pager, PostCard, PostRow } from '@/components/ui';
import { api, loc, pageNo, str, type LP, type PostList } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).news });
// Eski havolalar: /yangiliklar?tab=2
const TAB: Record<string, string> = { 1: 'news', 2: 'event', 3: 'announcement' };

export default async function News({ params, searchParams }: LP) {
  const l = loc((await params).locale), d = dict(l), sp = await searchParams;
  const kinds = { news: d.news, event: d.events, announcement: d.announcements };
  const asked = str(sp.kind) || TAB[str(sp.tab)] || 'news';
  const kind = asked in kinds ? (asked as keyof typeof kinds) : 'news';
  const q = str(sp.q).slice(0, 100), page = pageNo(sp.page);
  const r = await api<PostList>('/posts', l, { kind, q, page });
  const make = (k: string, p = 1) => href(l, `/yangiliklar?${new URLSearchParams({ kind: k, ...(q && { q }), ...(p > 1 && { page: String(p) }) })}`);
  return (
    <>
      <PageHead l={l} d={d} title={kinds[kind]} crumbs={[{ name: d.news }]} plain />
      <div className="border-b border-line bg-mist">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <form action={href(l, '/yangiliklar')} role="search" className="relative w-full max-sm:mt-4 sm:order-last sm:mb-3 sm:w-72">
            <input type="hidden" name="kind" value={kind} />
            <input name="q" type="search" defaultValue={q} aria-label={d.search} placeholder={d.search} className="field pr-12" maxLength={100} />
            <button aria-label={d.find} className="icon-btn absolute top-0 right-0 text-link"><Search size={19} aria-hidden /></button>
          </form>
          <nav aria-label={d.news} className="flex flex-wrap gap-x-8">{Object.entries(kinds).map(([k, n]) => <Link key={k} href={make(k)} aria-current={k === kind ? 'page' : undefined} className="tab">{n}</Link>)}</nav>
        </div>
      </div>
      <div className="wrap pt-10 lg:pt-14">
        {!r.items.length ? <p className="text-muted">{q ? d.nothing : d.noPosts}</p>
          : kind === 'news' ? <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{r.items.map((p, i) => <PostCard key={p.slug} p={p} l={l} big={!i && page === 1 && !q && r.items.length > 2} />)}</div>
          : <ul className="border-t border-line">{r.items.map((p) => <PostRow key={p.slug} p={p} l={l} d={d} />)}</ul>}
        <Pager page={page} total={r.total} size={r.size} d={d} make={(p) => make(kind, p)} />
      </div>
    </>
  );
}
