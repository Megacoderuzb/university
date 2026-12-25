import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Body } from '@/components/text';
import { PageHead, Photo } from '@/components/ui';
import { api, loc, type LP } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

type P = LP<{ id: string }>;
type Person = { id: number; name: string; photo: string | null; email: string | null; phone: string | null; bio: string; untranslated: boolean; positions: { position: string; unit: string; href: string }[] };
const load = async (params: P['params']) => { const { locale, id } = await params, l = loc(locale); if (!/^\d{1,9}$/.test(id)) notFound(); return { l, p: await api<Person>(`/people/${id}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).p.name });

export default async function PersonPage({ params }: P) {
  const { l, p } = await load(params), d = dict(l);
  return (
    <>
      <PageHead l={l} d={d} title={p.name} crumbs={[{ name: d.staffT, to: '/staff' }, { name: p.name }]} />
      <div className="wrap flex flex-wrap gap-10 pt-10 lg:pt-14">
        <Photo src={p.photo} big />
        <div className="min-w-0 flex-1 basis-80 space-y-8">
          {p.positions.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">{d.positions}</h2><ul className="space-y-3">{p.positions.map((x, i) => <li key={i}><strong className="font-medium">{x.position}</strong><br /><Link className="tlink" href={href(l, x.href)}>{x.unit}</Link></li>)}</ul></section>}
          {p.email && <p>{d.email}: <a className="tlink wrap-anywhere" href={`mailto:${p.email}`}>{p.email}</a></p>}
          {p.phone && <p>{d.phone}: <a className="tlink" href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}>{p.phone}</a></p>}
          {p.bio && <Body html={p.bio} l={l} d={d} untranslated={p.untranslated} />}
        </div>
      </div>
    </>
  );
}
