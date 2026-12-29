import {
  BadRequestException, Body, ConflictException, Controller, Get, HttpCode, Inject, Injectable, Ip, Module, NotFoundException, Param,
  ParseUUIDPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { and, asc, count, desc, eq, inArray, lt, sql } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import { z } from 'zod';
import { AuthGuard, Roles, User } from '../auth/auth.guard.js';
import type { SessionUser } from '../auth/auth.service.js';
import { AuditService } from '../common/audit.service.js';
import { decrypt, encrypt, safeEqual, sha256 } from '../common/crypto.js';
import { Zod } from '../common/http.js';
import { DB, type Db } from '../db/db.module.js';
import { withDefaults } from '../common/site-data.js';
import { appeals, LOCALES, settings } from '../db/schema.js';

const DAY = 86_400_000;
/** O‘RQ-445, 28-modda: ariza va shikoyat — 15 kun, taklif — bir oygacha */
export const dueDate = (type: 'ariza' | 'shikoyat' | 'taklif', from = new Date()) => new Date(+from + (type === 'taklif' ? 30 : 15) * DAY);
const OPEN = ['new', 'in_review', 'extended'] as const;

const createSchema = z.object({
  type: z.enum(['ariza', 'shikoyat', 'taklif']),
  addressee: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/),
  fullName: z.string().trim().min(5).max(200).refine((s) => s.split(/\s+/).length >= 2, 'Familiya, ism va şarifni töliq yozing'),
  address: z.string().trim().min(5).max(400),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, 'Telefon raqamini tekşiring'),
  email: z.union([z.literal(''), z.email('Emailni tekşiring')]).optional(),
  text: z.string().trim().min(20, 'Kamida 20 ta belgi yozing').max(10_000),
  consent: z.literal(true, 'Rozilik kerak'),
  locale: z.enum(LOCALES).default('uz'),
  /** Botlar to'ldiradigan yashirin maydon */
  website: z.string().max(200).optional(),
});
const statusSchema = z.object({ number: z.coerce.number().int().positive().max(2_000_000_000), code: z.string().trim().toUpperCase().regex(/^[A-Z2-9]{10}$/) });
const listSchema = z.object({ status: z.enum(['open', 'overdue', 'closed']).default('open'), page: z.coerce.number().int().min(1).max(10_000).default(1) });
const updateSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('in_review') }),
  z.object({ status: z.literal('extended') }),
  z.object({ status: z.enum(['answered', 'rejected']), answer: z.string().trim().min(5, 'Javob matnini yozing').max(20_000) }),
]);

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

@Injectable()
export class AppealsService {
  constructor(@Inject(DB) private readonly db: Db, @Inject(AuditService) private readonly audit: AuditService) {}

  /** Murojaat yuborsa bo'ladigan rahbarlar: admin paneldagi ro'yxat */
  private async addressees() { return withDefaults(await this.db.select().from(settings).where(eq(settings.key, 'addressees'))).addressees; }

  async create(b: z.output<typeof createSchema>) {
    if (b.website) throw new BadRequestException('Söröv qabul qilinmadi');
    if (!(await this.addressees()).some((x) => x.key === b.addressee)) throw new BadRequestException({ message: 'Murojaat kimga yuborilişini tanlang', fields: { addressee: 'Murojaat kimga yuborilişini tanlang' } });
    const code = newCode();
    const [r] = await this.db.insert(appeals).values({
      type: b.type, addressee: b.addressee, locale: b.locale, codeHash: sha256(code), consentAt: new Date(), dueAt: dueDate(b.type),
      nameEnc: encrypt(b.fullName), addressEnc: encrypt(b.address), phoneEnc: encrypt(b.phone),
      emailEnc: b.email ? encrypt(b.email) : null, textEnc: encrypt(b.text),
    }).returning({ number: appeals.number, dueAt: appeals.dueAt });
    return { ...r!, code };
  }

  async status(b: z.output<typeof statusSchema>) {
    const [a] = await this.db.select().from(appeals).where(eq(appeals.number, b.number));
    // Raqam bor-yo'qligini bildirmaslik uchun ikkala holatda ham bir xil javob.
    if (!safeEqual(a?.codeHash ?? '', sha256(b.code)) || !a) throw new NotFoundException('Raqam yoki kod notöğri');
    return { number: a.number, status: a.status, type: a.type, createdAt: a.createdAt, dueAt: a.dueAt, answeredAt: a.answeredAt, answer: a.answerEnc ? decrypt(a.answerEnc) : null };
  }

  async list(f: z.output<typeof listSchema>) {
    const open = inArray(appeals.status, [...OPEN]);
    const where = f.status === 'open' ? open : f.status === 'overdue' ? and(open, lt(appeals.dueAt, new Date())) : inArray(appeals.status, ['answered', 'rejected']);
    const size = 20;
    const names = await this.addressees(), to = (k: string) => names.find((x) => x.key === k)?.name.uz ?? k;
    const [rows, total] = await Promise.all([
      this.db.select().from(appeals).where(where).orderBy(f.status === 'closed' ? desc(appeals.answeredAt) : asc(appeals.dueAt)).limit(size).offset((f.page - 1) * size),
      this.db.select({ n: count() }).from(appeals).where(where),
    ]);
    return {
      total: total[0]!.n, page: f.page, size,
      items: rows.map((a) => ({ id: a.id, number: a.number, type: a.type, addressee: to(a.addressee), status: a.status, name: decrypt(a.nameEnc), createdAt: a.createdAt, dueAt: a.dueAt })),
    };
  }

  async one(id: string, user: SessionUser, ip: string) {
    const [a] = await this.db.select().from(appeals).where(eq(appeals.id, id));
    if (!a) throw new NotFoundException('Murojaat topilmadi');
    // Shaxsiy ma'lumot ochilgani har safar jurnalga yoziladi.
    await this.audit.log({ userId: user.id, action: 'appeal_viewed', entity: 'appeal', entityId: a.number, ip });
    return {
      id: a.id, number: a.number, type: a.type, addressee: (await this.addressees()).find((x) => x.key === a.addressee)?.name.uz ?? a.addressee, status: a.status, createdAt: a.createdAt, dueAt: a.dueAt, answeredAt: a.answeredAt,
      name: decrypt(a.nameEnc), address: decrypt(a.addressEnc), phone: decrypt(a.phoneEnc), email: a.emailEnc && decrypt(a.emailEnc),
      text: decrypt(a.textEnc), answer: a.answerEnc && decrypt(a.answerEnc),
    };
  }

  async update(id: string, b: z.output<typeof updateSchema>, user: SessionUser, ip: string) {
    const [a] = await this.db.select().from(appeals).where(eq(appeals.id, id));
    if (!a) throw new NotFoundException('Murojaat topilmadi');
    if (b.status === 'extended' && (a.type === 'taklif' || a.status === 'extended')) throw new ConflictException('Bu murojaat muddatini uzaytirib bölmaydi');
    const set = b.status === 'in_review' ? { status: b.status, assigneeId: user.id }
      : b.status === 'extended' ? { status: b.status, dueAt: new Date(+a.createdAt + 30 * DAY) }
      : { status: b.status, answerEnc: encrypt(b.answer), answeredAt: new Date(), assigneeId: user.id };
    const from = b.status === 'in_review' ? (['new'] as const) : OPEN;
    const done = await this.db.update(appeals).set(set).where(and(eq(appeals.id, id), inArray(appeals.status, [...from]))).returning({ id: appeals.id });
    if (!done.length) throw new ConflictException('Murojaat holati allaqaçon özgargan');
    await this.audit.log({ userId: user.id, action: `appeal_${b.status}`, entity: 'appeal', entityId: a.number, ip });
  }

  async counts() {
    const open = inArray(appeals.status, [...OPEN]);
    const [o, d] = await Promise.all([
      this.db.select({ n: count() }).from(appeals).where(open),
      this.db.select({ n: count() }).from(appeals).where(and(open, sql`${appeals.dueAt} < now()`)),
    ]);
    return { open: o[0]!.n, overdue: d[0]!.n };
  }
}

@Controller('appeals')
export class AppealsController {
  constructor(@Inject(AppealsService) private readonly svc: AppealsService) {}
  @Post() @Throttle({ default: { limit: 5, ttl: 3_600_000 } })
  create(@Body(new Zod(createSchema)) b: z.output<typeof createSchema>) { return this.svc.create(b); }
  @Post('status') @HttpCode(200) @Throttle({ default: { limit: 10, ttl: 60_000 } })
  status(@Body(new Zod(statusSchema)) b: z.output<typeof statusSchema>) { return this.svc.status(b); }
}

@Controller('admin/appeals') @UseGuards(AuthGuard) @Roles('admin', 'reception')
export class AdminAppealsController {
  constructor(@Inject(AppealsService) private readonly svc: AppealsService) {}
  @Get() list(@Query(new Zod(listSchema)) f: z.output<typeof listSchema>) { return this.svc.list(f); }
  @Get('counts') counts() { return this.svc.counts(); }
  @Get(':id') one(@Param('id', ParseUUIDPipe) id: string, @User() u: SessionUser, @Ip() ip: string) { return this.svc.one(id, u, ip); }
  @Patch(':id') @HttpCode(204)
  update(@Param('id', ParseUUIDPipe) id: string, @Body(new Zod(updateSchema)) b: z.output<typeof updateSchema>, @User() u: SessionUser, @Ip() ip: string) {
    return this.svc.update(id, b, u, ip);
  }
}

@Module({ controllers: [AppealsController, AdminAppealsController], providers: [AppealsService] })
export class AppealsModule {}
