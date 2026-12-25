import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Courses } from '@/components/programs';
import { Leaders, Portrait } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { TongueLinks } from '@/components/tongues';
import { PageHead } from '@/components/ui';
import { api, loc, type FacultyFull, type LP, type Program } from '@/lib/api';
import { dict, href, plural } from '@/lib/i18n';
import { intro } from '@/lib/intro';
import { courses, taughtAt } from '@/lib/tongues';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = loc(locale); return { l, f: await api<FacultyFull>(`/faculties/${encodeURIComponent(slug)}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).f.name });

export default async function FacultyPage({ params }: P) {
  const { l, f } = await load(params), d = dict(l), text = read(f.body, l, f.name), { card, doc } = f.named ? intro(text) : { card: null, doc: text }, aside = f.staff.length > 0 || hasToc(doc);
  // Sirtqi va keçki fakultetning kafedrasi yo'q: u shu shakldagi dasturlarni yuritadi
  const programs = /^sirtqi-/.test(f.slug) ? courses((await api<Program[]>('/programs', l)).filter((p) => p.form !== 'day')) : [];
  const levels = (['bachelor', 'master'] as const).map((lv) => ({ lv, list: programs.filter((c) => c.level === lv) })).filter((x) => x.list.length);
  return (
    <>
      <PageHead l={l} d={d} title={f.name} crumbs={[{ name: d.facultiesAll, to: '/fakultetlar-va-kafedralar' }, { name: f.name }]}>
        <TongueLinks list={taughtAt(f.slug, f.chairs.map((c) => c.slug))} l={l} d={d} />
      </PageHead>
      <div className={`wrap grid gap-x-16 gap-y-14 pt-10 lg:pt-14 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_min(21rem,36%)] lg:grid-rows-[auto_1fr]' : ''}`}>
        {f.chairs.length > 0 && (
          <section>
            <h2 className="h-sec mb-5">{d.chairs}</h2>
            <ul className="divide-y divide-line border-y border-line">
              {f.chairs.map((c) => (
                <li key={c.slug}>
                  <Link href={href(l, `/chair/${c.slug}`)} className="row-link -mx-3 py-3.5">
                    <Portrait src={c.head?.photo ?? null} sizes="64px" className="size-16 shrink-0" />
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block text-lg leading-snug font-semibold text-pretty">{c.name}</span>
                      <span className="mt-1 block text-sm text-muted">{c.head?.name}{c.head && c.people > 0 && ' · '}{c.people > 0 && <span className="whitespace-nowrap">{c.people}{l === 'cn' ? '' : ' '}{plural(l, c.people, d.inside.people)}</span>}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden className="go" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {aside && (
          <div className="space-y-12 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {f.staff.length > 0 && <section><h2 className="mb-5 text-2xl leading-snug">{d.leaders}</h2><Leaders list={f.staff} l={l} d={d} hours={card?.hours} /></section>}
            <TocSide doc={doc} d={d} />
          </div>
        )}
        {doc.blocks.length > 0 && <section className="min-w-0">{f.chairs.length > 0 && <h2 className="h-sec mb-6">{d.aboutFaculty}</h2>}<TocTop doc={doc} d={d} /><Text doc={doc} d={d} untranslated={f.untranslated} /></section>}
        {levels.length > 0 && <section className="space-y-9"><h2 className="h-sec">{d.programs}</h2>{levels.map((x) => <div key={x.lv}><h3 className="border-b border-line pb-2 font-semibold text-link">{d[x.lv]}</h3><Courses d={d} list={x.list} /></div>)}</section>}
        {!f.chairs.length && !doc.blocks.length && !levels.length && !f.staff.length && <p className="text-muted">{d.empty}</p>}
      </div>
    </>
  );
}
