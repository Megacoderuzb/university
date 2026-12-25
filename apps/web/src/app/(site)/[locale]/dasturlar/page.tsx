import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { OpenAll } from '@/components/open-all';
import { Courses, TongueTable } from '@/components/programs';
import { PageHead } from '@/components/ui';
import { api, loc, pickPages, str, tree, type Faculty, type LP, type Program } from '@/lib/api';
import { dict, href, plural } from '@/lib/i18n';
import { courses, TONGUES } from '@/lib/tongues';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).programs });

const NEXT = ['qabul-20262027', 'qabul-kvotasi-intro', 'toelov-kontrakt-miqdori', '3-yillik-otish-ballari-statistikasi'];

export default async function Programs({ params, searchParams }: LP) {
  const l = loc((await params).locale), d = dict(l), open = str((await searchParams).language);
  const [programs, faculties, pages] = await Promise.all([api<Program[]>('/programs', l), api<Faculty[]>('/faculties', l), tree(l)]);
  const all = courses(programs), known = new Set(TONGUES.map((t) => t.code)), other = all.filter((c) => !known.has(c.language ?? '')), next = pickPages(pages, NEXT);
  const levels = (['bachelor', 'master'] as const).map((lv) => ({ lv, n: all.filter((c) => c.level === lv).length })).filter((x) => x.n);
  return (
    <>
      <PageHead l={l} d={d} title={d.programs} crumbs={[{ name: d.programs }]}>
        <p className="mt-4 text-lg text-muted">{all.length}{l === 'cn' ? '' : ' '}{plural(l, all.length, d.count.programs)}{l === 'cn' ? '：' : ': '}{levels.map((x) => `${d[x.lv].toLowerCase()} ${x.n}`).join(l === 'cn' ? '，' : ', ')}</p>
      </PageHead>
      {all.length === 0 && <p className="wrap pt-12">{d.empty}</p>}
      {all.length > other.length && (
        <section className="wrap pt-12 lg:pt-18">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-9">
            <div className="max-w-[44rem]"><h2 className="h-sec text-balance">{d.byTongue}</h2><p className="mt-3 text-muted">{d.byTongueHint}</p></div>
            <OpenAll d={d} list="tillar" />
          </div>
          <TongueTable id="tillar" l={l} d={d} programs={programs} faculties={faculties} open={open} />
        </section>
      )}
      {other.length > 0 && (
        <section className="wrap @container pt-18 lg:pt-26">
          <div className="split">
            <h2 className="h-sec">{d.otherFields}</h2>
            <div className="space-y-9">
              {levels.filter((x) => other.some((c) => c.level === x.lv)).map(({ lv }) => <div key={lv}><h3 className="border-b border-line pb-2 font-semibold text-link">{d[lv]}</h3><Courses d={d} list={other.filter((c) => c.level === lv)} /></div>)}
            </div>
          </div>
        </section>
      )}
      {next.length > 0 && (
        <section className="wrap @container pt-18 lg:pt-26">
          <h2 className="h-sec mb-7">{d.onAdmission}</h2>
          <ul className="grid gap-4 @min-[34rem]:grid-cols-2 @min-[64rem]:grid-cols-4">
            {next.map((x) => <li key={x.to}><Link href={href(l, x.to)} className="card-link group flex h-full items-start justify-between gap-4 rounded-xl bg-mist p-5 text-lg leading-snug font-semibold text-pretty transition-colors duration-150 hover:bg-press sm:p-6">{x.title}<ArrowRight size={20} aria-hidden className="go mt-0.5" /></Link></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
