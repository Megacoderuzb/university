import { Controller, Get, Header, Inject, NotFoundException, Param, ParseIntPipe, Query } from '@nestjs/common';
import { and, asc, count, desc, eq, ilike, inArray, isNull, lte, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import { Lang, Zod } from '../common/http.js';
import { normalize, pick, stripHtml } from '../common/text.js';
import { DB, type Db } from '../db/db.module.js';
import {
  chairs, chairStaff, faculties, facultyStaff, pages, people, posts, programs, sections, settings, slugAliases, type I18n, type Locale,
} from '../db/schema.js';

const page = z.coerce.number().int().min(1).max(10_000).default(1);
const q = z.string().trim().max(100).default('');
const listSchema = z.object({
  kind: z.enum(['news', 'event', 'announcement']).default('news'), page, q, size: z.coerce.number().int().min(1).max(24).default(12),
}).loose();
const staffSchema = z.object({ page, q }).loose();
const searchSchema = z.object({ q: z.string().trim().min(2).max(100) }).loose();

const like = (s: string) => `%${normalize(s).replace(/[\\%_]/g, '\\$&')}%`;
const published = and(eq(posts.status, 'published'), lte(posts.publishedAt, sql`now()`));
/** Tarjima yo'qligini sahifada aytish uchun */
const untranslated = (v: I18n, l: Locale) => l !== 'uz' && !v[l] && !!v.uz;

@Controller()
export class PublicController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('health') health() { return this.db.execute(sql`select 1`).then(() => ({ ok: true })); }

  @Get('site') @Header('cache-control', 'public, max-age=60')
  async site(@Lang() l: Locale) {
    const [secs, menu, sets] = await Promise.all([
      this.db.select().from(sections).orderBy(asc(sections.order)),
      this.db.select({ slug: pages.slug, title: pages.title, sectionKey: pages.sectionKey, externalUrl: pages.externalUrl })
        .from(pages).where(and(eq(pages.status, 'published'), isNull(pages.parentId))).orderBy(asc(pages.order)),
      this.db.select().from(settings),
    ]);
    return {
      menu: secs.map((s) => ({
        key: s.key, title: pick(s.title, l),
        items: menu.filter((p) => p.sectionKey === s.key).map((p) => ({ slug: p.slug, title: pick(p.title, l), url: p.externalUrl })),
      })),
      settings: Object.fromEntries(sets.filter((s) => !s.key.startsWith('_')).map((s) => [s.key, s.value])),
    };
  }

  @Get('pages/:slug')
  async page(@Param('slug') slug: string, @Lang() l: Locale) {
    const [p] = await this.db.select().from(pages).where(and(eq(pages.slug, slug), eq(pages.status, 'published')));
    if (!p) {
      const [a] = await this.db.select().from(slugAliases).where(eq(slugAliases.alias, slug));
      if (a) return { redirect: a.slug };
      throw new NotFoundException('Sahifa topilmadi');
    }
    const [children, parent] = await Promise.all([
      this.db.select({ slug: pages.slug, title: pages.title, url: pages.externalUrl }).from(pages)
        .where(and(eq(pages.parentId, p.id), eq(pages.status, 'published'))).orderBy(asc(pages.order)),
      p.parentId ? this.db.select({ slug: pages.slug, title: pages.title }).from(pages).where(eq(pages.id, p.parentId)) : [],
    ]);
    return {
      slug: p.slug, title: pick(p.title, l), body: pick(p.body, l), untranslated: untranslated(p.body, l),
      sectionKey: p.sectionKey, updatedAt: p.updatedAt,
      documents: p.documents.map((d) => ({ title: pick(d.title, l), url: d.url })),
      staff: p.staff.map((s) => ({ name: pick(s.name, l), role: pick(s.role, l), note: pick(s.note, l), photo: s.photo, href: s.href })),
      children: children.map((c) => ({ ...c, title: pick(c.title, l) })),
      parent: parent[0] ? { slug: parent[0].slug, title: pick(parent[0].title, l) } : null,
    };
  }

  private card(p: Pick<typeof posts.$inferSelect, 'slug' | 'kind' | 'title' | 'body' | 'cover' | 'publishedAt'>, l: Locale) {
    return { slug: p.slug, kind: p.kind, title: pick(p.title, l), excerpt: stripHtml(pick(p.body, l)).slice(0, 180), cover: p.cover, publishedAt: p.publishedAt };
  }

  @Get('posts')
  async list(@Query(new Zod(listSchema)) f: z.output<typeof listSchema>, @Lang() l: Locale) {
    const where = and(published, eq(posts.kind, f.kind), f.q ? ilike(posts.search, like(f.q)) : undefined);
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
    const [fs, cs] = await Promise.all([
      this.db.select().from(faculties).orderBy(asc(faculties.order)),
      this.db.select({ slug: chairs.slug, name: chairs.name, facultyId: chairs.facultyId }).from(chairs).orderBy(asc(chairs.order)),
    ]);
    return fs.map((f) => ({
      slug: f.slug, name: pick(f.name, l), image: f.image,
      chairs: cs.filter((c) => c.facultyId === f.id).map((c) => ({ slug: c.slug, name: pick(c.name, l) })),
    }));
  }

  @Get('faculties/:slug')
  async faculty(@Param('slug') slug: string, @Lang() l: Locale) {
    const [f] = await this.db.select().from(faculties).where(eq(faculties.slug, slug));
    if (!f) throw new NotFoundException('Fakultet topilmadi');
    const [cs, staff] = await Promise.all([
      this.db.select().from(chairs).where(eq(chairs.facultyId, f.id)).orderBy(asc(chairs.order)),
      this.db.select({ id: people.id, name: people.name, photo: people.photo, position: facultyStaff.position }).from(facultyStaff)
        .innerJoin(people, eq(people.id, facultyStaff.personId)).where(eq(facultyStaff.facultyId, f.id)).orderBy(asc(facultyStaff.order)),
    ]);
    return {
      slug, name: pick(f.name, l), body: pick(f.body, l), untranslated: untranslated(f.body, l), image: f.image, staff,
      chairs: cs.map((c) => ({ slug: c.slug, name: pick(c.name, l) })),
    };
  }

  @Get('chairs/:slug')
  async chair(@Param('slug') slug: string, @Lang() l: Locale) {
    const [c] = await this.db.select().from(chairs).where(eq(chairs.slug, slug));
    if (!c) throw new NotFoundException('Kafedra topilmadi');
    const [staff, fac] = await Promise.all([
      this.db.select({ id: people.id, name: people.name, photo: people.photo, position: chairStaff.position }).from(chairStaff)
        .innerJoin(people, eq(people.id, chairStaff.personId)).where(eq(chairStaff.chairId, c.id)).orderBy(asc(chairStaff.order)),
      c.facultyId ? this.db.select({ slug: faculties.slug, name: faculties.name }).from(faculties).where(eq(faculties.id, c.facultyId)) : [],
    ]);
    return {
      slug, name: pick(c.name, l), body: pick(c.body, l), untranslated: untranslated(c.body, l), staff,
      faculty: fac[0] ? { slug: fac[0].slug, name: pick(fac[0].name, l) } : null,
    };
  }

  @Get('staff')
  async staff(@Query(new Zod(staffSchema)) f: z.output<typeof staffSchema>, @Lang() l: Locale) {
    const size = 24;
    const where = f.q ? ilike(people.search, like(f.q)) : undefined;
    const [items, total] = await Promise.all([
      this.db.select().from(people).where(where).orderBy(asc(people.name)).limit(size).offset((f.page - 1) * size),
      this.db.select({ n: count() }).from(people).where(where),
    ]);
    const pos = await this.positions(items.map((p) => p.id), l);
    return {
      items: items.map((p) => ({ id: p.id, name: p.name, photo: p.photo, position: pos.get(p.id)?.[0]?.position ?? '', unit: pos.get(p.id)?.[0]?.unit ?? '' })),
      total: total[0]!.n, page: f.page, size,
    };
  }

  private async positions(ids: number[], l: Locale) {
    const map = new Map<number, { position: string; unit: string; href: string }[]>();
    if (!ids.length) return map;
    const [f, c] = await Promise.all([
      this.db.select({ id: facultyStaff.personId, position: facultyStaff.position, unit: faculties.name, slug: faculties.slug }).from(facultyStaff)
        .innerJoin(faculties, eq(faculties.id, facultyStaff.facultyId)).where(inArray(facultyStaff.personId, ids)),
      this.db.select({ id: chairStaff.personId, position: chairStaff.position, unit: chairs.name, slug: chairs.slug }).from(chairStaff)
        .innerJoin(chairs, eq(chairs.id, chairStaff.chairId)).where(inArray(chairStaff.personId, ids)),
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
    return { id: p.id, name: p.name, photo: p.photo, email: p.email, phone: p.phone, bio: pick(p.bio, l), untranslated: untranslated(p.bio, l), positions: (await this.positions([id], l)).get(id) ?? [] };
  }

  @Get('programs') @Header('cache-control', 'public, max-age=60')
  async programs(@Lang() l: Locale) {
    const rows = await this.db.select().from(programs).orderBy(asc(programs.order));
    return rows.map((p) => ({ code: p.code, level: p.level, form: p.form, language: p.language, name: pick(p.name, l) }));
  }

  @Get('search')
  async search(@Query(new Zod(searchSchema)) f: z.output<typeof searchSchema>, @Lang() l: Locale) {
    const t = like(f.q);
    const [pg, ps, pp] = await Promise.all([
      this.db.select({ slug: pages.slug, title: pages.title, body: pages.body }).from(pages)
        .where(and(eq(pages.status, 'published'), isNull(pages.externalUrl), ilike(pages.search, t)))
        .orderBy(sql`position(${normalize(f.q)} in ${pages.search})`).limit(15),
      this.db.select().from(posts).where(and(published, ilike(posts.search, t))).orderBy(desc(posts.publishedAt)).limit(15),
      this.db.select().from(people).where(ilike(people.search, t)).orderBy(asc(people.name)).limit(12),
    ]);
    return {
      pages: pg.map((p) => ({ slug: p.slug, title: pick(p.title, l), excerpt: stripHtml(pick(p.body, l)).slice(0, 160) })),
      posts: ps.map((p) => this.card(p, l)),
      people: pp.map((p) => ({ id: p.id, name: p.name, photo: p.photo })),
    };
  }

  /** sitemap.xml uchun */
  /** Barcha e'lon qilingan sahifalarning nomi va joylashuvi: sayt xaritasi va tezkor havolalar uchun */
  @Get('tree') @Header('cache-control', 'public, max-age=60')
  async tree(@Lang() l: Locale) {
    const rows = await this.db.select({ id: pages.id, slug: pages.slug, title: pages.title, parentId: pages.parentId, section: pages.sectionKey, url: pages.externalUrl })
      .from(pages).where(eq(pages.status, 'published')).orderBy(pages.order);
    return rows.map((p) => ({ ...p, title: pick(p.title, l) }));
  }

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
