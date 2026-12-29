import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpCode, Inject, Injectable, Ip, Module, NotFoundException, Param,
  ParseIntPipe, ParseUUIDPipe, Patch, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { and, asc, count, desc, eq, ilike, inArray, like as sqlLike, sql } from 'drizzle-orm';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { AuthGuard, Roles, User } from '../auth/auth.guard.js';
import type { SessionUser } from '../auth/auth.service.js';
import { AuditService } from '../common/audit.service.js';
import { personName } from '../common/calm.js';
import { i18nSchema, Zod } from '../common/http.js';
import { DEFAULTS, SETTINGS, textKey, textValue, withDefaults, type SettingKey } from '../common/site-data.js';
import { normalize } from '../common/text.js';
import { DB, type Db } from '../db/db.module.js';
import { chairs, chairStaff, faculties, facultyStaff, media, pages, people, posts, programs, sections, settings } from '../db/schema.js';
import { copies, UPLOAD_ROOT } from '../media/store.js';
import { cleanBody, conflict, like, listSchema, localUrl, slug, title } from './shared.js';

const order = z.number().int().min(0).max(10_000).default(100);
const id = z.number().int().positive();
const text = (max: number) => z.string().trim().max(max);
const phone = z.string().trim().regex(/^\+?[\d\s()-]{5,25}$/, 'Telefon raqamini tekşiring');
const emptyToNull = <T extends z.ZodType>(s: T) => z.preprocess((v) => (v === '' ? null : v), s.nullable());

const facultySchema = z.object({ slug, name: title, body: i18nSchema, image: localUrl.nullable(), order });
const chairSchema = z.object({ slug, name: title, body: i18nSchema, facultyId: id.nullable(), order });
const personSchema = z.object({
  name: text(200).min(3, 'Ism va familiyani yozing'), photo: localUrl.nullable(), email: emptyToNull(z.email('Emailni tekşiring')), phone: emptyToNull(phone), bio: i18nSchema,
  positions: z.array(z.object({ type: z.enum(['faculty', 'chair']), unitId: id, position: text(300).min(2, 'Lavozimni yozing'), order })).max(20)
    .refine((a) => new Set(a.map((x) => x.type + x.unitId)).size === a.length, 'Bitta bölinma ikki marta tanlangan'),
});
const programSchema = z.object({
  code: text(30).min(1, 'Dastur kodini yozing'), level: z.enum(['bachelor', 'master']), form: z.enum(['day', 'evening', 'external']), name: title,
  language: z.string().regex(/^[a-z]{2}$/).nullable(), order,
});
const sectionKey = z.string().regex(/^[a-z][a-z0-9-]{1,39}$/, 'Faqat kiçik lotin harflari, raqam va çiziqça');
const sectionSchema = z.object({ key: sectionKey, title, order, parentKey: sectionKey.nullable().default(null), hidden: z.boolean().default(false) });
const mediaList = listSchema.extend({ type: z.enum(['all', 'image', 'doc']).default('all') });

/** Admin panelda qo'shilgan xodimlar raqami shundan boshlanadi: eski saytdan import qilinadigan raqamlar bilan to'qnashmaydi */
const FIRST_PERSON_ID = 1_000_000;

@Injectable()
export class ContentService {
  constructor(@Inject(DB) readonly db: Db, @Inject(AuditService) private readonly audit: AuditService) {}
  log(u: SessionUser, ip: string, action: string, entity: string, entityId: string | number) { return this.audit.log({ userId: u.id, action, entity, entityId, ip }); }

  async savePerson(personId: number | null, { positions, ...b }: z.output<typeof personSchema>) {
    const name = personName(b.name), set = { ...b, name, bio: cleanBody(b.bio), search: normalize(name) };
    return this.db.transaction(async (tx) => {
      if (personId === null) {
        await tx.execute(sql`select pg_advisory_xact_lock(727001)`);
        const [m] = await tx.select({ n: sql<number>`coalesce(max(${people.id}), 0)::int` }).from(people);
        personId = Math.max(m!.n + 1, FIRST_PERSON_ID);
        await tx.insert(people).values({ id: personId, ...set });
      } else {
        const r = await tx.update(people).set(set).where(eq(people.id, personId)).returning({ id: people.id });
        if (!r.length) throw new NotFoundException('Xodim topilmadi');
        await tx.delete(facultyStaff).where(eq(facultyStaff.personId, personId));
        await tx.delete(chairStaff).where(eq(chairStaff.personId, personId));
      }
      for (const p of positions) {
        const v = { personId, position: p.position, order: p.order };
        if (p.type === 'faculty') await tx.insert(facultyStaff).values({ ...v, facultyId: p.unitId });
        else await tx.insert(chairStaff).values({ ...v, chairId: p.unitId });
      }
      return { id: personId };
    }).catch(conflict);
  }

  /** Fayl biror joyda ishlatilsa, o'sha joylar nomi qaytadi */
  async mediaUsage(path: string): Promise<string[]> {
    const s = `%${path.replace(/\.\w+$/, '').replace(/[\\%_]/g, '\\$&')}%`;
    const r = await this.db.execute<{ t: string }>(sql`
      select 'Xabar: ' || coalesce(title->>'uz', slug) as t from posts where cover like ${s} or body::text like ${s}
      union all select 'Sahifa: ' || coalesce(title->>'uz', slug) from pages where body::text like ${s} or documents::text like ${s} or staff::text like ${s} or external_url like ${s} or image like ${s}
      union all select 'Xodim: ' || name from people where photo like ${s} or bio::text like ${s}
      union all select 'Fakultet: ' || coalesce(name->>'uz', slug) from faculties where image like ${s} or body::text like ${s}
      union all select 'Kafedra: ' || coalesce(name->>'uz', slug) from chairs where body::text like ${s}
      union all select case key when 'shots' then 'Sayt suratlari' when 'buildings' then 'Binolar' else 'Sozlamalar' end from settings where value::text like ${s}
      limit 5`);
    return r.rows.map((x) => x.t);
  }
}

@Controller('admin') @UseGuards(AuthGuard) @Roles('admin', 'editor')
export class ContentController {
  constructor(@Inject(ContentService) private readonly svc: ContentService) {}
  private get db() { return this.svc.db; }

  @Get('stats')
  async stats() {
    const n = async (t: typeof posts | typeof pages | typeof people | typeof faculties | typeof chairs | typeof programs | typeof media, where?: ReturnType<typeof eq>) =>
      (await this.db.select({ n: count() }).from(t).where(where))[0]!.n;
    const [postsN, drafts, pagesN, peopleN, facultiesN, chairsN, programsN, mediaN, latest] = await Promise.all([
      n(posts), n(posts, eq(posts.status, 'draft')), n(pages), n(people), n(faculties), n(chairs), n(programs), n(media),
      this.db.select({ id: posts.id, title: posts.title, status: posts.status, publishedAt: posts.publishedAt, cover: posts.cover }).from(posts).orderBy(desc(posts.updatedAt)).limit(6),
    ]);
    return { posts: postsN, drafts, pages: pagesN, people: peopleN, faculties: facultiesN, chairs: chairsN, programs: programsN, media: mediaN, latest };
  }

  // ——— Xodimlar ———
  @Get('people')
  async people(@Query(new Zod(listSchema)) f: z.output<typeof listSchema>) {
    const where = f.q ? ilike(people.search, like(f.q)) : undefined;
    const [items, total] = await Promise.all([
      this.db.select({ id: people.id, name: people.name, photo: people.photo, email: people.email }).from(people).where(where).orderBy(asc(people.name)).limit(20).offset((f.page - 1) * 20),
      this.db.select({ n: count() }).from(people).where(where),
    ]);
    const ids = items.map((p) => p.id);
    const [a, b] = ids.length ? await Promise.all([
      this.db.select({ id: facultyStaff.personId, position: facultyStaff.position, unit: faculties.name }).from(facultyStaff).innerJoin(faculties, eq(faculties.id, facultyStaff.facultyId)).where(inArray(facultyStaff.personId, ids)),
      this.db.select({ id: chairStaff.personId, position: chairStaff.position, unit: chairs.name }).from(chairStaff).innerJoin(chairs, eq(chairs.id, chairStaff.chairId)).where(inArray(chairStaff.personId, ids)),
    ]) : [[], []];
    return { items: items.map((p) => { const x = [...a, ...b].find((y) => y.id === p.id); return { ...p, position: x?.position ?? '', unit: x?.unit.uz ?? '' }; }), total: total[0]!.n, page: f.page, size: 20 };
  }

  @Get('people/:id')
  async person(@Param('id', ParseIntPipe) pid: number) {
    const [p] = await this.db.select().from(people).where(eq(people.id, pid));
    if (!p) throw new NotFoundException('Xodim topilmadi');
    const [a, b] = await Promise.all([
      this.db.select().from(facultyStaff).where(eq(facultyStaff.personId, pid)), this.db.select().from(chairStaff).where(eq(chairStaff.personId, pid)),
    ]);
    const { search: _, ...rest } = p;
    return { ...rest, positions: [
      ...a.map((x) => ({ type: 'faculty', unitId: x.facultyId, position: x.position, order: x.order })), ...b.map((x) => ({ type: 'chair', unitId: x.chairId, position: x.position, order: x.order })),
    ] };
  }

  @Post('people')
  async createPerson(@Body(new Zod(personSchema)) b: z.output<typeof personSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.svc.savePerson(null, b);
    await this.svc.log(u, ip, 'person_created', 'person', r.id);
    return r;
  }

  @Patch('people/:id') @HttpCode(204)
  async updatePerson(@Param('id', ParseIntPipe) pid: number, @Body(new Zod(personSchema)) b: z.output<typeof personSchema>, @User() u: SessionUser, @Ip() ip: string) {
    await this.svc.savePerson(pid, b);
    await this.svc.log(u, ip, 'person_updated', 'person', pid);
  }

  @Delete('people/:id') @HttpCode(204) @Roles('admin')
  async deletePerson(@Param('id', ParseIntPipe) pid: number, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.db.delete(people).where(eq(people.id, pid)).returning({ id: people.id });
    if (!r.length) throw new NotFoundException('Xodim topilmadi');
    await this.svc.log(u, ip, 'person_deleted', 'person', pid);
  }

  // ——— Fakultet va kafedralar ———
  @Get('faculties')
  async faculties() {
    const [fs, cs, ss] = await Promise.all([
      this.db.select({ id: faculties.id, slug: faculties.slug, name: faculties.name, order: faculties.order }).from(faculties).orderBy(asc(faculties.order), asc(faculties.id)),
      this.db.select({ id: chairs.facultyId, n: count() }).from(chairs).groupBy(chairs.facultyId), this.db.select({ id: facultyStaff.facultyId, n: count() }).from(facultyStaff).groupBy(facultyStaff.facultyId),
    ]);
    return fs.map((f) => ({ ...f, chairs: cs.find((c) => c.id === f.id)?.n ?? 0, staff: ss.find((s) => s.id === f.id)?.n ?? 0 }));
  }

  @Get('faculties/:id')
  async faculty(@Param('id', ParseIntPipe) fid: number) {
    const [f] = await this.db.select().from(faculties).where(eq(faculties.id, fid));
    if (!f) throw new NotFoundException('Fakultet topilmadi');
    const staff = await this.db.select({ id: people.id, name: people.name, position: facultyStaff.position }).from(facultyStaff).innerJoin(people, eq(people.id, facultyStaff.personId)).where(eq(facultyStaff.facultyId, fid)).orderBy(asc(facultyStaff.order));
    return { ...f, staff };
  }

  @Post('faculties')
  async createFaculty(@Body(new Zod(facultySchema)) b: z.output<typeof facultySchema>, @User() u: SessionUser, @Ip() ip: string) {
    const [f] = await this.db.insert(faculties).values({ ...b, body: cleanBody(b.body) }).returning({ id: faculties.id }).catch(conflict);
    await this.svc.log(u, ip, 'faculty_created', 'faculty', f!.id);
    return f;
  }

  @Patch('faculties/:id') @HttpCode(204)
  async updateFaculty(@Param('id', ParseIntPipe) fid: number, @Body(new Zod(facultySchema)) b: z.output<typeof facultySchema>, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.db.update(faculties).set({ ...b, body: cleanBody(b.body) }).where(eq(faculties.id, fid)).returning({ id: faculties.id }).catch(conflict);
    if (!r.length) throw new NotFoundException('Fakultet topilmadi');
    await this.svc.log(u, ip, 'faculty_updated', 'faculty', fid);
  }

  @Delete('faculties/:id') @HttpCode(204) @Roles('admin')
  async deleteFaculty(@Param('id', ParseIntPipe) fid: number, @User() u: SessionUser, @Ip() ip: string) {
    const [c] = await this.db.select({ n: count() }).from(chairs).where(eq(chairs.facultyId, fid));
    if (c!.n) throw new ConflictException(`Fakultetda ${c!.n} ta kafedra bor. Avval ularni boşqa fakultetga ötkazing yoki öçiring`);
    const r = await this.db.delete(faculties).where(eq(faculties.id, fid)).returning({ id: faculties.id });
    if (!r.length) throw new NotFoundException('Fakultet topilmadi');
    await this.svc.log(u, ip, 'faculty_deleted', 'faculty', fid);
  }

  @Get('chairs')
  async chairs() {
    const [cs, ss] = await Promise.all([
      this.db.select({ id: chairs.id, slug: chairs.slug, name: chairs.name, order: chairs.order, facultyId: chairs.facultyId, faculty: faculties.name }).from(chairs)
        .leftJoin(faculties, eq(faculties.id, chairs.facultyId)).orderBy(asc(faculties.order), asc(chairs.order), asc(chairs.id)),
      this.db.select({ id: chairStaff.chairId, n: count() }).from(chairStaff).groupBy(chairStaff.chairId),
    ]);
    return cs.map((c) => ({ ...c, faculty: c.faculty?.uz ?? '', staff: ss.find((s) => s.id === c.id)?.n ?? 0 }));
  }

  @Get('chairs/:id')
  async chair(@Param('id', ParseIntPipe) cid: number) {
    const [c] = await this.db.select().from(chairs).where(eq(chairs.id, cid));
    if (!c) throw new NotFoundException('Kafedra topilmadi');
    const staff = await this.db.select({ id: people.id, name: people.name, position: chairStaff.position }).from(chairStaff).innerJoin(people, eq(people.id, chairStaff.personId)).where(eq(chairStaff.chairId, cid)).orderBy(asc(chairStaff.order));
    return { ...c, staff };
  }

  @Post('chairs')
  async createChair(@Body(new Zod(chairSchema)) b: z.output<typeof chairSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const [c] = await this.db.insert(chairs).values({ ...b, body: cleanBody(b.body) }).returning({ id: chairs.id }).catch(conflict);
    await this.svc.log(u, ip, 'chair_created', 'chair', c!.id);
    return c;
  }

  @Patch('chairs/:id') @HttpCode(204)
  async updateChair(@Param('id', ParseIntPipe) cid: number, @Body(new Zod(chairSchema)) b: z.output<typeof chairSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.db.update(chairs).set({ ...b, body: cleanBody(b.body) }).where(eq(chairs.id, cid)).returning({ id: chairs.id }).catch(conflict);
    if (!r.length) throw new NotFoundException('Kafedra topilmadi');
    await this.svc.log(u, ip, 'chair_updated', 'chair', cid);
  }

  @Delete('chairs/:id') @HttpCode(204) @Roles('admin')
  async deleteChair(@Param('id', ParseIntPipe) cid: number, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.db.delete(chairs).where(eq(chairs.id, cid)).returning({ id: chairs.id });
    if (!r.length) throw new NotFoundException('Kafedra topilmadi');
    await this.svc.log(u, ip, 'chair_deleted', 'chair', cid);
  }

  // ——— Ta'lim dasturlari ———
  @Get('programs') programs() { return this.db.select().from(programs).orderBy(asc(programs.order), asc(programs.id)); }

  @Get('programs/:id')
  async program(@Param('id', ParseIntPipe) pid: number) {
    const [p] = await this.db.select().from(programs).where(eq(programs.id, pid));
    if (!p) throw new NotFoundException('Dastur topilmadi');
    return p;
  }

  @Post('programs')
  async createProgram(@Body(new Zod(programSchema)) b: z.output<typeof programSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const [p] = await this.db.insert(programs).values(b).returning({ id: programs.id }).catch(conflict);
    await this.svc.log(u, ip, 'program_created', 'program', p!.id);
    return p;
  }

  @Patch('programs/:id') @HttpCode(204)
  async updateProgram(@Param('id', ParseIntPipe) pid: number, @Body(new Zod(programSchema)) b: z.output<typeof programSchema>, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.db.update(programs).set(b).where(eq(programs.id, pid)).returning({ id: programs.id }).catch(conflict);
    if (!r.length) throw new NotFoundException('Dastur topilmadi');
    await this.svc.log(u, ip, 'program_updated', 'program', pid);
  }

  @Delete('programs/:id') @HttpCode(204) @Roles('admin')
  async deleteProgram(@Param('id', ParseIntPipe) pid: number, @User() u: SessionUser, @Ip() ip: string) {
    const r = await this.db.delete(programs).where(eq(programs.id, pid)).returning({ id: programs.id });
    if (!r.length) throw new NotFoundException('Dastur topilmadi');
    await this.svc.log(u, ip, 'program_deleted', 'program', pid);
  }

  // ——— Fayllar ———
  @Get('media')
  async media(@Query(new Zod(mediaList)) f: z.output<typeof mediaList>) {
    const where = and(f.q ? ilike(media.originalName, `%${f.q.replace(/[\\%_]/g, '\\$&')}%`) : undefined,
      f.type === 'image' ? sqlLike(media.mime, 'image/%') : f.type === 'doc' ? sql`${media.mime} not like 'image/%'` : undefined);
    const [rows, total] = await Promise.all([
      this.db.select({ id: media.id, path: media.path, name: media.originalName, mime: media.mime, size: media.size, createdAt: media.createdAt }).from(media).where(where).orderBy(desc(media.createdAt)).limit(24).offset((f.page - 1) * 24),
      this.db.select({ n: count() }).from(media).where(where),
    ]);
    return { items: rows.map(({ path, ...m }) => ({ ...m, url: `/uploads/${path}` })), total: total[0]!.n, page: f.page, size: 24 };
  }

  @Delete('media/:id') @HttpCode(204) @Roles('admin')
  async deleteMedia(@Param('id', ParseUUIDPipe) mid: string, @User() u: SessionUser, @Ip() ip: string) {
    const [m] = await this.db.select().from(media).where(eq(media.id, mid));
    if (!m) throw new NotFoundException('Fayl topilmadi');
    const used = await this.svc.mediaUsage(m.path);
    if (used.length) throw new ConflictException(`Fayl saytda işlatilmoqda. ${used.join('; ')}`);
    await this.db.delete(media).where(eq(media.id, mid));
    const file = join(UPLOAD_ROOT, m.path);
    await Promise.all(copies(file).map((x) => unlink(x).catch(() => undefined)));
    await this.svc.log(u, ip, 'media_deleted', 'media', mid);
  }
}

/** Butun saytga ta'sir qiladigan sozlamalar: faqat administrator */
@Controller('admin') @UseGuards(AuthGuard) @Roles('admin')
export class SiteController {
  constructor(@Inject(ContentService) private readonly svc: ContentService) {}
  private get db() { return this.svc.db; }

  @Get('sections')
  async sections() {
    const [ss, ns] = await Promise.all([
      this.db.select().from(sections).orderBy(asc(sections.order), asc(sections.key)), this.db.select({ key: pages.sectionKey, n: count() }).from(pages).groupBy(pages.sectionKey),
    ]);
    return ss.map((s) => ({ ...s, pages: ns.find((x) => x.key === s.key)?.n ?? 0 }));
  }

  /** Menyu ikki qavatli: bo'lim va uning ichidagi guruh */
  private async checkSection(key: string, parentKey: string | null) {
    if (!parentKey) return;
    const all = await this.db.select({ key: sections.key, parentKey: sections.parentKey }).from(sections), parent = all.find((s) => s.key === parentKey);
    if (!parent || parentKey === key) throw new BadRequestException('Tanlangan yuqori bölim topilmadi');
    if (parent.parentKey) throw new BadRequestException('Guruh içida yana guruh böla olmaydi');
    if (all.some((s) => s.parentKey === key)) throw new BadRequestException('Bu bölimning öz guruhlari bor, uni boşqa bölimga kiritib bölmaydi');
  }

  @Post('sections')
  async createSection(@Body(new Zod(sectionSchema)) b: z.output<typeof sectionSchema>, @User() u: SessionUser, @Ip() ip: string) {
    await this.checkSection(b.key, b.parentKey);
    await this.db.insert(sections).values(b).catch(conflict);
    await this.svc.log(u, ip, 'section_created', 'section', b.key);
    return { key: b.key };
  }

  @Patch('sections/:key') @HttpCode(204)
  async updateSection(@Param('key') key: string, @Body(new Zod(sectionSchema.omit({ key: true }))) b: Omit<z.output<typeof sectionSchema>, 'key'>, @User() u: SessionUser, @Ip() ip: string) {
    await this.checkSection(key, b.parentKey);
    const r = await this.db.update(sections).set(b).where(eq(sections.key, key)).returning({ key: sections.key });
    if (!r.length) throw new NotFoundException('Bölim topilmadi');
    await this.svc.log(u, ip, 'section_updated', 'section', key);
  }

  @Delete('sections/:key') @HttpCode(204)
  async deleteSection(@Param('key') key: string, @User() u: SessionUser, @Ip() ip: string) {
    const [p] = await this.db.select({ n: count() }).from(pages).where(eq(pages.sectionKey, key));
    if (p!.n) throw new ConflictException(`Bölimda ${p!.n} ta sahifa bor. Avval ularni boşqa bölimga ötkazing`);
    const [g] = await this.db.select({ n: count() }).from(sections).where(eq(sections.parentKey, key));
    if (g!.n) throw new ConflictException(`Bölimda ${g!.n} ta guruh bor. Avval ularni boşqa bölimga ötkazing`);
    const r = await this.db.delete(sections).where(eq(sections.key, key)).returning({ key: sections.key });
    if (!r.length) throw new NotFoundException('Bölim topilmadi');
    await this.svc.log(u, ip, 'section_deleted', 'section', key);
  }

  /** Hamma sozlama: bazada yo'qlari boshlang'ich qiymati bilan. `own`: admin panelda o'zgartirilganlari */
  @Get('settings')
  async settings() {
    const rows = await this.db.select().from(settings).where(inArray(settings.key, Object.keys(SETTINGS)));
    return { ...withDefaults(rows), own: rows.map((r) => r.key).filter((k) => Object.hasOwn(DEFAULTS, k)) };
  }

  /** Bitta yozuv: boshqa admin shu vaqtda boshqasini o'zgartirsa, ikkalasi ham saqlanadi. `value: null` asl matnni qaytaradi */
  @Put('texts') @HttpCode(204)
  async saveText(@Body(new Zod(z.object({ key: textKey, value: textValue.nullable() }))) b: { key: string; value: z.output<typeof textValue> | null }, @User() u: SessionUser, @Ip() ip: string) {
    const value = Object.fromEntries(Object.entries(b.value ?? {}).filter(([, v]) => v));
    if (Object.keys(value).length) {
      const one = { [b.key]: value };
      await this.db.insert(settings).values({ key: 'texts', value: one }).onConflictDoUpdate({ target: settings.key, set: { value: sql`${settings.value} || ${JSON.stringify(one)}::jsonb`, updatedAt: new Date() } });
    } else await this.db.update(settings).set({ value: sql`${settings.value} - ${b.key}::text` }).where(eq(settings.key, 'texts'));
    await this.svc.log(u, ip, 'text_updated', 'text', b.key);
  }

  /** Xodimlarning bazadagi lavozimlari: boshqa tillardagi nomi shu ro'yxat bo'yicha yoziladi */
  @Get('positions')
  async positions() {
    const r = await this.db.execute<{ p: string }>(sql`select distinct trim(position) p from (select position from faculty_staff union select position from chair_staff) x where trim(position) <> '' order by 1`);
    return r.rows.map((x) => x.p);
  }

  /** Boshlang'ich qiymatiga qaytarish */
  @Delete('settings/:key') @HttpCode(204)
  async resetSetting(@Param('key') key: string, @User() u: SessionUser, @Ip() ip: string) {
    if (!Object.hasOwn(DEFAULTS, key)) throw new NotFoundException('Bunday sozlama yöq');
    await this.db.delete(settings).where(eq(settings.key, key));
    await this.svc.log(u, ip, 'settings_reset', 'settings', key);
  }

  @Put('settings/:key') @HttpCode(204)
  async saveSetting(@Param('key') key: string, @Body() body: { value?: unknown }, @User() u: SessionUser, @Ip() ip: string) {
    if (!Object.hasOwn(SETTINGS, key)) throw new NotFoundException('Bunday sozlama yöq');
    const r = SETTINGS[key as SettingKey].safeParse(body?.value);
    if (!r.success) throw new BadRequestException({ message: 'Maʼlumotlar notöğri kiritilgan', fields: Object.fromEntries(r.error.issues.map((i) => [i.path.join('.') || key, i.message])) });
    await this.db.insert(settings).values({ key, value: r.data }).onConflictDoUpdate({ target: settings.key, set: { value: r.data, updatedAt: new Date() } });
    await this.svc.log(u, ip, 'settings_updated', 'settings', key);
  }
}

@Module({ controllers: [ContentController, SiteController], providers: [ContentService] })
export class ContentModule {}
