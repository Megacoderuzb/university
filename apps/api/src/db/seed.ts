import { eq, sql } from 'drizzle-orm';
import { hashPassword } from '../auth/auth.service.js';
import { searchText } from '../common/text.js';
import { connect } from './connect.js';
import { applyFixes } from './fixes.js';
import { faculties, pages, programs, sections, settings, users } from './schema.js';
import { FACULTIES, MENU, PROGRAMS, SETTINGS } from './seed-data.js';

/** Qayta ishga tushirish xavfsiz: mavjud yozuvlarga tegmaydi. */
const { db, pool } = connect();

// Boshlang'ich ma'lumot faqat bir marta yoziladi: aks holda admin panelda o'chirilgan yozuvlar har yangilanishda qaytib kelardi.
const [seeded] = await db.select().from(settings).where(eq(settings.key, '_seeded'));
if (!seeded) {
  for (const [i, s] of MENU.entries()) {
    await db.insert(sections).values({ key: s.key, title: s.title, order: i }).onConflictDoNothing();
    for (const [j, [slug, uz, ru, en, url]] of s.items.entries()) {
      const title = { uz, ru, en };
      await db.insert(pages).values({ slug, title, sectionKey: s.key, order: j, externalUrl: url, search: searchText(title, {}) }).onConflictDoNothing();
    }
  }
  await db.insert(faculties).values(FACULTIES.map(([slug, uz, ru, en], order) => ({ slug, name: { uz, ru, en }, order }))).onConflictDoNothing();
  const [{ n } = { n: 0 }] = (await db.execute<{ n: number }>(sql`select count(*)::int n from programs`)).rows;
  if (!n) await db.insert(programs).values(PROGRAMS.map((p, order) => ({ ...p, order })));
  await db.insert(settings).values(Object.entries(SETTINGS).map(([key, value]) => ({ key, value }))).onConflictDoNothing();
  await db.insert(settings).values({ key: '_seeded', value: new Date().toISOString() }).onConflictDoNothing();
}

if (await applyFixes(db)) console.log('Kontent tuzatildi: bo‘sh sahifalar yashirildi, xitoycha nomlar yozildi');

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  if (ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD kamida 12 ta belgi bo‘lsin');
  const r = await db.insert(users).values({ email: ADMIN_EMAIL.toLowerCase(), fullName: 'Administrator', role: 'admin', passwordHash: await hashPassword(ADMIN_PASSWORD) }).onConflictDoNothing().returning({ id: users.id });
  console.log(r.length ? `Admin yaratildi: ${ADMIN_EMAIL}` : 'Admin allaqachon mavjud');
} else console.log('ADMIN_EMAIL / ADMIN_PASSWORD berilmagan: admin yaratilmadi');
await pool.end();
console.log('Boshlang‘ich ma’lumotlar yozildi');
