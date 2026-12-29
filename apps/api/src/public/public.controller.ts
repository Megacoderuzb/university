import { Controller, Get, Header, Inject, NotFoundException, Param, ParseIntPipe, Query } from '@nestjs/common';
import { and, asc, type AnyColumn, count, desc, eq, gt, ilike, inArray, isNotNull, isNull, lte, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import { Lang, Zod } from '../common/http.js';
import { fillNumbers, numbersOf, withDefaults, type SettingKey } from '../common/site-data.js';
import { around, cut, normalize, pick, stripHtml } from '../common/text.js';
import { DB, type Db } from '../db/db.module.js';
import {
  chairs, chairStaff, faculties, facultyStaff, pages, people, postKindEnum, posts, programs, sections, settings, slugAliases, type I18n, type Locale,
} from '../db/schema.js';
import { FILE_PAGES, programFiles } from './program-files.js';
import { hinted, nearest, vocabOf, type Vocab } from './words.js';

const page = z.coerce.number().int().min(1).max(10_000).default(1);
const q = z.string().trim().max(100).default('');
const listSchema = z.object({
  kind: z.enum(postKindEnum.enumValues).default('news'), page, q, size: z.coerce.number().int().min(1).max(24).default(12),
}).loose();
const calendarSchema = z.object({ size: z.coerce.number().int().min(1).max(24).default(4) }).loose();
const staffSchema = z.object({ page, q, faculty: z.string().trim().max(120).default('') }).loose();
const searchSchema = z.object({ q: z.string().trim().min(2).max(100) }).loose();

const like = (s: string) => `%${normalize(s).replace(/[\\%_]/g, '\\$&')}%`;
/** Qidiruv so'zlari: har biri uchrashi kerak, tartibi ahamiyatsiz */
const termsOf = (s: string) => [...new Set(normalize(s).split(' '))].filter(Boolean).slice(0, 8);
const hasAll = (col: AnyColumn, terms: string[]) => and(...terms.map((t) => ilike(col, like(t))));
const published = and(eq(posts.status, 'published'), lte(posts.publishedAt, sql`now()`));
const HEAD = 'Kafedra mudiri', DEAN = 'Dekan';
const PERSON = { id: people.id, name: people.name, photo: people.photo, email: people.email };
/** Tarjima yo'qligini sahifada aytish uchun */
const untranslated = (v: I18n, l: Locale) => l !== 'uz' && !v[l] && !!v.uz;

/** Eski saytda bir kafedrada bir necha kishi mudir deb yozilgan. Birinchisi mudir, qolganlarining lavozimi aytilmaydi. */
const oneHead = <T extends { position: string }>(staff: T[]) => { const head = staff.find((m) => m.position === HEAD); return staff.map((m) => (m.position === HEAD && m !== head ? { ...m, position: '' } : m)); };
/** Matn boshida shu odamning familiyasi bormi. Turlicha yozilgani (Madrahimov, Madraximov) uchun oxiri solishtirilmaydi. */
const mentions = (html: string | undefined, name: string) => {
  const key = (s: string) => normalize(s).replace(/x/g, 'h'), [first] = name.split(' '), surname = name.split(' ').find((w) => /[oe]va?$/i.test(w)) ?? first!;
  return key(stripHtml(html ?? '').slice(0, 600)).includes(key(surname).slice(0, 7));
};

/** Hajmi katta yoki faqat shakllar uchun kerak sozlamalar /site bilan emas, /live bilan boradi */
const LIVE = ['intake', 'partners', 'ranks', 'links', 'addressees', 'org', 'shots', 'texts'] as const satisfies SettingKey[];

@Controller()
export class PublicController {
  constructor(@Inject(DB) private readonly db: Db) {}
  private words: { at: number; key: string; vocab: Promise<Vocab> } | null = null;

  private async sets() { return withDefaults(await this.db.select().from(settings)); }
  /** Matndagi {founded}, {partners} kabi belgilarni to'ldiradi */
  private async filler(l: Locale) { const n = numbersOf(await this.sets()); return (s: string) => fillNumbers(s, n, l); }

  @Get('health') health() { return this.db.execute(sql`select 1`).then(() => ({ ok: true })); }

  @Get('site') @Header('cache-control', 'public, max-age=60')
  async site(@Lang() l: Locale) {
    const [secs, menu, sets] = await Promise.all([
      this.db.select().from(sections).orderBy(asc(sections.order)),
      this.db.select({ slug: pages.slug, title: pages.title, sectionKey: pages.sectionKey, externalUrl: pages.externalUrl })
        .from(pages).where(and(eq(pages.status, 'published'), isNotNull(pages.sectionKey))).orderBy(asc(pages.order), asc(pages.id)),
      this.sets(),
    ]);
    const block = (s: typeof secs[number]) => ({
      key: s.key, title: pick(s.title, l),
      items: menu.filter((p) => p.sectionKey === s.key).map((p) => ({ slug: p.slug, title: pick(p.title, l), url: p.externalUrl })),
    });
    return {
      menu: secs.filter((s) => !s.parentKey).map((s) => ({ ...block(s), hidden: s.hidden, groups: secs.filter((g) => g.parentKey === s.key && !g.hidden).map(block) })),
      settings: { ...Object.fromEntries(Object.entries(sets).filter(([k]) => k !== 'hints' && !(LIVE as readonly string[]).includes(k))), stats: { ...sets.stats, partners: sets.partners.length } },
    };
  }

  /** Sayt matnlari, suratlari va raqamlari: hamma tilda bitta javob */
  @Get('live') @Header('cache-control', 'public, max-age=60')
  async live() {
    const all = await this.sets();
    return { ...Object.fromEntries(LIVE.map((k) => [k, all[k]])), numbers: numbersOf(all) };
  }

  @Get('pages/:slug')
  async page(@Param('slug') slug: string, @Lang() l: Locale) {
    const [p] = await this.db.select().from(pages).where(and(eq(pages.slug, slug), eq(pages.status, 'published')));
    if (!p) {
      const [a] = await this.db.select().from(slugAliases).where(eq(slugAliases.alias, slug));
      if (a) return { redirect: `/${a.slug}`, permanent: true };
      throw new NotFoundException('Sahifa topilmadi');
    }
    if (p.externalUrl && p.externalUrl !== `/${p.slug}`) return { redirect: p.externalUrl, permanent: false };
    const row = { slug: pages.slug, title: pages.title, url: pages.externalUrl };
    // Ro'yxatda sahifa ichida nima borligi aytiladi: "7 ta hujjat"
    const inside = {
      docs: sql<number>`jsonb_array_length(documents)`, people: sql<number>`jsonb_array_length(staff)`,
      pages: sql<number>`(select count(*)::int from pages c where c.parent_id = pages.id and c.status = 'published')`,
    };
    const under = <T extends object>(id: number, more: T) => this.db.select({ ...row, ...more }).from(pages)
      .where(and(eq(pages.parentId, id), eq(pages.status, 'published'))).orderBy(asc(pages.order), asc(pages.id));
    const links = p.staff.flatMap((s) => /^\/([\w-]+)$/.exec(s.href ?? '')?.[1] ?? []);
    const [children, siblings, trail, units, aka, fill] = await Promise.all([
      under(p.id, inside), p.parentId ? under(p.parentId, {}) : [], this.trail(p.parentId),
      links.length ? this.db.select({ slug: pages.slug, title: pages.title }).from(pages).where(and(inArray(pages.slug, links), eq(pages.status, 'published'))) : [],
      this.db.select({ alias: slugAliases.alias }).from(slugAliases).where(eq(slugAliases.slug, p.slug)), this.filler(l),
    ]);
    const name = <T extends { title: I18n }>(x: T) => ({ ...x, title: pick(x.title, l) });
    return {
      slug: p.slug, title: pick(p.title, l), body: fill(pick(p.body, l)), untranslated: untranslated(p.body, l),
      /** Oldingi manzillari: sahifaning maxsus ko'rinishi manzili o'zgarsa ham saqlanadi */
      aka: aka.map((x) => x.alias), sectionKey: p.sectionKey ?? trail[0]?.sectionKey ?? null, editedAt: p.editedAt, image: p.image,
      documents: p.documents.map((d) => ({ title: pick(d.title, l), url: d.url })),
      staff: p.staff.map((s) => ({ name: pick(s.name, l), role: pick(s.role, l), note: pick(s.note, l), photo: s.photo, href: s.href, unit: pick(units.find((u) => `/${u.slug}` === s.href)?.title, l) })),
      children: children.map(name), siblings: siblings.map(name), trail: trail.map(({ slug, title }) => name({ slug, title })),
    };
  }

  /** Yuqoridagi sahifalar, eng tepadagisidan boshlab. Qoralamadagisi manzilda ko'rinmaydi. */
  private async trail(id: number | null) {
    const up: { slug: string; title: I18n; sectionKey: string | null }[] = [];
    for (let i = 0; id && i < 6; i++) {
      const [p] = await this.db.select({ slug: pages.slug, title: pages.title, sectionKey: pages.sectionKey, parentId: pages.parentId, status: pages.status }).from(pages).where(eq(pages.id, id));
      if (!p) break;
      if (p.status === 'published') up.unshift(p);
      id = p.parentId;
    }
    return up;
  }

  private card(p: Pick<typeof posts.$inferSelect, 'slug' | 'kind' | 'title' | 'body' | 'cover' | 'publishedAt' | 'eventAt'>, l: Locale) {
    const title = pick(p.title, l), text = stripHtml(pick(p.body, l));
    // Matn ko'pincha sarlavhaning takrori bilan boshlanadi
    return { slug: p.slug, kind: p.kind, title, excerpt: cut(text.toLowerCase().startsWith(title.toLowerCase()) ? text.slice(title.length).replace(/^[\s.:!–—-]+/, '') : text, 220), cover: p.cover, publishedAt: p.publishedAt, eventAt: p.eventAt };
  }

  /** Bosh sahifa: eng yangi uchta xabar, keyin tanlangan suratli xabarlar. Tanlanganlari 3 oydan keyin o'zi tushib qoladi, yetmasa yangilari to'ldiradi. */
  @Get('posts/life')
  async life(@Lang() l: Locale) {
    const news = and(published, eq(posts.kind, 'news')), order = [desc(posts.publishedAt), desc(posts.id)];
    const [latest, picked] = await Promise.all([
      this.db.select().from(posts).where(news).orderBy(...order).limit(6),
      this.db.select().from(posts).where(and(news, posts.featured, isNotNull(posts.cover), gt(posts.publishedAt, sql`now() - interval '3 months'`))).orderBy(...order).limit(6),
    ]);
    const top = latest.slice(0, 3), rest = [...picked, ...latest.slice(3)].filter((p, i, a) => !top.some((t) => t.id === p.id) && a.findIndex((x) => x.id === p.id) === i);
    return [...top, ...rest.slice(0, 3)].map((p) => this.card(p, l));
  }

  /** Taqvim: vaqti hali o'tmagan himoya va tadbirlar, yaqini birinchi */
  @Get('posts/calendar')
  async calendar(@Query(new Zod(calendarSchema)) f: z.output<typeof calendarSchema>, @Lang() l: Locale) {
    const items = await this.db.select().from(posts).where(and(published, gt(posts.eventAt, sql`now() - interval '1 hour'`))).orderBy(asc(posts.eventAt), asc(posts.id)).limit(f.size);
    return items.map((p) => this.card(p, l));
  }

  @Get('posts')
  async list(@Query(new Zod(listSchema)) f: z.output<typeof listSchema>, @Lang() l: Locale) {
    const where = and(published, eq(posts.kind, f.kind), hasAll(posts.search, termsOf(f.q)));
    const [items, total] = await Promise.all([
      this.db.select().from(posts).where(where).orderBy(desc(posts.publishedAt), desc(posts.id)).limit(f.size).offset((f.page - 1) * f.size),
      this.db.select({ n: count() }).from(posts).where(where),
    ]);
    return { items: items.map((p) => this.card(p, l)), total: total[0]!.n, page: f.page, size: f.size };
  }

  @Get('posts/:slug')
  async post(@Param('slug') slug: string, @Lang() l: Locale) {
    const [p] = await this.db.select().from(posts).where(and(eq(posts.slug, slug), published));
    if (!p) throw new NotFoundException('Yangilik topilmadi');
    const more = await this.db.select().from(posts).where(and(published, eq(posts.kind, p.kind), ne(posts.id, p.id)))
      .orderBy(desc(posts.publishedAt)).limit(4);
    return { ...this.card(p, l), body: pick(p.body, l), untranslated: untranslated(p.body, l), author: p.author, more: more.map((m) => this.card(m, l)) };
  }

  @Get('faculties') @Header('cache-control', 'public, max-age=60')
  async faculties(@Lang() l: Locale) {
    const [fs, cs, deans] = await Promise.all([
      this.db.select().from(faculties).orderBy(asc(faculties.order)),
      this.db.select({ slug: chairs.slug, name: chairs.name, facultyId: chairs.facultyId }).from(chairs).orderBy(asc(chairs.order)),
      this.db.select({ facultyId: facultyStaff.facultyId, id: people.id, name: people.name, photo: people.photo }).from(facultyStaff)
        .innerJoin(people, eq(people.id, facultyStaff.personId)).where(eq(facultyStaff.position, DEAN)).orderBy(asc(facultyStaff.order)),
    ]);
    return fs.map((f) => {
      const dean = deans.find((x) => x.facultyId === f.id);
      return {
        slug: f.slug, name: pick(f.name, l), image: f.image, office: !/fakultet/i.test(f.name.uz ?? ''),
        dean: dean ? { id: dean.id, name: dean.name, photo: dean.photo } : null,
        chairs: cs.filter((c) => c.facultyId === f.id).map((c) => ({ slug: c.slug, name: pick(c.name, l) })),
      };
    });
  }

  @Get('faculties/:slug')
  async faculty(@Param('slug') slug: string, @Lang() l: Locale) {
    const [f] = await this.db.select().from(faculties).where(eq(faculties.slug, slug));
    if (!f) throw new NotFoundException('Fakultet topilmadi');
    const mine = eq(chairs.facultyId, f.id);
    const [cs, staff, heads, counts] = await Promise.all([
      this.db.select().from(chairs).where(mine).orderBy(asc(chairs.order)),
      this.db.select({ ...PERSON, position: facultyStaff.position }).from(facultyStaff)
        .innerJoin(people, eq(people.id, facultyStaff.personId)).where(eq(facultyStaff.facultyId, f.id)).orderBy(asc(facultyStaff.order)),
      this.db.select({ chair: chairStaff.chairId, ...PERSON }).from(chairStaff).innerJoin(chairs, eq(chairs.id, chairStaff.chairId))
        .innerJoin(people, eq(people.id, chairStaff.personId)).where(and(mine, eq(chairStaff.position, HEAD))).orderBy(asc(chairStaff.order)),
      this.db.select({ chair: chairStaff.chairId, n: count() }).from(chairStaff).innerJoin(chairs, eq(chairs.id, chairStaff.chairId)).where(mine).groupBy(chairStaff.chairId),
    ]);
    return {
      slug, name: pick(f.name, l), body: pick(f.body, l), untranslated: untranslated(f.body, l), image: f.image, staff, named: !!staff[0] && mentions(f.body.uz, staff[0].name),
      chairs: cs.map((c) => {
        const head = heads.find((h) => h.chair === c.id);
        return { slug: c.slug, name: pick(c.name, l), people: counts.find((x) => x.chair === c.id)?.n ?? 0, head: head ? { id: head.id, name: head.name, photo: head.photo } : null };
      }),
    };
  }

  @Get('chairs/:slug')
  async chair(@Param('slug') slug: string, @Lang() l: Locale) {
    const [c] = await this.db.select().from(chairs).where(eq(chairs.slug, slug));
    if (!c) throw new NotFoundException('Kafedra topilmadi');
    const [all, fac, near] = await Promise.all([
      this.db.select({ ...PERSON, position: chairStaff.position }).from(chairStaff)
        .innerJoin(people, eq(people.id, chairStaff.personId)).where(eq(chairStaff.chairId, c.id)).orderBy(asc(chairStaff.order)),
      c.facultyId ? this.db.select({ slug: faculties.slug, name: faculties.name }).from(faculties).where(eq(faculties.id, c.facultyId)) : [],
      c.facultyId ? this.db.select({ slug: chairs.slug, name: chairs.name }).from(chairs).where(eq(chairs.facultyId, c.facultyId)).orderBy(asc(chairs.order)) : [],
    ]);
    const name = (x: { slug: string; name: I18n }) => ({ slug: x.slug, name: pick(x.name, l) }), staff = oneHead(all), head = staff.find((m) => m.position === HEAD);
    return {
      slug, name: pick(c.name, l), body: pick(c.body, l), untranslated: untranslated(c.body, l), staff, named: !!head && mentions(c.body.uz, head.name),
      faculty: fac[0] ? name(fac[0]) : null, near: near.map(name),
    };
  }

  @Get('staff')
  async staff(@Query(new Zod(staffSchema)) f: z.output<typeof staffSchema>, @Lang() l: Locale) {
    const size = 24;
    // Fakultetniki: rahbariyati va kafedralarining xodimlari
    const unit = f.faculty ? sql`${people.id} in (
      select s.person_id from faculty_staff s join faculties f on f.id = s.faculty_id where f.slug = ${f.faculty}
      union select s.person_id from chair_staff s join chairs c on c.id = s.chair_id join faculties f on f.id = c.faculty_id where f.slug = ${f.faculty})` : undefined;
    const where = and(hasAll(people.search, termsOf(f.q)), unit);
    const [items, total] = await Promise.all([
      this.db.select().from(people).where(where).orderBy(asc(people.name)).limit(size).offset((f.page - 1) * size),
      this.db.select({ n: count() }).from(people).where(where),
    ]);
    const pos = await this.positions(items.map((p) => p.id), l);
    return {
      items: items.map((p) => ({ id: p.id, name: p.name, photo: p.photo, email: p.email, position: pos.get(p.id)?.[0]?.position ?? '', unit: pos.get(p.id)?.[0]?.unit ?? '' })),
      total: total[0]!.n, page: f.page, size,
    };
  }

  private async positions(ids: number[], l: Locale) {
    const map = new Map<number, { position: string; unit: string; href: string }[]>();
    if (!ids.length) return map;
    const [f, c] = await Promise.all([
      this.db.select({ id: facultyStaff.personId, position: facultyStaff.position, unit: faculties.name, slug: faculties.slug }).from(facultyStaff)
        .innerJoin(faculties, eq(faculties.id, facultyStaff.facultyId)).where(inArray(facultyStaff.personId, ids)),
      this.db.select({
        id: chairStaff.personId, unit: chairs.name, slug: chairs.slug,
        // oneHead bilan bir xil qoida
        position: sql<string>`case when ${chairStaff.position} = ${HEAD} and exists (select 1 from chair_staff h where h.chair_id = ${chairStaff.chairId} and h.position = ${HEAD} and h."order" < ${chairStaff.order}) then '' else ${chairStaff.position} end`,
      }).from(chairStaff).innerJoin(chairs, eq(chairs.id, chairStaff.chairId)).where(inArray(chairStaff.personId, ids)),
    ]);
    for (const [rows, base] of [[f, '/faculty/'], [c, '/chair/']] as const) {
      for (const r of rows) map.set(r.id, [...(map.get(r.id) ?? []), { position: r.position, unit: pick(r.unit, l), href: base + r.slug }]);
    }
    return map;
  }

  @Get('people/:id')
  async person(@Param('id', ParseIntPipe) id: number, @Lang() l: Locale) {
    const [p] = await this.db.select().from(people).where(eq(people.id, id));
    if (!p) throw new NotFoundException('Xodim topilmadi');
    const positions = ((await this.positions([id], l)).get(id) ?? []).sort((a, b) => Number(!a.position) - Number(!b.position));
    return {
      id: p.id, name: p.name, photo: p.photo, email: p.email, phone: p.phone, bio: pick(p.bio, l), untranslated: untranslated(p.bio, l),
      positions, mates: await this.mates(id, positions[0]?.href),
    };
  }

  /** Shu bo'linmadagi hamkasblari: rahbari birinchi, keyin lavozimi yaqinlari. `unit`: "/chair/…" yoki "/faculty/…" */
  private async mates(id: number, unit?: string) {
    const [, kind, slug] = unit?.split('/') ?? [];
    if (!slug) return [];
    const row = { id: people.id, name: people.name, photo: people.photo };
    const all = oneHead(kind === 'chair'
      ? await this.db.select({ ...row, position: chairStaff.position }).from(chairStaff).innerJoin(chairs, eq(chairs.id, chairStaff.chairId)).innerJoin(people, eq(people.id, chairStaff.personId)).where(eq(chairs.slug, slug)).orderBy(asc(chairStaff.order))
      : await this.db.select({ ...row, position: facultyStaff.position }).from(facultyStaff).innerJoin(faculties, eq(faculties.id, facultyStaff.facultyId)).innerJoin(people, eq(people.id, facultyStaff.personId)).where(eq(faculties.slug, slug)).orderBy(asc(facultyStaff.order)));
    const own = all.find((m) => m.id === id)?.position, rank = (p: string) => (p === HEAD || p === DEAN ? 0 : p === own ? 1 : 2);
    return all.filter((m) => m.id !== id).sort((a, b) => rank(a.position) - rank(b.position)).slice(0, 6);
  }

  @Get('programs') @Header('cache-control', 'public, max-age=60')
  async allPrograms(@Lang() l: Locale) { return this.programs(l); }

  private async programs(l: Locale, keep: (p: typeof programs.$inferSelect) => boolean = () => true) {
    const [rows, lists] = await Promise.all([
      this.db.select().from(programs).orderBy(asc(programs.order)),
      this.db.select({ slug: pages.slug, documents: pages.documents }).from(pages).where(and(eq(pages.status, 'published'), inArray(pages.slug, FILE_PAGES))),
    ]);
    const docs = new Map(lists.map((x) => [x.slug, x.documents]));
    return rows.filter(keep).map((p) => ({ code: p.code, level: p.level, form: p.form, language: p.language, name: pick(p.name, l), ...programFiles(p, docs) }));
  }

  /** Saytdagi so'zlar: imlo xatosini topish uchun. Sahifa o'zgarganda, qolganlari 10 daqiqada bir yangilanadi */
  private async vocab(): Promise<Vocab> {
    const [v] = await this.db.select({ key: sql<string>`concat(count(*), ' ', max(${pages.updatedAt}))` }).from(pages), key = v!.key;
    if (!this.words || this.words.key !== key || Date.now() - this.words.at > 600_000) {
      const vocab = Promise.all([
        this.db.select({ t: pages.search }).from(pages).where(eq(pages.status, 'published')), this.db.select({ t: people.search }).from(people),
        this.db.select({ n: posts.title }).from(posts).where(published), this.db.select({ n: chairs.name }).from(chairs), this.db.select({ n: faculties.name }).from(faculties), this.db.select({ n: programs.name }).from(programs),
      ]).then(([a, b, ...c]) => vocabOf([...a, ...b].map((x) => x.t).concat(c.flat().map((x) => normalize(Object.values(x.n).join(' '))))));
      this.words = { at: Date.now(), key, vocab };
      vocab.catch(() => { this.words = null; });
    }
    return this.words.vocab;
  }

  @Get('search')
  async search(@Query(new Zod(searchSchema)) f: z.output<typeof searchSchema>, @Lang() l: Locale) {
    const typed = termsOf(f.q);
    if (!typed.length) return { fixed: null, units: [], programs: [], pages: [], posts: [], people: [] };
    const exact = await this.find(f.q, typed, typed, l);
    if ([exact.units, exact.programs, exact.pages, exact.posts, exact.people].some((x) => x.length)) return exact;
    // Hech narsa topilmadi: hech bir so'z bunday boshlanmasa, u xato yozilgan deb olinadi va eng yaqini qidiriladi
    const vocab = await this.vocab(), known = [...vocab.keys()];
    const terms = typed.map((t) => (known.some((w) => w.startsWith(t)) || /[^\p{sc=Latin}]/u.test(t) ? t : nearest(t, vocab) ?? t));
    return terms.join() === typed.join() ? exact : this.find(f.q, typed, terms, l);
  }

  private async find(typedText: string, typed: string[], terms: string[], l: Locale) {
    const [sets, all] = await Promise.all([
      this.sets(),
      this.db.select({ id: pages.id, slug: pages.slug, title: pages.title, sectionKey: pages.sectionKey, parentId: pages.parentId, order: pages.order, url: pages.externalUrl, staff: pages.staff, search: pages.search }).from(pages).where(eq(pages.status, 'published')).orderBy(asc(pages.order), asc(pages.id)),
    ]);
    const fixed = terms.some((t, i) => t !== typed[i]) ? terms.join(' ') : null;
    const flat = (...names: (I18n | string | null)[]) => normalize(names.flatMap((n) => (n && typeof n === 'object' ? Object.values(n) : [n ?? ''])).join(' ')), hit = (...names: (I18n | string | null)[]) => { const x = flat(...names); return terms.every((t) => x.includes(t)); };

    // Avval admin belgilagan sahifalar, keyin nomi mos kelganlari: menyudagisi ichkisidan oldin. Oxirida so'z faqat matnida uchraganlari
    const first = hinted(terms.join(' '), sets.hints).concat(hinted(typedText, sets.hints)).filter((x, i, a) => a.indexOf(x) === i), q = terms.join(' ');
    const rank = (p: typeof all[number]) => {
      const at = first.indexOf(p.slug);
      if (at >= 0) return 1000 - at;
      if (!terms.every((t) => p.search.includes(t))) return -1;
      const names = Object.values(p.title).map(normalize), near = terms.reduce((n, t) => n + p.search.indexOf(t), 0);
      return (names.includes(q) ? 300 : names.some((n) => n.startsWith(q)) ? 200 : names.some((n) => terms.every((t) => n.includes(t))) ? 100 : 0) + (p.sectionKey ? 40 : p.parentId ? 0 : 20) + Math.max(0, 19 - near / 100);
    };
    const best = all.map((p) => ({ p, n: rank(p) })).filter((x) => x.n >= 0).sort((a, b) => b.n - a.n).slice(0, 20).map((x) => x.p);
    // Rahbariyat va bo'lim boshliqlari sahifalardagi kartalarda turadi
    const cards = all.flatMap((p) => p.staff.filter((s) => hit(s.name)).map((s) => ({ id: null, href: `/${p.slug}`, name: pick(s.name, l), key: normalize(s.name.uz ?? ''), photo: s.photo, position: pick(s.role, l), unit: pick(p.title, l) })))
      .filter((x, i, a) => a.findIndex((y) => y.key === x.key) === i);
    const [fc, ch, pr, bodies, ps, pp, fill] = await Promise.all([
      this.db.select({ id: faculties.id, slug: faculties.slug, name: faculties.name }).from(faculties).orderBy(asc(faculties.order)),
      this.db.select({ slug: chairs.slug, name: chairs.name, facultyId: chairs.facultyId }).from(chairs).orderBy(asc(chairs.order)),
      this.programs(l, (p) => hit(p.name, p.code)),
      best.length ? this.db.select({ id: pages.id, body: pages.body }).from(pages).where(inArray(pages.id, best.map((p) => p.id))) : [],
      this.db.select().from(posts).where(and(published, hasAll(posts.search, terms))).orderBy(desc(posts.publishedAt)).limit(12),
      this.db.select().from(people).where(hasAll(people.search, terms)).orderBy(asc(people.name)).limit(12),
      this.filler(l),
    ]);
    const pos = await this.positions(pp.map((p) => p.id), l), names = new Map(fc.map((x) => [x.id, pick(x.name, l)]));
    return {
      /** So'z xato yozilgan bo'lsa, qaysi so'z bo'yicha qidirilgani */
      fixed,
      units: [
        ...fc.filter((x) => hit(x.name)).map((x) => ({ href: `/faculty/${x.slug}`, name: pick(x.name, l), of: '' })),
        ...ch.filter((x) => hit(x.name)).map((x) => ({ href: `/chair/${x.slug}`, name: pick(x.name, l), of: names.get(x.facultyId ?? 0) ?? '' })),
      ].slice(0, 12),
      programs: pr,
      pages: best.map((p) => ({ slug: p.slug, title: pick(p.title, l), excerpt: around(stripHtml(fill(pick(bodies.find((b) => b.id === p.id)?.body, l))), terms, 200) })),
      posts: ps.map((p) => this.card(p, l)),
      people: [
        ...cards.map(({ key: _, ...x }) => x),
        ...pp.filter((p) => !cards.some((c) => c.key === normalize(p.name))).map((p) => ({ id: p.id, href: `/teacher/${p.id}`, name: p.name, photo: p.photo, position: pos.get(p.id)?.[0]?.position ?? '', unit: pos.get(p.id)?.[0]?.unit ?? '' })),
      ].slice(0, 12),
    };
  }

  /** Barcha e'lon qilingan sahifalarning nomi va joylashuvi: sayt xaritasi va tezkor havolalar uchun */
  @Get('tree') @Header('cache-control', 'public, max-age=60')
  async tree(@Lang() l: Locale) {
    const rows = await this.db.select({ id: pages.id, slug: pages.slug, title: pages.title, parentId: pages.parentId, section: pages.sectionKey, url: pages.externalUrl, docs: sql<number>`jsonb_array_length(${pages.documents})` })
      .from(pages).where(eq(pages.status, 'published')).orderBy(pages.order);
    const aka = await this.db.select().from(slugAliases);
    return rows.map((p) => ({ ...p, title: pick(p.title, l), aka: aka.filter((a) => a.slug === p.slug).map((a) => a.alias) }));
  }

  /** sitemap.xml uchun */
  @Get('urls')
  async urls() {
    const [a, b, c, d] = await Promise.all([
      this.db.select({ slug: pages.slug, at: pages.updatedAt }).from(pages).where(and(eq(pages.status, 'published'), isNull(pages.externalUrl))),
      this.db.select({ slug: posts.slug, at: posts.updatedAt }).from(posts).where(published).orderBy(desc(posts.publishedAt)).limit(10_000),
      this.db.select({ slug: faculties.slug }).from(faculties),
      this.db.select({ slug: chairs.slug }).from(chairs),
    ]);
    return { pages: a, posts: b, faculties: c, chairs: d };
  }
}
