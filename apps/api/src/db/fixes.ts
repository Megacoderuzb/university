import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { pageSearch, searchText } from '../common/text.js';
import { CN_CHAIRS, CN_FACULTIES, CN_PAGES } from './cn-names.js';
import type { connect } from './connect.js';
import { docTitle } from './doc-titles.js';
import { oneTruth } from './one-truth.js';
import { redesign } from './redesign.js';
import { chairs, faculties, pages, posts, settings, type I18n } from './schema.js';
import { latin, tidy } from './tidy.js';

/** Eski saytda ham matni bo'lmagan menyu sahifalari. O'chirilmaydi, qoralamaga olinadi: matn kelsa, admin panelda qayta yoqiladi. */
export const EMPTY_PAGES = ['toelov-kontrakt-sartnomalari', 'kontingent', 'talabalarga-eslatma', 'rektor-tabrigi', 'online-translatsiya'];

/** Eski sayt tarjima yo'q joyga universitetning o'zbekcha nomini yozib qo'ygan. Tarjimasi bo'lmasa, soxta nom olib tashlanadi. */
function fixCn({ cn, ...rest }: I18n, name: string | undefined): I18n {
  if (cn?.trim() && !/^O.?zbekiston davlat jahon tillari universiteti$/.test(cn.trim())) return { cn, ...rest };
  return name ? { cn: name, ...rest } : rest;
}

/** ma`lumot → ma’lumot. Teg ichiga (havola, manzil) tegilmaydi */
const apostrophe = (html: string) => html.split(/(<[^>]+>)/).map((x, i) => (i % 2 ? x : x.replace(/(?<=\p{L})`(?=\p{L})/gu, '’'))).join('');
const fixText = (v: I18n): I18n => Object.fromEntries(Object.entries(v).map(([l, t]) => [l, apostrophe(t)]));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

type Db = ReturnType<typeof connect>['db'];
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

async function names(tx: Tx) {
  // Texnik tuzatish: sahifadagi «yangilangan» sanasi o'zgarmasin
  const updatedAt = sql`${pages.updatedAt}`;
  const blank = (c: typeof pages.body) => sql`not exists (select 1 from jsonb_each_text(${c}) t where trim(t.value) <> '')`;
  await tx.update(pages).set({ status: 'draft', updatedAt }).where(and(
    inArray(pages.slug, EMPTY_PAGES), isNull(pages.externalUrl), blank(pages.body),
    eq(pages.documents, []), eq(pages.staff, []),
    sql`not exists (select 1 from pages c where c.parent_id = ${pages.id})`,
  ));

  for (const p of await tx.select({ id: pages.id, slug: pages.slug, title: pages.title, body: pages.body, documents: pages.documents }).from(pages)) {
    const title = fixCn(fixText(p.title), CN_PAGES[p.slug]), body = fixText(p.body);
    const documents = p.documents.map((d) => ({ ...d, title: fixText(d.title) }));
    if (same([title, body, documents], [p.title, p.body, p.documents])) continue;
    await tx.update(pages).set({ title, body, documents, search: searchText(title, body), updatedAt }).where(eq(pages.id, p.id));
  }
  for (const [table, list] of [[faculties, CN_FACULTIES], [chairs, CN_CHAIRS]] as const) {
    for (const p of await tx.select({ id: table.id, slug: table.slug, name: table.name, body: table.body }).from(table)) {
      const name = fixCn(fixText(p.name), list[p.slug]), body = fixText(p.body);
      if (!same([name, body], [p.name, p.body])) await tx.update(table).set({ name, body }).where(eq(table.id, p.id));
    }
  }
}

/** Lotincha so'z ichida qolib ketgan kirill harflari: «Muvofiqlaşтирuvçi» → «Muvofiqlaştiruvçi». Butunlay kirillcha so'zga tegilmaydi */
export const mixed = (html: string) => html.split(/(<[^>]+>)/).map((x, i) => (i % 2 ? x : x.replace(/[\p{L}’]+/gu, (w) => (/\p{sc=Latin}/u.test(w) ? latin(w) : w)))).join('');

async function letters(tx: Tx) {
  for (const p of await tx.select({ id: pages.id, title: pages.title, body: pages.body }).from(pages)) {
    if (!p.body.uz || mixed(p.body.uz) === p.body.uz) continue;
    const body = { ...p.body, uz: mixed(p.body.uz) };
    await tx.update(pages).set({ body, search: searchText(p.title, body), updatedAt: sql`${pages.updatedAt}` }).where(eq(pages.id, p.id));
  }
  for (const c of await tx.select({ id: chairs.id, body: chairs.body }).from(chairs)) if (c.body.uz && mixed(c.body.uz) !== c.body.uz) await tx.update(chairs).set({ body: { ...c.body, uz: mixed(c.body.uz) } }).where(eq(chairs.id, c.id));
}

/** Boshqa universitet saytidan matn bilan birga ko'chib qolgan havola: matni qoladi */
const FOREIGN = /<a [^>]*href="https:\/\/buxdu\.uz\/[^>]*>([\s\S]*?)<\/a>/g;
/** Eski saytda havolasi yo'qolgan yagona band: nizomning o'ziga ulanadi */
const STATUTE = /^<ul><li>([^<]+)<\/li><\/ul>$/;

async function docNames(tx: Tx) {
  const all = await tx.select({ id: pages.id, slug: pages.slug, url: pages.externalUrl, body: pages.body, documents: pages.documents }).from(pages), statute = all.find((p) => p.slug === 'universitet-nizomi')?.url;
  for (const p of all) {
    const involved = statute && /^(?:staff|student)-involvement-in-research-and-community-service$/.test(p.slug);
    const body: I18n = Object.fromEntries(Object.entries(p.body).map(([l, t]) => { const x = t.replace(FOREIGN, '$1'); return [l, involved ? x.trim().replace(STATUTE, `<ul><li><a href="${statute}" target="_blank" rel="noopener noreferrer">$1</a></li></ul>`) : x]; }));
    const documents = p.documents.map((d) => ({ ...d, title: docTitle(d.title) }));
    if (!same([body, documents], [p.body, p.documents])) await tx.update(pages).set({ body, documents, updatedAt: sql`${pages.updatedAt}` }).where(eq(pages.id, p.id));
  }
}

/** Boshqa saytlardagi o'lik havolalar: manzili ko'chganlari yangisiga ulanadi, ochilmaydiganlari oddiy matn bo'ladi */
export const alive = (html: string) => html
  .replace(/https:\/\/anjumanlar\.uz\/conference\/\d+/g, 'https://anjumanlar.uz/conferences')
  .replace(/https?:\/\/ish3\.mehnat\.uz\//g, 'https://ish.mehnat.uz/')
  .replace(/http:\/\/<\/strong>(?=<a href="http:\/\/www\.daraja\.)/g, '</strong>')
  .replace(/(?:http:\/\/)?www\.daraja\.ilmiy\.uz/g, (x) => (x.startsWith('http') ? 'https://' : '') + 'daraja.ilmiy.uz')
  .replace(/(?:<a [^>]*>)?https:\/\/OTT\.mehnat\.uz(?:<\/a>)?/g, 'OTT.mehnat.uz')
  .replace(/ *<u>C<\/u><a href="http:\/\/admin\.uzswlu\.uz\/[^>]*>.*?<\/a>/g, '');

const STATEMENT: I18n = { ru: 'Официальное заявление', en: 'Official statement', cn: '官方声明' };
async function links(tx: Tx) {
  for (const p of await tx.select({ id: pages.id, body: pages.body }).from(pages)) {
    const body: I18n = Object.fromEntries(Object.entries(p.body).map(([l, t]) => [l, alive(t)]));
    if (!same(body, p.body)) await tx.update(pages).set({ body, updatedAt: sql`${pages.updatedAt}` }).where(eq(pages.id, p.id));
  }
  for (const p of await tx.select({ id: posts.id, title: posts.title, body: posts.body }).from(posts)) {
    const title = { ...STATEMENT, ...p.title };
    if (p.title.uz === 'Rasmiy munosabat' && !same(title, p.title)) await tx.update(posts).set({ title, search: searchText(title, p.body), updatedAt: sql`${posts.updatedAt}` }).where(eq(posts.id, p.id));
  }
}

/** Qidiruv matni qayta yoziladi: endi kirillcha so'rov ham, hujjat va xodim nomlari ham topiladi */
async function searchable(tx: Tx) {
  for (const p of await tx.select().from(pages)) await tx.update(pages).set({ search: pageSearch(p), updatedAt: sql`${pages.updatedAt}` }).where(eq(pages.id, p.id));
  for (const p of await tx.select({ id: posts.id, title: posts.title, body: posts.body }).from(posts)) await tx.update(posts).set({ search: searchText(p.title, p.body), updatedAt: sql`${posts.updatedAt}` }).where(eq(posts.id, p.id));
}

const STEPS: [key: string, note: string, run: (tx: Tx) => Promise<void>][] = [
  ['_fix_1', 'bo‘sh sahifalar yashirildi, xitoycha nomlar yozildi', names],
  ['_fix_2', 'menyu guruhlandi, sarlavhalar tuzatildi, tadbir suratlari qo‘shildi', redesign],
  ['_fix_3', 'ism va sarlavhalar oddiy yozuvga o‘tdi, bo‘sh sahifalar yashirildi', tidy],
  ['_fix_4', 'lotincha so‘zlardagi kirill harflari tuzatildi', letters],
  ['_fix_5', 'hujjat nomlari o‘zbekchalashtirildi va xatolari tuzatildi', docNames],
  ['_fix_6', 'boshqa saytlardagi o‘lik havolalar tuzatildi', links],
  ['_fix_7', 'sonlar va tashkil etilgan yil bitta joyga yig‘ildi, rasmiy munosabatlar alohida bo‘limga o‘tdi', oneTruth],
  ['_fix_8', 'qidiruv matni yangilandi', searchable],
];

/** Bir martalik tuzatishlar. Bazada belgisi qoladi: qayta ishga tushganda admin paneldagi keyingi o'zgarishlarga tegmaydi. Bajarilganlari qaytadi. */
export async function applyFixes(db: Db): Promise<string[]> {
  const done: string[] = [];
  for (const [key, note, run] of STEPS) {
    await db.transaction(async (tx) => {
      const [first] = await tx.insert(settings).values({ key, value: new Date().toISOString() }).onConflictDoNothing().returning({ key: settings.key });
      if (!first) return;
      await run(tx);
      done.push(note);
    });
  }
  return done;
}
