import { sql } from 'drizzle-orm';
import {
  boolean, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid, type AnyPgColumn,
} from 'drizzle-orm/pg-core';

export const LOCALES = ['uz', 'ru', 'en', 'cn'] as const;
export type Locale = (typeof LOCALES)[number];
/** Har bir matn to'rt tilda saqlanadi; tarjima yo'q bo'lsa, uz ko'rsatiladi. */
export type I18n = Partial<Record<Locale, string>>;

const ts = (n: string) => timestamp(n, { withTimezone: true });
const createdAt = ts('created_at').notNull().defaultNow();
const updatedAt = ts('updated_at').notNull().defaultNow().$onUpdate(() => new Date());

export const roleEnum = pgEnum('role', ['admin', 'editor', 'reception']);
export const statusEnum = pgEnum('publish_status', ['draft', 'published']);
export const postKindEnum = pgEnum('post_kind', ['news', 'event', 'announcement', 'statement']);
export const appealTypeEnum = pgEnum('appeal_type', ['ariza', 'shikoyat', 'taklif']);
export const appealStatusEnum = pgEnum('appeal_status', ['new', 'in_review', 'extended', 'answered', 'rejected']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').notNull(),
  active: boolean('active').notNull().default(true),
  failedLogins: integer('failed_logins').notNull().default(0),
  lockedUntil: ts('locked_until'),
  totpSecret: text('totp_secret'),
  totpEnabled: boolean('totp_enabled').notNull().default(false),
  totpLastStep: integer('totp_last_step').notNull().default(0),
  createdAt,
});

export const sessions = pgTable('sessions', {
  tokenHash: text('token_hash').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  csrfToken: text('csrf_token').notNull(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  expiresAt: ts('expires_at').notNull(),
  createdAt,
}, (t) => [index('sessions_user_idx').on(t.userId)]);

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entity: text('entity'),
  entityId: text('entity_id'),
  ip: text('ip'),
  createdAt,
}, (t) => [index('audit_created_idx').on(t.createdAt)]);

export const media = pgTable('media', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Diskdagi nom, masalan `ab/ab12….webp`. Sayt uni /uploads/<path> orqali beradi. */
  path: text('path').notNull().unique(),
  originalName: text('original_name').notNull(),
  mime: text('mime').notNull(),
  size: integer('size').notNull(),
  width: integer('width'),
  height: integer('height'),
  /** Import qilingan bo'lsa eski saytdagi manzil; takror yuklab olmaslik uchun. */
  sourceUrl: text('source_url').unique(),
  uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt,
});

/** Bosh menyu bo'limlari (Universitet, Qabul, …) va ularning ichidagi guruhlar */
export const sections = pgTable('sections', {
  key: text('key').primaryKey(),
  title: jsonb('title').$type<I18n>().notNull(),
  /** Berilsa, bu yozuv shu bo'lim ichidagi guruh */
  parentKey: text('parent_key').references((): AnyPgColumn => sections.key, { onDelete: 'set null' }),
  /** Menyuda chiqmaydi, lekin sahifalari o'z joyida ishlayveradi (BRM: /brm) */
  hidden: boolean('hidden').notNull().default(false),
  order: integer('order').notNull().default(0),
});

export type DocLink = { title: I18n; url: string };
export type PersonCard = { name: I18n; role: I18n; note: I18n; photo: string | null; href: string | null };

export const pages = pgTable('pages', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  /** Berilsa, sahifa menyuda ham chiqadi (ichki sahifa bo'lsa ham) */
  sectionKey: text('section_key').references(() => sections.key, { onDelete: 'set null' }),
  parentId: integer('parent_id'),
  /** Menyuda sahifa o'rniga ochiladigan manzil (PDF yoki tashqi sayt) */
  externalUrl: text('external_url'),
  title: jsonb('title').$type<I18n>().notNull(),
  body: jsonb('body').$type<I18n>().notNull().default({}),
  documents: jsonb('documents').$type<DocLink[]>().notNull().default([]),
  staff: jsonb('staff').$type<PersonCard[]>().notNull().default([]),
  /** Sarlavha yonidagi surat. Berilmasa, sahifaning mavzusiga mos tayyor surat chiqadi */
  image: text('image'),
  order: integer('order').notNull().default(0),
  status: statusEnum('status').notNull().default('published'),
  search: text('search').notNull().default(''),
  /** Matnini odam admin panelda oxirgi marta qachon tahrirlagan. Import va texnik tuzatishlar yozilmaydi: saytdagi «Yangilangan» sanasi shu */
  editedAt: ts('edited_at'),
  updatedAt,
}, (t) => [
  index('pages_section_idx').on(t.sectionKey, t.order),
  index('pages_parent_idx').on(t.parentId),
  index('pages_search_idx').using('gin', sql`${t.search} gin_trgm_ops`),
]);

/** Eski til-slug'lari (/en/about-the-university) → asosiy slug */
export const slugAliases = pgTable('slug_aliases', {
  alias: text('alias').primaryKey(),
  slug: text('slug').notNull(),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  kind: postKindEnum('kind').notNull().default('news'),
  title: jsonb('title').$type<I18n>().notNull(),
  body: jsonb('body').$type<I18n>().notNull().default({}),
  cover: text('cover'),
  author: text('author'),
  status: statusEnum('status').notNull().default('draft'),
  publishedAt: ts('published_at').notNull().defaultNow(),
  /** Himoya yoki tadbir qachon bo'ladi. Berilsa, bosh sahifadagi taqvimda chiqadi */
  eventAt: ts('event_at'),
  /** Bosh sahifadagi suratli qatorda ko'rsatish */
  featured: boolean('featured').notNull().default(false),
  search: text('search').notNull().default(''),
  updatedAt,
}, (t) => [
  index('posts_list_idx').on(t.kind, t.status, t.publishedAt.desc()),
  index('posts_search_idx').using('gin', sql`${t.search} gin_trgm_ops`),
]);

export const faculties = pgTable('faculties', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: jsonb('name').$type<I18n>().notNull(),
  body: jsonb('body').$type<I18n>().notNull().default({}),
  image: text('image'),
  order: integer('order').notNull().default(0),
});

export const chairs = pgTable('chairs', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  facultyId: integer('faculty_id').references(() => faculties.id, { onDelete: 'set null' }),
  name: jsonb('name').$type<I18n>().notNull(),
  body: jsonb('body').$type<I18n>().notNull().default({}),
  order: integer('order').notNull().default(0),
});

/** id — eski saytdagi /teacher/<id>, manzillar o'zgarmasligi uchun saqlanadi. */
export const people = pgTable('people', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  photo: text('photo'),
  email: text('email'),
  search: text('search').notNull().default(''),
  phone: text('phone'),
  /** Tarjimai hol, ilmiy ishlar va qabul vaqti */
  bio: jsonb('bio').$type<I18n>().notNull().default({}),
}, (t) => [index('people_search_idx').using('gin', sql`${t.search} gin_trgm_ops`)]);

export const facultyStaff = pgTable('faculty_staff', {
  facultyId: integer('faculty_id').notNull().references(() => faculties.id, { onDelete: 'cascade' }),
  personId: integer('person_id').notNull().references(() => people.id, { onDelete: 'cascade' }),
  position: text('position').notNull(),
  order: integer('order').notNull().default(0),
}, (t) => [primaryKey({ columns: [t.facultyId, t.personId] })]);

export const chairStaff = pgTable('chair_staff', {
  chairId: integer('chair_id').notNull().references(() => chairs.id, { onDelete: 'cascade' }),
  personId: integer('person_id').notNull().references(() => people.id, { onDelete: 'cascade' }),
  position: text('position').notNull(),
  order: integer('order').notNull().default(0),
}, (t) => [primaryKey({ columns: [t.chairId, t.personId] }), index('chair_staff_person_idx').on(t.personId)]);

export const programs = pgTable('programs', {
  id: serial('id').primaryKey(),
  code: text('code').notNull(),
  level: text('level').$type<'bachelor' | 'master'>().notNull(),
  form: text('form').$type<'day' | 'evening' | 'external'>().notNull(),
  name: jsonb('name').$type<I18n>().notNull(),
  /** O'qitiladigan til: en, de, fr… Bosh sahifadagi til tanlovchi shu maydondan ishlaydi. */
  language: text('language'),
  order: integer('order').notNull().default(0),
}, (t) => [uniqueIndex('programs_uq').on(t.code, t.level, t.form, t.language)]);

export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt,
});

/** Shaxsiy maydonlar AES-256-GCM bilan shifrlanadi (common/crypto.ts). */
export const appeals = pgTable('appeals', {
  id: uuid('id').primaryKey().defaultRandom(),
  number: serial('number').notNull().unique(),
  type: appealTypeEnum('type').notNull(),
  addressee: text('addressee').notNull(),
  codeHash: text('code_hash').notNull(),
  nameEnc: text('name_enc').notNull(),
  addressEnc: text('address_enc').notNull(),
  phoneEnc: text('phone_enc').notNull(),
  emailEnc: text('email_enc'),
  textEnc: text('text_enc').notNull(),
  answerEnc: text('answer_enc'),
  status: appealStatusEnum('status').notNull().default('new'),
  locale: text('locale').$type<Locale>().notNull().default('uz'),
  consentAt: ts('consent_at').notNull(),
  dueAt: ts('due_at').notNull(),
  answeredAt: ts('answered_at'),
  assigneeId: uuid('assignee_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt,
}, (t) => [index('appeals_status_idx').on(t.status, t.dueAt)]);
