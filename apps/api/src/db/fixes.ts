import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { searchText } from '../common/text.js';
import { CN_CHAIRS, CN_FACULTIES, CN_PAGES } from './cn-names.js';
import type { connect } from './connect.js';
import { chairs, faculties, pages, settings, type I18n } from './schema.js';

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

/** Bir martalik tuzatishlar. Bazada belgisi qoladi: qayta ishga tushganda admin paneldagi keyingi o'zgarishlarga tegmaydi. */
export async function applyFixes(db: ReturnType<typeof connect>['db']): Promise<boolean> {
  return db.transaction(async (tx) => {
    const once = (key: string) => tx.insert(settings).values({ key, value: new Date().toISOString() }).onConflictDoNothing().returning({ key: settings.key });
    if (!(await once('_fix_1')).length) return false;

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
    for (const [table, names] of [[faculties, CN_FACULTIES], [chairs, CN_CHAIRS]] as const) {
      for (const p of await tx.select({ id: table.id, slug: table.slug, name: table.name, body: table.body }).from(table)) {
        const name = fixCn(fixText(p.name), names[p.slug]), body = fixText(p.body);
        if (!same([name, body], [p.name, p.body])) await tx.update(table).set({ name, body }).where(eq(table.id, p.id));
      }
    }
    return true;
  });
}
