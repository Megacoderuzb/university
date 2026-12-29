import 'server-only';
import { notFound } from 'next/navigation';
import type { Locale } from './i18n';
import { keeper } from './keep';
import { setLive, type Live, type T4 } from './live';
import { place, setLook } from './look';

const API = process.env.API_URL ?? 'http://localhost:4000';

export type Kind = 'news' | 'event' | 'announcement' | 'statement';
export type Post = { slug: string; kind: Kind; title: string; excerpt: string; cover: string | null; publishedAt: string; eventAt: string | null };
export type PostList = { items: Post[]; total: number; page: number; size: number };
export type PostFull = Post & { body: string; untranslated: boolean; author: string | null; more: Post[] };
export type MenuItem = { slug: string; title: string; url: string | null };
export type MenuGroup = { key: string; title: string; items: MenuItem[] };
export type Site = {
  /** `items`: guruhga ajratilmagan sahifalar. `hidden`: yuqori menyuda ko'rinmaydigan bo'lim */
  menu: (MenuGroup & { hidden: boolean; groups: MenuGroup[] })[];
  settings: {
    hotline: { phone: string; ext: string }; emails: string[];
    /** Qabul komissiyasi: `lines` ichki raqamlari */
    admission?: { phone: string; hours: T4; telegram: string; lines: { name: T4; ext: string }[] };
    stats: { staff: number; students: number; founded: number; partners: number };
    buildings: { name: T4; address: T4; phone: string; map: string; photo?: string | null; study?: number | null; dorm?: number | null; area?: number | null; green?: number | null }[];
    services: { name: string; url: string; key: string; title?: T4; hint?: T4 }[]; social: Record<string, string>;
    footer: { useful: { name: T4; url: string }[]; state: { name: T4; url: string }[] };
  };
};
export type Page = {
  slug: string; title: string; body: string; untranslated: boolean; sectionKey: string | null;
  /** Matni admin panelda oxirgi marta o'zgartirilgan sana, tegilmagan bo'lsa null */
  editedAt: string | null; image: string | null;
  /** Oldingi manzillari */ aka: string[];
  documents: { title: string; url: string }[];
  /** `unit`: kartadagi havola ochadigan sahifaning nomi */
  staff: { name: string; role: string; note: string; photo: string | null; href: string | null; unit: string }[];
  children: (MenuItem & { docs: number; pages: number; people: number })[]; siblings: MenuItem[];
  /** Yuqoridagi sahifalar, eng tepadagisidan boshlab */
  trail: { slug: string; title: string }[];
};
export type Ref = { slug: string; name: string };
export type Member = { id: number; name: string; photo: string | null; position: string; email?: string | null };
type Head = { id: number; name: string; photo: string | null };
/** `office`: fakultet emas, bo'lim */
export type Faculty = Ref & { image: string | null; office: boolean; dean: Head | null; chairs: Ref[] };
/** `named`: matn boshidagi aloqa qatorlari hozirgi rahbarniki */
export type FacultyFull = Ref & { named: boolean; image: string | null; body: string; untranslated: boolean; staff: Member[]; chairs: (Ref & { people: number; head: Head | null })[] };
export type Person = Head & { email: string | null; phone: string | null; bio: string; untranslated: boolean; positions: { position: string; unit: string; href: string }[]; mates: Member[] };
export type Chair = Ref & { named: boolean; body: string; untranslated: boolean; staff: Member[]; faculty: Ref | null; near: Ref[] };
export type Program = { code: string; level: 'bachelor' | 'master'; form: 'day' | 'evening' | 'external'; language: string | null; name: string; standard: string | null; plan: string | null };

const read = keeper(async (url) => {
  const r = await fetch(url, { headers: { 'x-internal-key': process.env.INTERNAL_KEY ?? '' }, cache: 'no-store', signal: AbortSignal.timeout(10_000) });
  return { status: r.status, text: await r.text() };
});

export async function api<T>(path: string, locale: Locale, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const u = new URL(`${API}/v1${path}`);
  u.searchParams.set('lang', locale);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') u.searchParams.set(k, String(v));
  const { status, text } = await read(u.href);
  if (status === 404 || status === 400) notFound();
  if (status !== 200) throw new Error(`API ${status}: ${path}`);
  return JSON.parse(text) as T;
}

export type LP<P = object> = { params: Promise<{ locale: string } & P>; searchParams: Promise<Record<string, string | string[] | undefined>> };
let last = '';
/** Admin panelda o'zgargan yozuv, raqam va suratlarni olib keladi */
export async function refresh() {
  const r = await read(`${API}/v1/live`).catch(() => null);
  if (r?.status === 200 && r.text !== last) { setLive(JSON.parse(r.text) as Live); last = r.text; }
}
/** Manzildagi til. Ko'rinishini ham shu yerda eslab qoladi: har sahifa ishni shundan boshlaydi */
export async function loc(s: string): Promise<Locale> { const at = place(s); if (!at) notFound(); await refresh(); setLook(at.look); return at.l; }
export const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
export const pageNo = (v: string | string[] | undefined) => Math.min(10_000, Math.max(1, Number.parseInt(str(v), 10) || 1));
export const site = (l: Locale) => api<Site>('/site', l);

export type Node = { id: number; slug: string; title: string; parentId: number | null; section: string | null; url: string | null; docs: number; aka: string[] };
export const tree = (l: Locale) => api<Node[]>('/tree', l);
/** Berilgan sahifalardan borlarini, shu tartibda, joriy tildagi nomi bilan qaytaradi */
export const pickPages = (all: Node[], slugs: string[]) => slugs.flatMap((s) => { const n = all.find((x) => x.slug === s || x.aka.includes(s)); return n ? [{ title: n.title, to: n.url ?? `/${n.slug}`, docs: n.docs }] : []; });
