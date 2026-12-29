import { ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { api, type Faculty, type Page, type Program, type Site } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { intakes, total } from '@/lib/intake';
import { live, say, season } from '@/lib/live';
import { money, pageText } from '@/lib/page-text';
import { lands } from '@/lib/partners';
import { plain, story, type Doc } from '@/lib/prose';
import { PROGRAM_PAGES } from '@/lib/routes';
import { tracks } from '@/lib/tracks';
import { Choose, Fees, finderWords, Grants, Quota } from './admission-data';
import { Campuses, campusTotals, ha } from './campus';
import { Finder } from './finder';
import { Gallery } from './gallery';
import { Picture } from './heads';
import { Org } from './org';
import { Partners } from './partners';
import { SeasonNote } from './season';
import { Stories, stories } from './stories';
import { Timeline } from './timeline';

type Fact = [n: string, name: string];
/**
 * Mavzusiga mos alohida ko'rinishi bor sahifalar. `facts`, `actions`: sarlavha ostida, `main`: matn o'rnida yoki ustida,
 * `wide`: pastda butun kenglikda, `text: 'hide'`: matnning hammasi shu ko'rinishning o'zida bor, `text: 'fold'`: matn yig'ilgan holda qoladi, `text: 'short'`: matnning boshi ko'rinadi.
 */
/** `note`: matndan oldingi eslatma: qabul mavsumi */
export type Special = { facts?: Fact[]; actions?: ReactNode; note?: ReactNode; main?: ReactNode; wide?: ReactNode; text?: 'hide' | 'fold' | 'short' };
type Ctx = { p: Page; l: Locale; d: Dict; doc: Doc; settings: Site['settings'] };

const programs = (l: Locale) => api<Program[]>('/programs', l);
const ghost = 'btn-ghost';
const seats = (l: Locale): Fact[] => { const t = pageText(l).hero.facts; return [[money(total('day'), l), t.day], [money(total('evening'), l), t.evening], [String(intakes().length), t.tracks]]; };
function PartnerList({ l, d, bare }: { l: Locale; d: Dict; bare?: boolean }) {
  const t = pageText(l).partners;
  return <section id="hamkorlar" className="scroll-mt-24"><h2 className={bare ? 'sr-only' : 'h-sec'}>{t.title}</h2><p className={`max-w-[60ch] text-muted ${bare ? 'mb-6' : 'mt-3 mb-7'}`}>{t.lead}</p><Partners lands={lands(l)} t={{ find: t.find, all: t.all, more: pageText(l).showAll }} none={d.nothing} /></section>;
}
const partnerFacts = (l: Locale): Fact[] => { const t = pageText(l).partners, all = lands(l), n = all.reduce((x, y) => x + y.list.length, 0); return [[String(n), plural(l, n, t.list)], [String(all.length), plural(l, all.length, t.countries)]]; };
const about = ({ l, d, settings: { stats: s } }: Ctx): Fact[] => [[money(s.students, l), d.facts.students], [money(s.partners, l), d.facts.partners], [`${money(s.staff, l)}+`, d.facts.staff]];
function campus({ l, d, settings }: Ctx): Special {
  const t = pageText(l).campus, sum = campusTotals(settings.buildings);
  return { facts: [[ha(sum.area, l), `${t.ha}, ${t.total}`], [String(sum.study), plural(l, sum.study, t.study)], [String(sum.dorm), plural(l, sum.dorm, t.dorm)]], wide: <Campuses list={settings.buildings} l={l} d={d} />, text: 'hide' };
}

const PAGES: Record<string, (c: Ctx) => Special | Promise<Special>> = {
  'qabul-20262027': async ({ l, d }) => {
    const t = pageText(l);
    return {
      facts: seats(l), note: <SeasonNote l={l} d={d} data />, wide: <Choose l={l} d={d} programs={await programs(l)} />,
      actions: <><a href="#yonalish" className="btn-mint">{t.finder.title}<ArrowRight size={18} aria-hidden /></a>{season() === 'open' && <a href={live().links.register} target="_blank" rel="noopener noreferrer" className={ghost}>{t.apply}<ExternalLink size={16} aria-hidden /></a>}</>,
    };
  },
  eslatma: ({ l, d }) => ({ note: <SeasonNote l={l} d={d} /> }),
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
  const chairs = (await api<Faculty[]>('/faculties', l)).reduce((n, f) => n + f.chairs.length, 0), { ranks } = live();
  const box = 'min-h-44 p-5 sm:p-7', fact = (n: string, name: string, tone: string) => <div className={`@container flex flex-col justify-between gap-4 ${box} ${tone}`}><dt className="order-last leading-snug font-semibold">{name}</dt><dd className="font-display text-[clamp(1rem,21cqw,3rem)] leading-none whitespace-nowrap tabular-nums">{n}</dd></div>;
  return (
    <section>
      <div className="wall sm:grid-cols-[1.7fr_1fr]">
        {([['bosh', 'aspect-[16/10] size-full'], ['darvoza', 'aspect-[16/10] size-full sm:aspect-auto sm:min-h-0 sm:absolute sm:inset-0']] as const).map(([k, size]) => <div key={k} className="relative overflow-hidden bg-mist"><Picture name={k} sizes="(min-width: 640px) 560px, 100vw" className={`${size} object-cover`} /></div>)}
      </div>
      <dl className="wall mt-[var(--gap)] grid-cols-2 lg:grid-cols-4">
        {fact(String(s.founded), d.since.replace('{year}', String(s.founded)), 'bg-pine text-white')}{fact(String(chairs), d.facts.chairs, 'bg-leaf saroy:bg-mist')}{ranks.items.map((r, i) => <Fragment key={i}>{fact(r.value, `${ranks.short}, ${say(r.name, l)}`, i ? 'bg-sand saroy:bg-mist' : 'bg-sky saroy:bg-mist')}</Fragment>)}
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
  // Manzili admin panelda o'zgargan sahifa o'zining maxsus ko'rinishini saqlaydi
  const by = <T,>(all: Record<string, T>): T | undefined => all[[c.p.slug, ...c.p.aka].find((s) => Object.hasOwn(all, s)) ?? ''], level = by(PROGRAM_PAGES);
  if (!level) return { ...booklet(c), ...feed(c), ...(await by(PAGES)?.(c)) };
  const list = tracks(await programs(c.l), c.l, c.d).filter((x) => x.level === level);
  return { wide: list.length > 0 && <Finder tracks={list} {...finderWords(c.l, c.d)} /> };
}
