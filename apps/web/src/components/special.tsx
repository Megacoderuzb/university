import { ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { api, type Faculty, type Page, type Program, type Site } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { INTAKE, total } from '@/lib/intake';
import { money, pageText } from '@/lib/page-text';
import { country, PARTNERS } from '@/lib/partners';
import { plain, story, type Doc } from '@/lib/prose';
import { PROGRAM_PAGES } from '@/lib/routes';
import { tracks } from '@/lib/tracks';
import { Choose, Fees, finderWords, Grants, Quota } from './admission-data';
import { Campuses, campusTotals, ha } from './campus';
import { Finder } from './finder';
import { Gallery } from './gallery';
import { Org } from './org';
import { Partners } from './partners';
import { Stories, stories } from './stories';
import { Timeline } from './timeline';

type Fact = [n: string, name: string];
/**
 * Mavzusiga mos alohida ko'rinishi bor sahifalar. `facts`, `actions`: sarlavha ostida, `main`: matn o'rnida yoki ustida,
 * `wide`: pastda butun kenglikda, `text: 'hide'`: matnning hammasi shu ko'rinishning o'zida bor, `text: 'fold'`: matn yig'ilgan holda qoladi, `text: 'short'`: matnning boshi ko'rinadi.
 */
export type Special = { facts?: Fact[]; actions?: ReactNode; main?: ReactNode; wide?: ReactNode; text?: 'hide' | 'fold' | 'short' };
type Ctx = { p: Page; l: Locale; d: Dict; doc: Doc; settings: Site['settings'] };

const programs = (l: Locale) => api<Program[]>('/programs', l);
const ghost = 'btn-ghost';
const seats = (l: Locale): Fact[] => { const t = pageText(l).hero.facts; return [[money(total('day')), t.day], [money(total('evening')), t.evening], [String(INTAKE.length), t.tracks]]; };
const lands = (l: Locale) => Object.entries(PARTNERS).map(([code, list]) => ({ code, name: country(code, l === 'cn' ? 'zh' : l), list })).sort((a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name, l === 'cn' ? 'zh' : l));
function PartnerList({ l, d, bare }: { l: Locale; d: Dict; bare?: boolean }) {
  const t = pageText(l).partners;
  return <section id="hamkorlar" className="scroll-mt-24">{!bare && <h2 className="h-sec">{t.title}</h2>}<p className={`max-w-[60ch] text-muted ${bare ? 'mb-6' : 'mt-3 mb-7'}`}>{t.lead}</p><Partners lands={lands(l)} t={{ find: t.find, all: t.all, more: pageText(l).showAll }} none={d.nothing} /></section>;
}
const partnerFacts = (l: Locale): Fact[] => { const t = pageText(l).partners, all = lands(l), n = all.reduce((x, y) => x + y.list.length, 0); return [[String(n), plural(l, n, t.list)], [String(all.length), plural(l, all.length, t.countries)]]; };
const about = ({ d, settings: { stats: s } }: Ctx): Fact[] => [[money(s.students), d.facts.students], [`${money(s.partners)}+`, d.facts.partners], [`${money(s.staff)}+`, d.facts.staff]];
function campus({ l, d, settings }: Ctx): Special {
  const t = pageText(l).campus, sum = campusTotals();
  return { facts: [[ha(sum.area, l), `${t.ha}, ${t.total}`], [String(sum.study), plural(l, sum.study, t.study)], [String(sum.dorm), plural(l, sum.dorm, t.dorm)]], wide: <Campuses list={settings.buildings} l={l} d={d} />, text: 'hide' };
}

const PAGES: Record<string, (c: Ctx) => Special | Promise<Special>> = {
  'qabul-20262027': async ({ l, d }) => {
    const t = pageText(l);
    return {
      facts: seats(l), wide: <Choose l={l} d={d} programs={await programs(l)} />,
      actions: <><a href="#yonalish" className="btn-mint">{t.finder.title}<ArrowRight size={18} aria-hidden /></a><a href="https://my.uzbmb.uz" target="_blank" rel="noopener noreferrer" className={ghost}>{t.apply}<ExternalLink size={16} aria-hidden /></a></>,
    };
  },
  'qabul-fanlari': async ({ l, d }) => ({ wide: <Choose l={l} d={d} programs={await programs(l)} />, text: 'fold' }),
  'qabul-kvotasi-intro': async ({ l, d }) => ({ facts: seats(l), main: <Quota l={l} d={d} programs={await programs(l)} /> }),
  'toelov-kontrakt-miqdori': ({ l }) => ({ main: <Fees l={l} /> }),
  'talim-grantlar-soni': async ({ l, d }) => ({ main: <Grants l={l} d={d} programs={await programs(l)} /> }),
  tuzilma: ({ l, d }) => ({ wide: <Org l={l} d={d} />, text: 'hide' }),
  'universitet-tarixi': ({ p, doc }) => ({ main: <Timeline doc={doc} lang={p.untranslated ? 'uz' : undefined} />, text: 'hide' }),
  'oequv-binolari': campus,
  saroitlar: campus,
  'xalqaro-aloqalar': ({ l, d }) => ({ facts: partnerFacts(l), actions: <a href="#hamkorlar" className="btn-mint">{pageText(l).partners.title}<ArrowRight size={18} aria-hidden /></a>, wide: <PartnerList l={l} d={d} /> }),
  hamkorlarimiz: ({ l, d }) => ({ facts: partnerFacts(l), wide: <PartnerList l={l} d={d} bare /> }),
  'nima-ucun-bu-universitet': (c) => ({ facts: about(c) }),
  'universitet-haqida': (c) => ({
    facts: about(c), main: <Portrait4 {...c} />, text: 'short',
    actions: <><Link href={href(c.l, '/universitet-tarixi')} className="btn-mint">{pageText(c.l).history.title}<ArrowRight size={18} aria-hidden /></Link><Link href={href(c.l, '/fakultetlar-va-kafedralar')} className={ghost}>{c.d.facultiesAll}</Link></>,
  }),
};

/** «Universitet haqida»: hududning suratlari va reytingdagi o'rni, matndan oldin */
async function Portrait4({ l, d, settings: { stats: s } }: Ctx) {
  const chairs = (await api<Faculty[]>('/faculties', l)).reduce((n, f) => n + f.chairs.length, 0) || s.chairs;
  const box = 'min-h-44 p-5 sm:p-7', fact = (n: string, name: string, tone: string) => <div className={`flex flex-col justify-between gap-4 ${box} ${tone}`}><dt className="order-last leading-snug font-semibold">{name}</dt><dd className="font-display text-[clamp(1.9rem,3vw,3rem)] leading-none whitespace-nowrap tabular-nums">{n}</dd></div>;
  return (
    <section>
      <div className="wall sm:grid-cols-[1.7fr_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {([['campus', 'aspect-[16/10] size-full'], ['kirish', 'aspect-[16/10] size-full sm:aspect-auto sm:min-h-0']] as const).map(([k, size]) => <div key={k} className="relative overflow-hidden bg-mist"><img src={`/${k}-1200.webp`} srcSet={`/${k}-640.webp 640w, /${k}-1200.webp 1200w`} sizes="(min-width: 640px) 560px, 100vw" alt="" decoding="async" className={`${size} object-cover ${k === 'kirish' ? 'sm:absolute sm:inset-0' : ''}`} /></div>)}
      </div>
      <dl className="wall mt-[var(--gap)] grid-cols-2 lg:grid-cols-4">
        {fact(String(s.founded), d.since.replace('{year}', String(s.founded)), 'bg-pine text-white')}{fact(String(chairs), d.facts.chairs, 'bg-leaf saroy:bg-mist')}{fact('201–250', `QS 2026, ${d.linguistics}`, 'bg-sky saroy:bg-mist')}{fact('301–350', `QS 2026, ${d.modernLangs}`, 'bg-sand saroy:bg-mist')}
      </dl>
    </section>
  );
}
/** Matni faqat suratlardan iborat sahifa: buklet betlari */
function booklet({ p, d, doc }: Ctx): Special {
  if (doc.blocks.length < 2 || doc.blocks.some((x) => plain(x) || !x.includes('<img'))) return {};
  const shots = [...new Set(story(doc.blocks.join('\n')).shots)];
  return shots.length > 1 ? { main: <Gallery sheets shots={shots} name={p.title} d={{ photos: d.photos, close: d.close, prev: d.prev, next: d.next }} />, text: 'hide' } : {};
}

/** Bitta sahifaga yig'ilgan suratli xabarlar */
function feed({ p, l, d, doc }: Ctx): Special {
  const list = stories(doc);
  return list.length ? { main: <Stories list={list} l={l} d={d} lang={p.untranslated ? 'uz' : undefined} />, text: 'hide' } : {};
}

export async function special(c: Ctx): Promise<Special> {
  const level = PROGRAM_PAGES[c.p.slug];
  if (!level) return { ...booklet(c), ...feed(c), ...(await PAGES[c.p.slug]?.(c)) };
  const list = tracks(await programs(c.l), c.l, c.d).filter((x) => x.level === level);
  return { wide: list.length > 0 && <Finder tracks={list} {...finderWords(c.l, c.d)} /> };
}
