import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, Pager, PostCard } from '@/components/ui';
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
      <PageHead l={l} d={d} title={kinds[kind]} crumbs={[{ name: d.news }]}>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
          <nav aria-label={d.news} className="flex flex-wrap gap-2">
            {Object.entries(kinds).map(([k, n]) => <Link key={k} href={make(k)} aria-current={k === kind ? 'page' : undefined} className={k === kind ? 'btn-main' : 'btn-line'}>{n}</Link>)}
          </nav>
          <form action={href(l, '/yangiliklar')} role="search" className="flex w-full gap-2 sm:w-auto">
            <input type="hidden" name="kind" value={kind} />
            <input name="q" type="search" defaultValue={q} aria-label={d.search} className="field sm:w-64" maxLength={100} />
            <button className="btn-line">{d.find}</button>
          </form>
        </div>
      </PageHead>
      <div className="wrap pt-10 lg:pt-14">
        {r.items.length ? <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{r.items.map((p) => <PostCard key={p.slug} p={p} l={l} />)}</div>
          : <p className="text-muted">{q ? d.nothing : d.noPosts}</p>}
        <Pager page={page} total={r.total} size={r.size} d={d} make={(p) => make(kind, p)} />
      </div>
    </>
  );
}
