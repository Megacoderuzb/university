import type { Metadata } from 'next';
import { PageHead, Pager, PersonRow } from '@/components/ui';
import { api, loc, pageNo, str, type LP, type Member } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).staffT });

export default async function Staff({ params, searchParams }: LP) {
  const l = loc((await params).locale), d = dict(l), sp = await searchParams, q = str(sp.q).slice(0, 100), page = pageNo(sp.page);
  const r = await api<{ items: (Member & { unit: string })[]; total: number; size: number }>('/staff', l, { q, page });
  return (
    <>
      <PageHead l={l} d={d} title={d.staffT} crumbs={[{ name: d.staffT }]}>
        <form action={href(l, '/staff')} role="search" className="mt-8 flex max-w-lg gap-2"><input name="q" type="search" defaultValue={q} aria-label={d.staffPh} placeholder={d.staffPh} className="field" maxLength={100} /><button className="btn-main">{d.find}</button></form>
      </PageHead>
      <div className="wrap pt-10">
        {r.items.length ? <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{r.items.map((m) => <PersonRow key={m.id} m={m} l={l} />)}</ul> : <p className="text-muted">{d.nothing}</p>}
        <Pager page={page} total={r.total} size={r.size} d={d} make={(p) => href(l, `/staff?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`)} />
      </div>
    </>
  );
}
