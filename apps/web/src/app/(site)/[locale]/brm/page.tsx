import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { loc, site, type LP } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).sdg });

export default async function Sdg({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), items = (await site(l)).menu.find((m) => m.key === 'sdg')?.items ?? [];
  return (
    <>
      <PageHead l={l} d={d} title={d.sdg} crumbs={[{ name: d.sdg }]} />
      <ul className="wrap grid gap-x-10 pt-8 sm:grid-cols-2">{items.map((i) => <li key={i.slug} className="border-b border-line"><Link href={href(l, i.url ?? `/${i.slug}`)} className="flex min-h-14 items-center py-3 text-lg font-medium hover:text-link">{i.title}</Link></li>)}</ul>
    </>
  );
}
