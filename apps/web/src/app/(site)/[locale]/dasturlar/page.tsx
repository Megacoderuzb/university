import type { Metadata } from 'next';
import Link from 'next/link';
import { finderWords } from '@/components/admission-data';
import { Finder } from '@/components/finder';
import { Letter, letterOf } from '@/components/koshin';
import { Subpages } from '@/components/subpages';
import { Facts, PageHead } from '@/components/ui';
import { api, loc, pickPages, str, tree, type Faculty, type LP, type Program } from '@/lib/api';
import { dict, href, plural } from '@/lib/i18n';
import { pageText } from '@/lib/page-text';
import { TONGUES, units } from '@/lib/tongues';
import { tracks } from '@/lib/tracks';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).programs });

const NEXT = ['qabul-20262027', 'qabul-kvotasi-intro', 'toelov-kontrakt-miqdori', 'talim-grantlar-soni'];

export default async function Programs({ params, searchParams }: LP) {
  const l = loc((await params).locale), d = dict(l), t = pageText(l), asked = str((await searchParams).language);
  const [programs, faculties, pages] = await Promise.all([api<Program[]>('/programs', l), api<Faculty[]>('/faculties', l), tree(l)]);
  const all = tracks(programs, l, d), langs = TONGUES.filter((x) => all.some((y) => y.lang === x.code)), next = pickPages(pages, NEXT), n = (lv: Program['level']) => all.filter((x) => x.level === lv).length;
  const taught = langs.map((x) => ({ code: x.code, list: units(x, faculties) })).filter((x) => x.list.length);
  const lang = langs.some((x) => x.code === asked) ? asked : '';
  return (
    <>
      <PageHead l={l} d={d} big title={d.programs} crumbs={[{ name: d.programs }]} shot="talim" lead={t.finder.allLead}>
        {all.length > 0 && <Facts list={[[String(langs.length), plural(l, langs.length, d.count.langs)], [String(n('bachelor')), d.bachelor], [String(n('master')), d.master]]} />}
      </PageHead>
      <div className="wrap space-y-18 pt-10 lg:space-y-24 lg:pt-14">
        {/* Til havolasi bilan kirilsa, tanlov shu tilda ochiladi: kalit sahifa almashganda holatni yangilaydi */}
        {all.length === 0 ? <p>{d.empty}</p> : <Finder key={lang} tracks={all} lang={lang} {...finderWords(l, d)} />}
        {taught.length > 0 && (
          <section>
            <h2 className="h-sec mb-7">{d.taughtBy}</h2>
            <ul className="wall hues grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))]">
              {taught.map((x) => <li key={x.code} className="relative bg-[var(--hue)] p-6 pr-24"><span className="tile absolute! top-3 right-2 size-20 opacity-90 saroy:arch saroy:top-5 saroy:right-5 saroy:w-16 saroy:bg-leaf saroy:text-link ovoz:top-4 ovoz:right-4 ovoz:rounded-full ovoz:bg-paper"><Letter c={letterOf(x.code)} /></span><h3 className="text-[1.75rem] leading-[1.05] disp first-letter:uppercase">{d.tongue[x.code]}</h3><ul className="mt-5">{x.list.map((u) => <li key={u.to}><Link href={href(l, u.to)} className="tlink block py-1.5 leading-snug">{u.name}</Link></li>)}</ul></li>)}
            </ul>
          </section>
        )}
        <Subpages d={d} title={d.onAdmission} list={next.map((x) => ({ title: x.title, to: href(l, x.to) }))} />
      </div>
    </>
  );
}
