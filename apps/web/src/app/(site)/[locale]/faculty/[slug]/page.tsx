import type { Metadata } from 'next';
import Link from 'next/link';
import { Body } from '@/components/text';
import { PageHead, PersonRow } from '@/components/ui';
import { api, loc, type FacultyFull, type LP } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = loc(locale); return { l, f: await api<FacultyFull>(`/faculties/${encodeURIComponent(slug)}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).f.name });

export default async function FacultyPage({ params }: P) {
  const { l, f } = await load(params), d = dict(l);
  return (
    <>
      <PageHead l={l} d={d} title={f.name} crumbs={[{ name: d.facultiesAll, to: '/fakultetlar-va-kafedralar' }, { name: f.name }]} />
      <div className="wrap grid gap-x-14 gap-y-12 pt-10 lg:grid-cols-[minmax(0,1fr)_min(22rem,38%)] lg:pt-14">
        <div className="min-w-0">{f.body ? <Body html={f.body} l={l} d={d} untranslated={f.untranslated} /> : <p className="text-muted">{d.empty}</p>}</div>
        <div className="space-y-12">
          {f.chairs.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">{d.chairs}</h2><ul className="divide-y divide-line border-y border-line">{f.chairs.map((c) => <li key={c.slug}><Link href={href(l, `/chair/${c.slug}`)} className="row-link -mx-3 min-h-12 py-3 leading-snug font-medium">{c.name}</Link></li>)}</ul></section>}
          {f.staff.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">{d.leaders}</h2><ul className="space-y-3">{f.staff.map((m) => <PersonRow key={m.id} m={m} l={l} />)}</ul></section>}
        </div>
      </div>
    </>
  );
}
