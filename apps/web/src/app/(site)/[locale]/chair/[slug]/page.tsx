import type { Metadata } from 'next';
import { Body } from '@/components/text';
import { PageHead, PersonRow } from '@/components/ui';
import { api, loc, type Chair, type LP } from '@/lib/api';
import { dict } from '@/lib/i18n';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = loc(locale); return { l, c: await api<Chair>(`/chairs/${encodeURIComponent(slug)}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).c.name });

export default async function ChairPage({ params }: P) {
  const { l, c } = await load(params), d = dict(l);
  return (
    <>
      <PageHead l={l} d={d} title={c.name} crumbs={[{ name: d.facultiesAll, to: '/fakultetlar-va-kafedralar' }, ...(c.faculty ? [{ name: c.faculty.name, to: `/faculty/${c.faculty.slug}` }] : []), { name: c.name }]} />
      <div className="wrap pt-10 lg:pt-14">
        {c.body && <div className="mb-14"><Body html={c.body} l={l} d={d} untranslated={c.untranslated} /></div>}
        {c.staff.length > 0 && <section><h2 className="h-sec mb-6">{d.people}</h2><ul className="grid gap-x-10 gap-y-5 sm:cols-2 lg:cols-3">{c.staff.map((m) => <PersonRow key={m.id} m={m} l={l} />)}</ul></section>}
        {!c.body && !c.staff.length && <p className="text-muted">{d.empty}</p>}
      </div>
    </>
  );
}
