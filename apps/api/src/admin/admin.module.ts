import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpCode, Inject, Ip, Module, NotFoundException, Param, ParseIntPipe,
  ParseUUIDPipe, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { and, count, desc, eq, ilike, sql } from 'drizzle-orm';
import type { MultipartFile } from '@fastify/multipart';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import { AuthGuard, Roles, User, type AuthedRequest } from '../auth/auth.guard.js';
import { passwordSchema } from '../auth/auth.module.js';
import { hashPassword, type SessionUser } from '../auth/auth.service.js';
import { AuditService } from '../common/audit.service.js';
import { i18nSchema, Zod } from '../common/http.js';
import { normalize, pageSearch, searchText } from '../common/text.js';
import { DB, type Db } from '../db/db.module.js';
import { auditLogs, pages, postKindEnum, posts, sections, sessions, slugAliases, users, type I18n } from '../db/schema.js';
import { storeFile } from '../media/store.js';
import { cleanBody, conflict, like, listSchema, localUrl, slug, title } from './shared.js';

const status = z.enum(['draft', 'published']);

const postSchema = z.object({
  slug: slug.optional(), kind: z.enum(postKindEnum.enumValues), title, body: i18nSchema, cover: localUrl.nullable(), status, publishedAt: z.coerce.date(),
  eventAt: z.coerce.date().nullable().default(null), featured: z.boolean().default(false),
});
// Manzil keyin o'zgarmaydi: havolalar buzilmasin. Eski saytdan ko'chgan juda uzun yoki "--" li manzillar ham saqlashga to'sqinlik qilmaydi.
const postPatch = postSchema.omit({ slug: true });
// Eski saytdan ko'chgan ayrim manzillarda katta harf bor (/Tadbirlar)
const pageSlug = z.string().regex(/^[\w-]+$/, 'Faqat lotin harflari, raqam va çiziqça').max(160);
const pageSchema = z.object({
  slug: pageSlug, sectionKey: z.string().max(40).nullable(), parentId: z.number().int().nullable(), externalUrl: localUrl.nullable(), title, body: i18nSchema,
  documents: z.array(z.object({ title, url: localUrl })).max(200),
  staff: z.array(z.object({ name: title, role: i18nSchema, note: i18nSchema, photo: localUrl.nullable(), href: z.string().regex(/^(\/(?!\/)|https?:\/\/|mailto:)/, 'Havola / yoki https:// bilan boşlansin').max(1000).nullable() })).max(200).optional(), image: localUrl.nullable().default(null), order: z.number().int().min(0).max(10_000), status,
});
const postList = listSchema.extend({ kind: z.enum(postKindEnum.enumValues).optional(), status: status.optional() });
const userSchema = z.object({ email: z.email().toLowerCase(), fullName: z.string().trim().min(3).max(200), role: z.enum(['admin', 'editor', 'reception']), password: passwordSchema });
const userPatch = z.object({
  active: z.boolean(), role: z.enum(['admin', 'editor', 'reception']), fullName: z.string().trim().min(3).max(200), password: passwordSchema,
  /** Telefon yo'qolganda ikki bosqichli kirishni o'chirish */
  resetTotp: z.literal(true),
}).partial();

/** Solishtirish uchun: bo'sh maydonlar hisobga olinmaydi */
const filled = (v: unknown): unknown => JSON.parse(JSON.stringify(v, (_, x: unknown) => (x === '' || x === null ? undefined : x)));
const makeSlug = (t: string) => `${normalize(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100) || 'post'}-${Math.floor(Date.now() / 1000)}`;

@Controller('admin') @UseGuards(AuthGuard) @Roles('admin', 'editor')
export class AdminController {
  constructor(@Inject(DB) private readonly db: Db, @Inject(AuditService) private readonly audit: AuditService) {}

  @Get('posts')
  async posts(@Query(new Zod(postList)) f: z.output<typeof postList>) {
    const where = and(f.q ? ilike(posts.search, like(f.q)) : undefined, f.kind && eq(posts.kind, f.kind), f.status && eq(posts.status, f.status));
    const [items, total] = await Promise.all([
      this.db.select({ id: posts.id, slug: posts.slug, title: posts.title, kind: posts.kind, status: posts.status, publishedAt: posts.publishedAt, cover: posts.cover, eventAt: posts.eventAt, featured: posts.featured }).from(posts)
        .where(where).orderBy(desc(posts.publishedAt)).limit(20).offset((f.page - 1) * 20),
      this.db.select({ n: count() }).from(posts).where(where),
    ]);
    return { items, total: total[0]!.n, page: f.page, size: 20 };
  }

  @Get('posts/:id')
  async post(@Param('id', ParseIntPipe) id: number) {
    const [p] = await this.db.select().from(posts).where(eq(posts.id, id));
    if (!p) throw new NotFoundException();
    return p;
  }

  @Post('posts')
  async createPost(@Body(new Zod(postSchema)) b: z.output<typeof postSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const body = cleanBody(b.body);
    const [p] = await this.db.insert(posts).values({ ...b, slug: b.slug ?? makeSlug(b.title.uz!), body, author: u.fullName, search: searchText(b.title, body) }).returning({ id: posts.id, slug: posts.slug }).catch(conflict);
    await this.audit.log({ userId: u.id, action: 'post_created', entity: 'post', entityId: p!.id, ip });
    return p;
  }

  @Patch('posts/:id') @HttpCode(204)
  async updatePost(@Param('id', ParseIntPipe) id: number, @Body(new Zod(postPatch)) b: z.output<typeof postPatch>, @User() u: SessionUser, @Ip() ip: string) {
    const body = cleanBody(b.body);
    const r = await this.db.update(posts).set({ ...b, body, search: searchText(b.title, body) }).where(eq(posts.id, id)).returning({ id: posts.id }).catch(conflict);
    if (!r.length) throw new NotFoundException();
    await this.audit.log({ userId: u.id, action: 'post_updated', entity: 'post', entityId: id, ip });
  }

  @Delete('posts/:id') @HttpCode(204) @Roles('admin')
  async deletePost(@Param('id', ParseIntPipe) id: number, @User() u: SessionUser, @Ip() ip: string) {
    await this.db.delete(posts).where(eq(posts.id, id));
    await this.audit.log({ userId: u.id, action: 'post_deleted', entity: 'post', entityId: id, ip });
  }

  @Get('pages')
  async pages(@Query(new Zod(listSchema)) f: z.output<typeof listSchema>) {
    const where = f.q ? ilike(pages.search, like(f.q)) : undefined;
    const [items, total, secs] = await Promise.all([
      this.db.select({ id: pages.id, slug: pages.slug, title: pages.title, sectionKey: pages.sectionKey, parentId: pages.parentId, status: pages.status, updatedAt: pages.updatedAt }).from(pages)
        .where(where).orderBy(pages.sectionKey, pages.order, pages.id).limit(50).offset((f.page - 1) * 50),
      this.db.select({ n: count() }).from(pages).where(where),
      this.db.select().from(sections).orderBy(sections.order),
    ]);
    return { items, total: total[0]!.n, page: f.page, size: 50, sections: secs };
  }

  /** Ota sahifani tanlash uchun: barcha sahifalarning nomi */
  @Get('pages/options')
  pageOptions() { return this.db.select({ id: pages.id, slug: pages.slug, title: pages.title, parentId: pages.parentId }).from(pages).orderBy(sql`${pages.title}->>'uz'`); }

  @Get('pages/:id')
  async page(@Param('id', ParseIntPipe) id: number) {
    const [p] = await this.db.select().from(pages).where(eq(pages.id, id));
    if (!p) throw new NotFoundException();
    return p;
  }

  private async checkParent(id: number | null, parentId: number | null) {
    const parents = new Map((await this.db.select({ id: pages.id, parentId: pages.parentId }).from(pages)).map((p) => [p.id, p.parentId]));
    if (parentId !== null && !parents.has(parentId)) throw new BadRequestException('Ota sahifa topilmadi');
    const seen = new Set<number>();
    for (let p = parentId; p != null && !seen.has(p); p = parents.get(p) ?? null) {
      if (p === id) throw new BadRequestException('Sahifa öziga yoki öz içki sahifasiga ota böla olmaydi');
      seen.add(p);
    }
  }

  @Post('pages')
  async createPage(@Body(new Zod(pageSchema)) b: z.output<typeof pageSchema>, @User() u: SessionUser, @Ip() ip: string) {
    await this.checkParent(null, b.parentId);
    const body = cleanBody(b.body);
    const [p] = await this.db.insert(pages).values({ ...b, body, editedAt: new Date(), search: pageSearch({ ...b, body }) }).returning({ id: pages.id, slug: pages.slug }).catch(conflict);
    // Bu manzil ilgari boshqa sahifaga yo'naltirilgan bo'lsa, endi yangi sahifaning o'zi ochiladi
    await this.db.delete(slugAliases).where(eq(slugAliases.alias, b.slug));
    await this.audit.log({ userId: u.id, action: 'page_created', entity: 'page', entityId: p!.id, ip });
    return p;
  }

  @Patch('pages/:id') @HttpCode(204)
  async updatePage(@Param('id', ParseIntPipe) id: number, @Body(new Zod(pageSchema)) b: z.output<typeof pageSchema>, @User() u: SessionUser, @Ip() ip: string) {
    await this.checkParent(id, b.parentId);
    const body = cleanBody(b.body);
    await this.db.transaction(async (tx) => {
      const [old] = await tx.select({ slug: pages.slug, title: pages.title, body: pages.body, documents: pages.documents, staff: pages.staff }).from(pages).where(eq(pages.id, id));
      if (!old) throw new NotFoundException();
      const next = { ...b, body, staff: b.staff ?? old.staff };
      // «Yangilangan» sanasi faqat mazmuni o'zgarganda yuradi: tartibi yoki menyudagi joyi o'zgarsa, matn yangilangan bo'lmaydi
      const was = { ...old, body: cleanBody(old.body) }, edited = (['title', 'body', 'documents', 'staff'] as const).some((k) => !isDeepStrictEqual(filled(next[k]), filled(was[k])));
      await tx.update(pages).set({ ...next, ...(edited ? { editedAt: new Date() } : {}), search: pageSearch(next) }).where(eq(pages.id, id));
      // Manzil o'zgarsa, eskisi yangisiga yo'naltiradi: tarqalgan havolalar va saytning o'z havolalari buzilmaydi
      if (old.slug !== b.slug) {
        await tx.delete(slugAliases).where(eq(slugAliases.alias, b.slug));
        await tx.update(slugAliases).set({ slug: b.slug }).where(eq(slugAliases.slug, old.slug));
        await tx.insert(slugAliases).values({ alias: old.slug, slug: b.slug }).onConflictDoUpdate({ target: slugAliases.alias, set: { slug: b.slug } });
      }
    }).catch(conflict);
    await this.audit.log({ userId: u.id, action: 'page_updated', entity: 'page', entityId: id, ip });
  }

  @Delete('pages/:id') @HttpCode(204) @Roles('admin')
  async deletePage(@Param('id', ParseIntPipe) id: number, @User() u: SessionUser, @Ip() ip: string) {
    const [c] = await this.db.select({ n: count() }).from(pages).where(eq(pages.parentId, id));
    if (c!.n) throw new ConflictException(`Sahifaning ${c!.n} ta içki sahifasi bor. Avval ularni köçiring yoki öçiring`);
    const r = await this.db.delete(pages).where(eq(pages.id, id)).returning({ id: pages.id });
    if (!r.length) throw new NotFoundException('Sahifa topilmadi');
    await this.audit.log({ userId: u.id, action: 'page_deleted', entity: 'page', entityId: id, ip });
  }

  @Post('media')
  async upload(@Req() req: AuthedRequest, @User() u: SessionUser, @Ip() ip: string) {
    const f = await (req as unknown as { file: () => Promise<MultipartFile | undefined> }).file();
    if (!f) throw new BadRequestException('Fayl tanlanmagan');
    const m = await storeFile(this.db, await f.toBuffer(), { originalName: f.filename, uploadedBy: u.id });
    if (!m) throw new BadRequestException('Faqat rasm, PDF, DOCX, XLSX yoki PPTX yuklaş mumkin');
    await this.audit.log({ userId: u.id, action: 'media_uploaded', entity: 'media', entityId: m.id, ip });
    return { url: m.url, mime: m.mime, name: m.originalName };
  }
}

@Controller('admin/users') @UseGuards(AuthGuard) @Roles('admin')
export class UsersController {
  constructor(@Inject(DB) private readonly db: Db, @Inject(AuditService) private readonly audit: AuditService) {}

  @Get() list() {
    return this.db.select({ id: users.id, email: users.email, fullName: users.fullName, role: users.role, active: users.active, totpEnabled: users.totpEnabled }).from(users).orderBy(users.fullName);
  }

  @Post()
  async create(@Body(new Zod(userSchema)) { password, ...b }: z.output<typeof userSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const [n] = await this.db.insert(users).values({ ...b, passwordHash: await hashPassword(password) }).returning({ id: users.id }).catch(conflict);
    await this.audit.log({ userId: u.id, action: 'user_created', entity: 'user', entityId: n!.id, ip });
    return n;
  }

  @Patch(':id') @HttpCode(204)
  async update(@Param('id', ParseUUIDPipe) id: string, @Body(new Zod(userPatch)) b: z.output<typeof userPatch>, @User() u: SessionUser, @Ip() ip: string) {
    if (id === u.id) throw new BadRequestException('Öz huquqingizni özgartira olmaysiz');
    if (!Object.keys(b).length) return;
    const { password, resetTotp, ...set } = b;
    const r = await this.db.update(users).set({
      ...set, ...(password ? { passwordHash: await hashPassword(password), failedLogins: 0, lockedUntil: null } : {}),
      ...(resetTotp ? { totpEnabled: false, totpSecret: null, totpLastStep: 0 } : {}),
    }).where(eq(users.id, id)).returning({ id: users.id });
    if (!r.length) throw new NotFoundException('Foydalanuvçi topilmadi');
    await this.db.delete(sessions).where(eq(sessions.userId, id));
    await this.audit.log({ userId: u.id, action: password ? 'user_password_reset' : resetTotp ? 'user_totp_reset' : 'user_updated', entity: 'user', entityId: id, ip });
  }

  @Get('audit')
  auditLog() {
    return this.db.select({ id: auditLogs.id, action: auditLogs.action, entity: auditLogs.entity, entityId: auditLogs.entityId, ip: auditLogs.ip, createdAt: auditLogs.createdAt, user: users.fullName })
      .from(auditLogs).leftJoin(users, eq(users.id, auditLogs.userId)).orderBy(desc(auditLogs.id)).limit(100);
  }
}

@Module({ controllers: [AdminController, UsersController] })
export class AdminModule {}
