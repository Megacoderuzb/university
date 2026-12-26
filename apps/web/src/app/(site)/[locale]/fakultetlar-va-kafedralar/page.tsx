import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Filter } from '@/components/filter';
import { Face, Facts, PageHead } from '@/components/ui';
import { api, loc, type Faculty, type LP } from '@/lib/api';
import { dict, href, plural, position } from '@/lib/i18n';
import { taughtAt } from '@/lib/tongues';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).facultiesAll });

export default async function Faculties({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), all = await api<Faculty[]>('/faculties', l), list = all.filter((f) => !f.office), offices = all.filter((f) => f.office);
  const chairs = list.reduce((x, f) => x + f.chairs.length, 0), langs = new Set(list.flatMap((f) => taughtAt(f.slug, f.chairs.map((c) => c.slug)).map((t) => t.code))).size;
  const n = (k: keyof typeof d.units, x: number): [string, string] => [String(x), plural(l, x, d.units[k])];
  return (
    <>
      <PageHead l={l} d={d} big title={d.facultiesAll} crumbs={[{ name: d.facultiesAll }]} shot="kafedra"><Facts list={[n('faculties', list.length), n('chairs', chairs), [String(langs), plural(l, langs, d.count.langs)]]} /></PageHead>
      <div className="wrap pt-10 lg:pt-14">
        <Filter label={d.findUnit} none={d.nothing}>
          <ul className="gap-5 lg:columns-2">
            {[...list, ...offices].map((f) => (
              <li key={f.slug} className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-line">
                <div className="group relative flex items-center gap-5 bg-leaf p-5 transition-colors duration-150 hover:bg-mint sm:p-6">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[clamp(1.45rem,2.2vw,1.75rem)] leading-[1.15] tracking-[-0.01em] text-pretty"><Link href={href(l, `/faculty/${f.slug}`)} className="after:absolute after:inset-0">{f.name}</Link></h2>
                    {f.dean && <p className="mt-3 text-[0.9375rem] leading-snug"><span className="text-pine/80">{position(d, 'Dekan')}: </span>{f.dean.name}</p>}
                  </div>
                  {f.dean ? <Face src={f.dean.photo} name={f.dean.name} sizes="96px" className="size-20 sm:size-24" /> : <ArrowRight size={22} aria-hidden className="shrink-0 text-link" />}
                </div>
                {f.chairs.length > 0 && <ul className="p-2.5 sm:p-3.5">{f.chairs.map((c) => <li key={c.slug}><Link href={href(l, `/chair/${c.slug}`)} className="row-link min-h-12 rounded-xl py-2.5 leading-snug">{c.name}<ArrowRight size={17} aria-hidden className="go" /></Link></li>)}</ul>}
              </li>
            ))}
          </ul>
        </Filter>
      </div>
    </>
  );
}
