import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Filter } from '@/components/filter';
import { Portrait } from '@/components/team';
import { PageHead } from '@/components/ui';
import { api, loc, type Faculty, type LP } from '@/lib/api';
import { dict, href, plural, position } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).facultiesAll });

export default async function Faculties({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), all = await api<Faculty[]>('/faculties', l), list = all.filter((f) => !f.office), offices = all.filter((f) => f.office);
  const n = (k: keyof typeof d.units, x: number) => `${x}${l === 'cn' ? '' : ' '}${plural(l, x, d.units[k])}`;
  return (
    <>
      <PageHead l={l} d={d} title={d.facultiesAll} crumbs={[{ name: d.facultiesAll }]}>
        <p className="mt-4 text-lg text-muted">{n('faculties', list.length)}{l === 'cn' ? '，' : ', '}{n('chairs', list.reduce((x, f) => x + f.chairs.length, 0))}</p>
      </PageHead>
      <div className="wrap pt-10 lg:pt-14">
        <Filter label={d.findUnit} none={d.nothing}>
          <ul className="divide-y divide-line border-y border-line">
            {[...list, ...offices].map((f) => (
              <li key={f.slug} className="grid items-start gap-x-14 gap-y-5 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-10">
                <div>
                  <h2 className="text-[1.75rem] leading-[1.15] tracking-[-0.01em]"><Link href={href(l, `/faculty/${f.slug}`)} className="qlink hover:text-link">{f.name}</Link></h2>
                  {f.dean && (
                    <div className="mt-5 flex items-center gap-3.5 leading-snug">
                      <Portrait src={f.dean.photo} sizes="56px" className="size-14 shrink-0" />
                      <p><span className="block text-sm text-muted">{position(d, 'Dekan')}</span><Link href={href(l, `/teacher/${f.dean.id}`)} className="qlink font-medium hover:text-link">{f.dean.name}</Link></p>
                    </div>
                  )}
                </div>
                {f.chairs.length > 0 && <ul className="grid gap-x-8 sm:cols-2">{f.chairs.map((c) => <li key={c.slug}><Link href={href(l, `/chair/${c.slug}`)} className="row-link -mx-3 h-full min-h-12 py-2.5 leading-snug">{c.name}<ChevronRight size={18} aria-hidden className="go" /></Link></li>)}</ul>}
              </li>
            ))}
          </ul>
        </Filter>
      </div>
    </>
  );
}
