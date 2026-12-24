/**
 * uzswlu.uz kontentini yangi bazaga ko'chiradi. Qayta ishga tushirish xavfsiz: yozuvlar slug bo'yicha yangilanadi,
 * yuklangan fayllar takror olinmaydi.
 *   npm run import -- [--only=pages,units,news] [--news-pages=3] [--no-media]
 * --news-pages=all — barcha yangiliklar (5300+; to'rt tilda bir necha soat oladi).
 */
import * as cheerio from 'cheerio';
import { eq } from 'drizzle-orm';
import { parseArgs } from 'node:util';
import { normalize, searchText } from '../common/text.js';
import { connect } from '../db/connect.js';
import { chairs, chairStaff, faculties, facultyStaff, LOCALES, pages, people, posts, slugAliases, type DocLink, type I18n, type Locale, type PersonCard } from '../db/schema.js';
import { findBySource, storeFile } from '../media/store.js';
import { absolute, internalPath, ORIGIN, parseMenu, parsePage, parsePeople, parsePost, parsePostList, parseUnit, type RawPage } from './parse.js';

const { values: args } = parseArgs({ options: { only: { type: 'string', default: 'pages,units,news' }, 'news-pages': { type: 'string', default: '3' }, 'no-media': { type: 'boolean', default: false } } });
const only = new Set(args.only.split(','));
const MEDIA_HOSTS = new Set(['uzswlu.uz', 'www.uzswlu.uz', 'hemis.uzswlu.uz']);
const { db, pool } = connect();
const warnings: string[] = [];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function request(url: string, headers: Record<string, string> = {}): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'uzswlu-web-importer/1.0', ...headers }, signal: AbortSignal.timeout(60_000) });
      if (r.status < 500 || attempt === 3) return r;
    } catch (e) { if (attempt === 3) throw e; }
    await sleep(1500 * attempt);
  }
}

// Sayt tilni cookie'da saqlaydi: har til uchun alohida sessiya.
const cookies = new Map<Locale, string>();
const homes = new Map<Locale, string>();
for (const l of LOCALES) {
  const r = await fetch(`${ORIGIN}/${l}`, { redirect: 'manual', headers: { 'user-agent': 'uzswlu-web-importer/1.0' } });
  cookies.set(l, r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; '));
  homes.set(l, r.status === 200 ? await r.text() : await (await request(ORIGIN + '/', { cookie: cookies.get(l)! })).text());
}
async function get(path: string, l: Locale): Promise<string | null> {
  const r = await request(ORIGIN + path, { cookie: cookies.get(l)! });
  await sleep(80);
  return r.ok ? r.text() : null;
}
async function getAll(path: string): Promise<Partial<Record<Locale, string>>> {
  const htmls = await Promise.all(LOCALES.map((l) => get(path, l)));
  return Object.fromEntries(LOCALES.map((l, i) => [l, htmls[i]]).filter(([, h]) => h));
}

const mediaCache = new Map<string, string>();
/** Eski saytning o'zida ham yo'q fayllar */
const dead = new Set<string>();
/** Faylni o'zimizga ko'chiradi; imkoni bo'lmasa eski manzilni qoldiradi. */
async function localize(url: string): Promise<string> {
  if (args['no-media'] || !/^https?:/.test(url) || !MEDIA_HOSTS.has(new URL(url).host)) return url;
  const hit = mediaCache.get(url) ?? (await findBySource(db, url));
  if (hit) return hit;
  let result = url;
  try {
    const r = await request(url);
    const len = Number(r.headers.get('content-length') ?? 0);
    if (!r.ok) { warnings.push(`${r.status} ${url}`); if (r.status === 404) dead.add(url); }
    else if (len > 100 * 1024 * 1024) { await r.body?.cancel(); warnings.push(`juda katta (${Math.round(len / 1e6)} MB) ${url}`); }
    else {
      const m = await storeFile(db, Buffer.from(await r.arrayBuffer()), { originalName: decodeURIComponent(new URL(url).pathname.split('/').pop() ?? 'fayl'), sourceUrl: url, legacyOffice: true });
      if (m) result = m.url; else warnings.push(`turi qabul qilinmadi ${url}`);
    }
  } catch (e) {
    // Parallel ishlayotgan import shu faylni hozirgina saqlagan bo'lishi mumkin
    const other = await findBySource(db, url);
    if (other) result = other; else warnings.push(`${(e as Error).message} ${url}`);
  }
  mediaCache.set(url, result);
  return result;
}
const photo = async (url: string | null) => { const u = url ? await localize(url) : null; return u?.startsWith('/uploads/') || args['no-media'] ? u : null; };

async function localizeHtml(html: string): Promise<string> {
  const $ = cheerio.load(html, null, false);
  for (const el of $('img').toArray()) {
    const u = absolute($(el).attr('src'));
    const src = u && (await localize(u));
    if (src && !dead.has(u)) $(el).attr('src', src); else $(el).remove();
  }
  for (const el of $('a[href]').toArray()) {
    const href = $(el).attr('href');
    const inner = internalPath(href), abs = absolute(href);
    if (inner) $(el).attr('href', inner).removeAttr('target').removeAttr('rel');
    else if (abs && MEDIA_HOSTS.has(new URL(abs).host) && /\/backend\//.test(abs)) {
      const url = await localize(abs);
      if (dead.has(abs)) $(el).replaceWith($(el).contents()); else $(el).attr('href', url);
    }
  }
  return $.html();
}
/** Tarjima bo'lmagan joyda sayt o'zbekchasini beradi: uni tarjima deb saqlamaymiz. */
const i18n = (get: (l: Locale) => string | undefined): I18n => {
  const uz = get('uz') ?? '';
  return Object.fromEntries(LOCALES.map((l) => [l, get(l)] as const).filter(([l, v]) => v && (l === 'uz' || normalize(v) !== normalize(uz))));
};
async function bodies(src: Partial<Record<Locale, { body: string }>>): Promise<I18n> {
  const raw = i18n((l) => src[l]?.body);
  return Object.fromEntries(await Promise.all(Object.entries(raw).map(async ([l, h]) => [l, await localizeHtml(h!)])));
}

async function importPages() {
  const menus = new Map(LOCALES.map((l) => [l, parseMenu(homes.get(l)!)]));
  const uzMenu = menus.get('uz')!;
  const names = new Map<string, I18n>();
  for (const [i, item] of uzMenu.entries()) {
    if (!item.slug) continue;
    names.set(item.slug, i18n((l) => (menus.get(l)!.length === uzMenu.length ? menus.get(l)![i]?.title : undefined)));
    for (const l of ['ru', 'en', 'cn'] as const) {
      const alias = menus.get(l)!.length === uzMenu.length ? menus.get(l)![i]?.slug : null;
      if (alias && alias !== item.slug) await db.insert(slugAliases).values({ alias, slug: item.slug }).onConflictDoNothing();
    }
  }
  const seeded = await db.select({ id: pages.id, slug: pages.slug, url: pages.externalUrl, title: pages.title }).from(pages);
  const queue: { slug: string; parentId: number | null; order: number; title?: I18n; depth: number }[] =
    seeded.filter((p) => !p.url).map((p) => ({ slug: p.slug, parentId: null, order: 0, title: names.get(p.slug) ?? p.title, depth: 0 }));
  const seen = new Set(seeded.map((p) => p.slug));
  const skip = new Set(['yangiliklar', 'news', 'aloqa', 'brm', 'staff', 'fakultetlar-va-kafedralar']);

  const listed: { id: number; body: I18n; kids: { slug: string; title?: I18n }[] }[] = [];

  const run = async (job: (typeof queue)[number]) => {
    const htmls = await getAll('/' + job.slug);
    if (!htmls.uz) { warnings.push(`sahifa ochilmadi /${job.slug}`); return; }
    const src = Object.fromEntries(Object.entries(htmls).map(([l, h]) => [l, parsePage(h)])) as Partial<Record<Locale, RawPage>>;
    const uz = src.uz!;
    const title = { ...i18n((l) => src[l]?.title), ...job.title };
    const at = <T,>(l: Locale, key: 'children' | 'documents' | 'staff', i: number) => (src[l]?.[key].length === uz[key].length ? (src[l]![key][i] as T) : undefined);
    const documents: DocLink[] = [];
    for (const [i, d] of uz.documents.entries()) {
      const url = await localize(d.url);
      if (!dead.has(d.url)) documents.push({ title: i18n((l) => at<{ title: string }>(l, 'documents', i)?.title), url });
    }
    const staff: PersonCard[] = [];
    for (const [i, s] of uz.staff.entries()) {
      const f = (k: 'name' | 'role' | 'note') => i18n((l) => at<Record<string, string>>(l, 'staff', i)?.[k]);
      staff.push({ name: f('name'), role: f('role'), note: f('note'), photo: await photo(s.photo), href: s.href });
    }
    const body = await bodies(src);
    const search = searchText(title, { ...body, uz: `${body.uz ?? ''} ${staff.map((s) => `${s.name.uz} ${s.role.uz}`).join(' ')} ${documents.map((d) => d.title.uz).join(' ')}` });
    const set = { title, body, documents, staff, search };
    const [row] = await db.insert(pages).values({ slug: job.slug, parentId: job.parentId, order: job.order, ...set })
      .onConflictDoUpdate({ target: pages.slug, set }).returning({ id: pages.id });
    const kids = [
      ...uz.children.map((c, i) => ({ slug: c.slug, title: i18n((l) => at<{ title: string }>(l, 'children', i)?.title) as I18n | undefined, i })),
      ...uz.staff.flatMap((s, i) => (s.href && /^\/[\w-]+$/.test(s.href) ? [{ slug: s.href.slice(1), title: undefined, i }] : [])),
    ];
    listed.push({ id: row!.id, body, kids: kids.filter((k) => k.title && !skip.has(k.slug)) });
    for (const k of kids) {
      if (seen.has(k.slug) || skip.has(k.slug) || job.depth >= 4) continue;
      seen.add(k.slug);
      queue.push({ slug: k.slug, parentId: row!.id, order: k.i, title: k.title, depth: job.depth + 1 });
    }
    console.log(`sahifa /${job.slug}  (hujjat ${documents.length}, xodim ${staff.length}; navbatda ${queue.length})`);
  };
  // Oltitadan parallel: navbat ish davomida to'lib boradi
  while (queue.length) await Promise.all(queue.splice(0, 6).map(run));

  // Eski saytda bitta sahifa bir necha ro'yxatda turishi mumkin, bizda esa ota sahifa bitta:
  // boshqa ota ostidagi sahifalarga matn ichida havola qoldiramiz.
  const parent = new Map((await db.select({ slug: pages.slug, parentId: pages.parentId }).from(pages)).map((p) => [p.slug, p.parentId]));
  for (const { id, body, kids } of listed) {
    const other = kids.filter((k) => parent.has(k.slug) && parent.get(k.slug) !== id);
    if (!other.length) continue;
    const list = (l: Locale) => `<ul>${other.map((k) => cheerio.load('<li><a></a></li>', null, false)).map(($, i) => { $('a').attr('href', '/' + other[i]!.slug).text(other[i]!.title![l] ?? other[i]!.title!.uz ?? other[i]!.slug); return $.html(); }).join('')}</ul>`;
    const next = Object.fromEntries(LOCALES.filter((l) => l === 'uz' || body[l] || other.some((k) => k.title![l])).map((l) => [l, (body[l] ?? body.uz ?? '') + list(l)]));
    await db.update(pages).set({ body: next }).where(eq(pages.id, id));
  }
}

async function savePeople(html: string, unit: string) {
  const list = parsePeople(html, unit);
  for (const p of list) {
    const set = { name: p.name, search: normalize(p.name), photo: await photo(p.photo) };
    await db.insert(people).values({ id: p.id, ...set }).onConflictDoUpdate({ target: people.id, set });
  }
  return list;
}

async function importUnits() {
  let order = 0;
  for (const f of await db.select().from(faculties).orderBy(faculties.order)) {
    const htmls = await getAll('/faculty/' + f.slug);
    if (!htmls.uz) { warnings.push(`fakultet ochilmadi ${f.slug}`); continue; }
    const src = Object.fromEntries(Object.entries(htmls).map(([l, h]) => [l, parseUnit(h)])) as Partial<Record<Locale, ReturnType<typeof parseUnit>>>;
    await db.update(faculties).set({ body: await bodies(src) }).where(eq(faculties.id, f.id));
    const staff = await savePeople(htmls.uz, src.uz!.title);
    await db.delete(facultyStaff).where(eq(facultyStaff.facultyId, f.id));
    if (staff.length) await db.insert(facultyStaff).values(staff.map((p, i) => ({ facultyId: f.id, personId: p.id, position: p.position, order: i })));

    for (const [i, c] of src.uz!.chairs.entries()) {
      const name = i18n((l) => (src[l]?.chairs.length === src.uz!.chairs.length ? src[l]!.chairs[i]?.name : undefined));
      const ch = await getAll('/chair/' + c.slug);
      const cs = Object.fromEntries(Object.entries(ch).map(([l, h]) => [l, parseUnit(h)])) as Partial<Record<Locale, ReturnType<typeof parseUnit>>>;
      const set = { name, facultyId: f.id, body: await bodies(cs), order: order++ };
      const [row] = await db.insert(chairs).values({ slug: c.slug, ...set }).onConflictDoUpdate({ target: chairs.slug, set }).returning({ id: chairs.id });
      const members = ch.uz ? await savePeople(ch.uz, c.name) : [];
      await db.delete(chairStaff).where(eq(chairStaff.chairId, row!.id));
      if (members.length) await db.insert(chairStaff).values(members.map((p, j) => ({ chairId: row!.id, personId: p.id, position: p.position, order: j })));
      console.log(`kafedra ${c.slug}: ${members.length} xodim`);
    }
    console.log(`fakultet ${f.slug}: ${staff.length} xodim, ${src.uz!.chairs.length} kafedra`);
  }
  const all = await get('/staff', 'uz');
  if (all) console.log(`umumiy röyxat: ${(await savePeople(all, '')).length} xodim`);
}

async function importNews() {
  const max = args['news-pages'] === 'all' ? Infinity : Number(args['news-pages']);
  for (const [tab, kind] of [[1, 'news'], [2, 'event'], [3, 'announcement']] as const) {
    const done = new Set<string>();
    for (let page = 1; page <= max; page++) {
      const list = parsePostList((await get(`/yangiliklar?tab=${tab}&q=&page=${page}`, 'uz')) ?? '');
      const fresh = list.filter((s) => !done.has(s));
      if (!fresh.length) break;
      for (const slug of fresh) {
        done.add(slug);
        if ((await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug))).length) continue;
        const htmls = await getAll('/news/' + encodeURI(slug));
        if (!htmls.uz) { warnings.push(`yangilik ochilmadi ${slug}`); continue; }
        const src = Object.fromEntries(Object.entries(htmls).map(([l, h]) => [l, parsePost(h)])) as Partial<Record<Locale, ReturnType<typeof parsePost>>>;
        const uz = src.uz!;
        if (!uz.title) { warnings.push(`sarlavhasiz yangilik ${slug}`); continue; }
        if (!uz.publishedAt) warnings.push(`sanasi topilmadi ${slug}`);
        const title = i18n((l) => src[l]?.title), body = await bodies(src);
        await db.insert(posts).values({ slug, kind, title, body, cover: await photo(uz.cover), author: uz.author, status: 'published', publishedAt: uz.publishedAt ?? new Date(0), search: searchText(title, body) }).onConflictDoNothing();
      }
      console.log(`${kind}: ${page}-sahifa, jami ${done.size}`);
    }
  }
}

if (only.has('pages')) await importPages();
if (only.has('units')) await importUnits();
if (only.has('news')) await importNews();
await pool.end();
console.log(`\nTayyor. Ogohlantirishlar: ${warnings.length}`);
for (const w of warnings) console.log(' -', w);
