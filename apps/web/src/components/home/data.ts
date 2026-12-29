import { api, site, type Faculty, type Page, type Post, type PostList, type Program } from '@/lib/api';
import { contacts } from '@/lib/contacts';
import { dict, href, plural, type Locale } from '@/lib/i18n';
import { intakes, total } from '@/lib/intake';
import { live, say, season } from '@/lib/live';
import { fill, money, pageText } from '@/lib/page-text';
import { lands as countries } from '@/lib/partners';
import { brief, NATIVE } from '@/lib/tongues';
import { taughtLangs, tracks } from '@/lib/tracks';
import { seasonLine } from '../season';

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Son va so'z: xitoychada orasi ochilmaydi */
export const count = (l: Locale, n: number, forms: string[]) => `${money(n, l)}${l === 'cn' ? '' : ' '}${plural(l, n, forms)}`;

/** Bosh sahifaning mazmuni: uchala ko'rinishda bir xil, faqat chizilishi boshqa (koshin.tsx, saroy.tsx, ovoz.tsx) */
export async function homeData(l: Locale) {
  const d = dict(l), t = pageText(l), { intake, links, ranks } = live();
  const [s, programs, life, soon, ann, office, units] = await Promise.all([
    site(l), api<Program[]>('/programs', l), api<Post[]>('/posts/life', l), api<Post[]>('/posts/calendar', l, { size: 4 }),
    api<PostList>('/posts', l, { kind: 'announcement', size: 12 }), api<Page>('/pages/rektorat', l), api<Faculty[]>('/faculties', l),
  ]);
  const st = s.settings.stats, student = s.settings.services.find((x) => x.key === 'student'), man = office.staff[0];
  // Dasturlar va tillar soni /dasturlar sahifasidagi bilan bitta hisobdan
  const all = tracks(programs, l, d), tongues = taughtLangs(all).map((x) => ({ ...x, name: up(brief(d.tongue[x.code])), native: NATIVE[x.code], to: href(l, `/dasturlar?language=${x.code}`) })).sort((a, b) => b.n - a.n);
  // Katta joyda suratli xabar turadi: eng yangisining surati bo'lmasa, keyingisi oldinga o'tadi
  const lead = life.find((p) => p.cover) ?? life[0];
  const lands = countries(l).map((x) => ({ code: x.code, name: x.name, n: x.list.length, to: href(l, `/xalqaro-aloqalar#hamkorlar-${x.code}`) }));
  return {
    l, d, t, s: s.settings, st, links, tongues, lands, soon,
    line: [count(l, tongues.length, d.count.langs), count(l, all.length, d.count.programs), count(l, st.students, d.count.students)].join(l === 'cn' ? '，' : ', ') + (l === 'cn' ? '。' : '.'),
    tasks: [
      { to: href(l, '/qabul-20262027'), name: d.admission, hint: d.quick.admission },
      ...(student ? [{ to: student.url, name: d.svc.student!, hint: d.quick.student }] : []),
      { to: href(l, '/xalqaro-talabalar-va-oeqituvcilar-ucun'), name: d.forIntl, hint: d.quick.intl },
      { to: href(l, '/murojaat'), name: d.quick.rector, hint: d.quick.rectorHint },
    ],
    ranks: ranks.items.map((r) => ({ value: r.value, field: say(r.name, l), name: `${ranks.short}, ${say(r.name, l)}` })), rankTitle: say(ranks.title, l),
    lead, stories: lead ? life.filter((p) => p !== lead).slice(0, 4) : [],
    // Kuni belgilangan e'lonlar taqvimda turadi, bu yerda takrorlanmaydi
    notes: ann.items.filter((p) => !p.eventAt).slice(0, soon.length ? 3 : 4),
    rector: man && { ...man, hours: contacts(man.note ?? '').hours },
    faculties: units.filter((f) => !f.office).map((f) => ({ slug: f.slug, name: f.name, to: href(l, `/faculty/${f.slug}`), dean: f.dean, chairs: f.chairs.length ? count(l, f.chairs.length, d.units.chairs) : '' })),
    /** Qabul: hozir ochiqmi, o'rinlar soni va kerakli sahifalar */
    season: { now: season(), line: seasonLine(l, d), data: fill(d.season.short, { year: intake.year }), to: href(l, '/qabul-20262027') },
    seats: [[money(total('day'), l), t.hero.facts.day], [money(total('evening'), l), t.hero.facts.evening], [String(intakes().length), t.hero.facts.tracks]] as [string, string][],
    steps: [
      { to: href(l, '/qabul-20262027#yonalish'), name: t.finder.title }, { to: href(l, '/qabul-20262027#ball'), name: t.score.title }, { to: href(l, '/qabul-kvotasi-intro'), name: fill(t.quota.title, { year: intake.year }) },
      { to: href(l, '/toelov-kontrakt-miqdori'), name: fill(t.fee.title, { year: intake.feeYear }) }, { to: href(l, '/talim-grantlar-soni'), name: fill(t.grant.title, { year: intake.feeYear }) },
    ],
  };
}
export type HomeData = Awaited<ReturnType<typeof homeData>>;

/** "Ism familiya: nima bo'lishi" sarlavhasi ikki qatorga ajraladi */
export function halves(title: string): [string, string] {
  const m = /^(.{3,80}?)(?:: |：)(.+)$/su.exec(title);
  return m ? [m[1]!, m[2]!.charAt(0).toUpperCase() + m[2]!.slice(1)] : [title, ''];
}
