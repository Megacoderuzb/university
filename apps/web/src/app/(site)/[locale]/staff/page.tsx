import type { Metadata } from 'next';
import { PageHead } from '@/components/heads';
import { PEOPLE, Pager, PersonCard } from '@/components/ui';
import { api, loc, pageNo, str, type Faculty, type LP, type Member } from '@/lib/api';
import { dict, href, plural } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(await loc((await params).locale)).staffT });

export default async function Staff({ params, searchParams }: LP) {
  const l = await loc((await params).locale), d = dict(l), sp = await searchParams, q = str(sp.q).slice(0, 100), page = pageNo(sp.page), faculties = await api<Faculty[]>('/faculties', l);
  // Xodimi yo'q bo'linma tanlovga chiqmaydi
  const list = faculties.filter((f) => f.dean || f.chairs.length), faculty = list.find((f) => f.slug === str(sp.faculty))?.slug ?? '';
  const r = await api<{ items: (Member & { unit: string })[]; total: number; size: number }>('/staff', l, { q, faculty, page });
  return (
    <>
      <PageHead l={l} d={d} title={d.staffT} crumbs={[{ name: d.staffT }]} shot="kafedra">
        <form action={href(l, '/staff')} role="search" className="mt-8 grid max-w-3xl gap-y-4 gap-x-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
          <label><span className="label">{d.staffPh}</span><input name="q" type="search" defaultValue={q} className="field border-paper!" maxLength={100} /></label>
          <label><span className="label">{d.faculty}</span><select name="faculty" defaultValue={faculty} className="field border-paper!"><option value="">{d.allFaculties}</option>{list.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}</select></label>
          <button className="btn-mint">{d.find}</button>
        </form>
      </PageHead>
      <div className="wrap pt-10 lg:pt-14">
        <p role="status" className="mb-5 text-xl title">{r.total ? `${r.total}${l === 'cn' ? '' : ' '}${plural(l, r.total, d.inside.people)}` : d.nothing}</p>
        <ul className={PEOPLE}>{r.items.map((m) => <PersonCard key={m.id} m={m} l={l} d={d} />)}</ul>
        <Pager page={page} total={r.total} size={r.size} d={d} make={(p) => href(l, `/staff?${new URLSearchParams({ ...(q && { q }), ...(faculty && { faculty }), page: String(p) })}`)} />
      </div>
    </>
  );
}
