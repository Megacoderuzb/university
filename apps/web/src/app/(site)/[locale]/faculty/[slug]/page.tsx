import type { Metadata } from 'next';
import { PageHead } from '@/components/heads';
import { Courses } from '@/components/programs';
import { Leaders } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { TongueLinks } from '@/components/tongues';
import { Tabs } from '@/components/ui';
import { ChairCards } from '@/components/units';
import { api, loc, site, type FacultyFull, type LP, type Program } from '@/lib/api';
import { dict } from '@/lib/i18n';
import { intro } from '@/lib/intro';
import { without } from '@/lib/prose';
import { facultyShot } from '@/lib/shots';
import { courses, taughtAt } from '@/lib/tongues';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = await loc(locale); return { l, f: await api<FacultyFull>(`/faculties/${encodeURIComponent(slug)}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).f.name });

export default async function FacultyPage({ params }: P) {
  const { l, f } = await load(params), d = dict(l), text = without(read(f.body, l, f.name), f.chairs.map((c) => c.name)), { card, doc } = f.named ? intro(text) : { card: null, doc: text };
  // Sirtqi va keçki fakultetning kafedrasi yo'q: u shu shakldagi dasturlarni yuritadi
  const programs = /^sirtqi-/.test(f.slug) ? courses((await api<Program[]>('/programs', l)).filter((p) => p.form !== 'day')) : [];
  const { shot, building } = facultyShot(f.slug), src = building === undefined ? undefined : (await site(l)).settings.buildings[building]?.photo;
  const taught = taughtAt(f.slug, f.chairs.map((c) => c.slug)), parts: [string, string, unknown][] = [['kafedralar', d.chairs, f.chairs.length], ['rahbariyat', d.leaders, f.staff.length], ['haqida', d.aboutFaculty, doc.blocks.length]];
  const levels = (['bachelor', 'master'] as const).map((lv) => ({ lv, list: programs.filter((c) => c.level === lv) })).filter((x) => x.list.length);
  return (
    <>
      <PageHead l={l} d={d} title={f.name} crumbs={[{ name: d.facultiesAll, to: '/fakultetlar-va-kafedralar' }, { name: f.name }]} shot={shot} src={src ?? undefined} big tongues={taught.map((t) => t.code)}>
        <TongueLinks list={taught} l={l} d={d} />
      </PageHead>
      <Tabs name={f.name} list={[...parts, ['dasturlar', d.programs, levels.length] as const].flatMap(([id, name, n]) => (n ? [[id, name] as [string, string]] : []))} />
      {f.chairs.length > 0 && (
        <section id="kafedralar" className="wrap scroll-mt-20 py-14 lg:py-20">
          <h2 className="h-big mb-8 lg:mb-12">{d.chairs}</h2>
          <ChairCards list={f.chairs} l={l} d={d} />
        </section>
      )}
      <Leaders list={f.staff} l={l} d={d} hours={card?.hours} />
      <div className={`wrap grid gap-x-16 gap-y-14 pt-14 lg:pt-20 ${hasToc(doc) ? 'panes lg:grid-cols-[minmax(0,1fr)_min(20rem,30%)]' : ''}`}>
        {doc.blocks.length > 0 && <section id="haqida" className="min-w-0 scroll-mt-24">{f.chairs.length > 0 && <h2 className="h-big mb-8 lg:mb-10">{d.aboutFaculty}</h2>}<TocTop doc={doc} d={d} /><Text doc={doc} d={d} untranslated={f.untranslated} short={f.chairs.length > 0} /></section>}
        <TocSide doc={doc} d={d} />
        {levels.length > 0 && <section id="dasturlar" className="col-span-full scroll-mt-24 space-y-9"><h2 className="h-big">{d.programs}</h2>{levels.map((x) => <div key={x.lv}><h3 className="mb-4 pt-3 text-2xl title">{d[x.lv]}</h3><Courses d={d} list={x.list} /></div>)}</section>}
        {!f.chairs.length && !doc.blocks.length && !levels.length && !f.staff.length && <p className="text-muted">{d.empty}</p>}
      </div>
    </>
  );
}
