/**
 * Admin panelda o'zgaradigan hamma narsa: sayt yozuvlari, qabul raqamlari, hamkorlar, suratlar, havolalar.
 * Har so'rov boshida `loc()` (lib/api.ts) API'dan yangilab turadi, server komponentlari shu yerdan o'qiydi.
 * Brauzerdagi komponentlarga kerakli bo'lagi `useLive()` (components/live.tsx) orqali boradi.
 */
export type Locale = 'uz' | 'ru' | 'en' | 'cn';
export type T4 = Partial<Record<Locale, string>>;
export type Seats = [uz: number, ru: number];
type Part = { n: number; ball: number };
export type Links = { rectorBot: string; register: string; studyin: string };
export type Numbers = { founded: number; age: number; partners: number; countries: number; students: number; staff: number };
export type Live = {
  texts: Record<string, T4>; shots: Record<string, string>; links: Links; numbers: Numbers;
  intake: {
    year: string; feeYear: string; from?: string | null; to?: string | null;
    exam: { first: Part; second: Part; common: Part };
    fees: Record<'day' | 'evening' | 'master', { key: string; name: T4; without: number; with?: number | null }[]>;
    rows: { code: string; lang?: string | null; exam: [string, string]; day: Seats; evening?: Seats | null; angren?: Seats | null; fee: string; grant?: [number, number] | null }[];
  };
  partners: { country: string; name: string; site: string }[];
  ranks: { title: T4; short: string; items: { value: string; name: T4 }[] };
  addressees: { key: string; name: T4; match: string }[];
  org: { direct: string[]; wings: { match: string; units: string[] }[] };
};

const NONE: Part = { n: 0, ball: 0 };
/** API hali javob bermagan payt uchun: sayt ochilmasa ham, xato sahifasi chiqadi */
let now: Live = {
  texts: {}, shots: {}, links: { rectorBot: 'https://t.me/rektorga_xabar_bot', register: 'https://my.uzbmb.uz', studyin: '' }, numbers: { founded: 0, age: 0, partners: 0, countries: 0, students: 0, staff: 0 },
  intake: { year: '', feeYear: '', exam: { first: NONE, second: NONE, common: NONE }, fees: { day: [], evening: [], master: [] }, rows: [] },
  partners: [], ranks: { title: {}, short: '', items: [] }, addressees: [], org: { direct: [], wings: [] },
};
export const live = () => now;
export const setLive = (x: Live) => { now = x; };
export const say = (v: T4 | null | undefined, l: Locale) => v?.[l] || v?.uz || '';

/** Hisob faqat ma'lumot yangilanganda qaytadan yuradi */
export function fresh<T>(make: (x: Live) => T): () => T {
  let from: Live | null = null, value: T;
  return () => { if (from !== now) { value = make(now); from = now; } return value; };
}

/** "{year} kvotasi" dagi belgini almashtiradi */
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (all, k: string) => (k in v ? String(v[k]) : all));
/** Inglizcha va xitoychada 23,168, o'zbekcha va ruschada 23 168 */
export const money = (n: number, l: Locale) => (l === 'en' || l === 'cn' ? n.toLocaleString('en-US') : n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0'));

/** Qabul mavsumi, Toshkent vaqtida. Sanasi yozilmagan bo'lsa, yopiq: sayt eskirgan sana bilan chaqirmaydi */
export type Season = 'soon' | 'open' | 'closed';
export function season({ from, to }: Pick<Live['intake'], 'from' | 'to'> = now.intake, at = new Date()): Season {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(at);
  return !from || !to || day > to ? 'closed' : day < from ? 'soon' : 'open';
}

/** Nuqta kalitni bo'ladi, shuning uchun «v.b.» kabi lavozimda u boshqa belgi bilan yoziladi */
export const postKey = (name: string) => `site.post.${name.replaceAll('.', '․')}`;
export type Group = 'site' | 'page' | 'appeal' | 'privacy';
const made = new Map<string, { from: Live; day: string; value: unknown }>();
/** Matnlar: koddagi asl nusxasi ustiga admin panelda yozilgani qo'yiladi, ichidagi {founded}, {season} kabi belgilar to'ldiriladi */
export function worded<T>(group: Group, l: Locale, base: T): T {
  const id = `${group} ${l}`, old = made.get(id), when = season();
  if (old?.from === now && old.day === when) return old.value as T;
  const { texts, numbers, intake } = now, own = (key: string) => (Object.hasOwn(texts, key) ? texts[key]![l] : undefined);
  const put = (s: string) => (s.includes('{') ? s.replace(/\{(founded|age|partners|countries|students|staff|season)\}/g, (_, k: keyof Numbers | 'season') => (k === 'season' ? (when === 'closed' ? '' : intake.year) : k === 'founded' ? String(numbers.founded) : money(numbers[k], l))).trim() : s);
  const walk = (x: unknown, path: string): unknown => (typeof x === 'string' ? put(own(path) || x) : Array.isArray(x) ? x.map((y, i) => walk(y, `${path}.${i}`)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y, `${path}.${k}`)])) : x);
  const value = walk(base, group) as T;
  // Lavozim bazada o'zbekcha turadi: lug'atda yo'qlarining tarjimasi ham admin panelda yoziladi
  if (group === 'site') { const post = (value as { post: Record<string, string> }).post; for (const [key, v] of Object.entries(texts)) if (key.startsWith('site.post.') && v[l]) post[key.slice(10).replaceAll('․', '.')] = v[l]!; }
  made.set(id, { from: now, day: when, value });
  return value;
}
