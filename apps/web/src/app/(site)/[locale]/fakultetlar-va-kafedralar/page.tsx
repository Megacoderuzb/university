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
          <ul className="border-t-[3px] border-ink">
            {[...list, ...offices].map((f) => (
              <li key={f.slug} className="grid gap-x-10 border-b-[3px] border-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                <Link href={href(l, `/faculty/${f.slug}`)} className="group flex min-h-40 items-stretch justify-between gap-5 bg-leaf transition-colors duration-150 hover:bg-mint active:bg-mint sm:min-h-52">
                  <span className="flex min-w-0 flex-1 flex-col justify-between gap-6 p-5 sm:p-7">
                    <h2 className="text-[clamp(1.6rem,2.7vw,2.75rem)] leading-[1.04] text-pretty">{f.name}</h2>
                    {f.dean ? <span className="leading-snug"><span className="block text-[0.9375rem] text-ink/75">{position(d, 'Dekan')}</span><span className="font-bold">{f.dean.name}</span></span> : <ArrowRight size={26} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />}
                  </span>
                  {f.dean && <Face src={f.dean.photo} name={f.dean.name} sizes="208px" className="w-28 sm:w-48" />}
                </Link>
                {f.chairs.length > 0 && <ul className="grid content-center py-3 lg:py-4">{f.chairs.map((c) => <li key={c.slug} className="border-line not-last:border-b"><Link href={href(l, `/chair/${c.slug}`)} className="row-link min-h-13 py-3 text-lg leading-snug font-semibold">{c.name}<ArrowRight size={20} aria-hidden className="go" /></Link></li>)}</ul>}
              </li>
            ))}
          </ul>
        </Filter>
      </div>
    </>
  );
}
