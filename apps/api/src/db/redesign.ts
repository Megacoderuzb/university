import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { searchText } from '../common/text.js';
import { UPLOAD_ROOT, writeThumb } from '../media/store.js';
import type { Tx } from './fixes.js';
import { MENU_GROUPS, MENU_LINKS } from './menu-groups.js';
import { PAGE_NAMES } from './page-names.js';
import { POST_NAMES } from './post-names.js';
import { media, pages, posts, sections, slugAliases, type I18n, type Locale } from './schema.js';

const SEED = new URL('../../../seed/', import.meta.url);
type Seed = {
  media: { path: string; originalName: string; width: number; height: number; size: number; sourceUrl: string }[];
  posts: { slug: string; publishedAt: string; author: string | null; featured: boolean; cover: string; title: I18n; body: I18n }[];
};

/** Harflarning ko'pi bosh harf bo'lsa, sarlavha baqirib yozilgan */
const loud = (t: string) => { const up = t.match(/\p{Lu}/gu)?.length ?? 0, low = t.match(/\p{Ll}/gu)?.length ?? 0; return up > 3 && up > low; };
const calm = (t: string) => t.charAt(0) + t.slice(1).toLowerCase();
/** Bir necha e'londa aynan takrorlangan yoki xato ko'chgan sarlavhalar */
const VAGUE = /^(Dissertatsiya işining|Расширенное кафедральное|Extended meeting of Departments|博士学位论文讨论系部|Yetakçi taşkilot|Обсуждение докторской|Discussion of dissertation|牵头机构将于|2026-yil uçun izlanuvçilar faoiliyati)/;

/** Menyu besh bo'lim va guruhlarga ajraladi. Ro'yxatda yo'q sahifalar o'z bo'limida qoladi. */
async function menu(tx: Tx) {
  const updatedAt = sql`${pages.updatedAt}`;
  // Magistratura bo'limining «Dasturlar» hujjatlari /dasturlar manzilida edi, u yerda esa ta'lim dasturlari ochiladi: hujjatlarga kirib bo'lmasdi
  await tx.update(pages).set({ slug: 'magistratura-oquv-dasturlari', updatedAt }).where(and(eq(pages.slug, 'dasturlar'), isNull(pages.externalUrl)));
  await tx.insert(pages).values(MENU_LINKS.map(({ slug, url, title }) => ({ slug, externalUrl: url, title, search: searchText(title, {}) }))).onConflictDoNothing();
  for (const [order, { key, title, groups }] of MENU_GROUPS.entries()) {
    await tx.insert(sections).values({ key, title, order }).onConflictDoUpdate({ target: sections.key, set: { title, order } });
    for (const [i, g] of groups.entries()) {
      await tx.insert(sections).values({ key: g.key, title: g.title, parentKey: key, order: i }).onConflictDoNothing();
      for (const [j, slug] of g.pages.entries()) await tx.update(pages).set({ sectionKey: g.key, order: j, updatedAt }).where(eq(pages.slug, slug));
    }
  }
  await tx.update(sections).set({ hidden: true, order: MENU_GROUPS.length }).where(eq(sections.key, 'sdg'));

  // «Ilmiy faoliyat» faqat ichki sahifalar ro'yxati edi. Ular endi menyuning o'zida, eski manzil tadqiqotlar sahifasiga olib boradi.
  const [box] = await tx.select({ id: pages.id }).from(pages).where(and(eq(pages.slug, 'ilmiy-faoliyat'), eq(pages.documents, []), eq(pages.staff, []), sql`coalesce(${pages.body}->>'uz', '') = ''`));
  if (!box) return;
  const inMenu = MENU_GROUPS.flatMap((s) => s.groups.flatMap((g) => g.pages));
  await tx.update(pages).set({ parentId: null, updatedAt }).where(and(eq(pages.parentId, box.id), inArray(pages.slug, inMenu)));
  const [left] = await tx.select({ id: pages.id }).from(pages).where(eq(pages.parentId, box.id)).limit(1);
  if (left) return;
  await tx.update(pages).set({ status: 'draft', updatedAt }).where(eq(pages.id, box.id));
  await tx.insert(slugAliases).values({ alias: 'ilmiy-faoliyat', slug: 'ilmiy-tadqiqot-faoliyati' }).onConflictDoNothing();
}

/** Xato tarjima qilingan nomlar almashadi, tutuq belgisi va qo'shtirnoq hamma joyda bir xil bo'ladi */
async function pageNames(tx: Tx) {
  for (const p of await tx.select({ id: pages.id, slug: pages.slug, title: pages.title, body: pages.body }).from(pages)) {
    const title = Object.fromEntries(Object.entries(p.title).map(([l, t]) => {
      const fix = PAGE_NAMES[p.slug]?.[l as Locale];
      return [l, (fix && t.trim() === fix[0] ? fix[1] : t).replace(/(?<=\p{L})'(?=\p{L})/gu, '’').replace(/"([^"]+)"/g, '“$1”')];
    }));
    if (JSON.stringify(title) !== JSON.stringify(p.title)) await tx.update(pages).set({ title, search: searchText(title, p.body), updatedAt: sql`${pages.updatedAt}` }).where(eq(pages.id, p.id));
  }
}

async function postNames(tx: Tx) {
  for (const p of await tx.select().from(posts)) {
    const known = POST_NAMES[/\d+$/.exec(p.slug)?.[0] ?? ''];
    const title = Object.fromEntries(Object.entries(p.title).map(([l, t]) => [l, loud(t) || VAGUE.test(t) ? known?.title[l as Locale] ?? (p.kind === 'event' ? calm(t) : t) : t]));
    const eventAt = p.eventAt ?? (known?.eventAt ? new Date(known.eventAt) : null);
    if (eventAt === p.eventAt && JSON.stringify(title) === JSON.stringify(p.title)) continue;
    await tx.update(posts).set({ title, eventAt, search: searchText(title, p.body), updatedAt: sql`${posts.updatedAt}` }).where(eq(posts.id, p.id));
  }
}

/** uzswlu.uz dagi 2026-yil kuzgi tadbirlar: matni to'rt tilda, suratlari seed/photos da */
async function eventPosts(tx: Tx) {
  const seed = JSON.parse(await readFile(new URL('tadbirlar.json', SEED), 'utf8')) as Seed;
  for (const m of seed.media) {
    const file = join(UPLOAD_ROOT, m.path);
    if (!existsSync(file)) {
      await mkdir(dirname(file), { recursive: true });
      await copyFile(new URL(`photos/${m.path}`, SEED), file);
      await writeThumb(file, await readFile(file));
    }
    await tx.insert(media).values({ ...m, mime: 'image/webp' }).onConflictDoNothing();
  }
  await tx.insert(posts).values(seed.posts.map((p) => ({ ...p, kind: 'news' as const, status: 'published' as const, publishedAt: new Date(p.publishedAt), search: searchText(p.title, p.body) }))).onConflictDoNothing();
}

export async function redesign(tx: Tx) {
  await menu(tx);
  await pageNames(tx);
  await postNames(tx);
  await eventPosts(tx);
}
