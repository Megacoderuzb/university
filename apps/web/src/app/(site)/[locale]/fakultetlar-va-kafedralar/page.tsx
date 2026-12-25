import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { api, loc, type Faculty, type LP } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).facultiesAll });

export default async function Faculties({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), list = await api<Faculty[]>('/faculties', l);
  return (
    <>
      <PageHead l={l} d={d} title={d.facultiesAll} crumbs={[{ name: d.facultiesAll }]} />
      <ul className="wrap divide-y divide-line pt-6">
        {list.map((f) => (
          <li key={f.slug} className="grid gap-x-12 gap-y-4 py-8 lg:grid-cols-[1fr_1.5fr]">
            <h2 className="text-xl leading-snug font-semibold"><Link href={href(l, `/faculty/${f.slug}`)} className="qlink hover:text-link">{f.name}</Link></h2>
            <ul className="gap-x-10 sm:columns-2">{f.chairs.map((c) => <li key={c.slug} className="break-inside-avoid"><Link href={href(l, `/chair/${c.slug}`)} className="row-link -mx-3 min-h-11 py-2 leading-snug wrap-anywhere">{c.name}</Link></li>)}</ul>
          </li>
        ))}
      </ul>
    </>
  );
}
