import { eq } from 'drizzle-orm';
import { fileTypeFromBuffer } from 'file-type';
import { randomBytes } from 'node:crypto';
import { access, mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { config } from '../config.js';
import type { Db } from '../db/db.module.js';
import { media } from '../db/schema.js';

/** Kesh asl faylni ochiq ushlab turadi: Windows'da bunday faylni o'chirib bo'lmaydi */
sharp.cache(false);

export const UPLOAD_ROOT = resolve(config.UPLOAD_DIR);
const DOCS: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
};
/** Eski Word/Excel (OLE) makros tashishi mumkin: faqat importda, admin yuklamalarida emas */
const LEGACY = ['doc', 'xls', 'ppt'];
const IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];

/** Rasmni webp qilib qayta kodlaydi */
export const encodeImage = (buf: Buffer) => sharp(buf, { limitInputPixels: 60_000_000 }).rotate()
  .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
/** Rasmning kichik nusxalari: <nom>-320.webp (kichik karta), -640 (karta, telefon), -1080 (telefonda butun kenglik, planshet) */
export const SIZES = [320, 640, 800, 1080] as const;
const COPY = new RegExp(`^/uploads/([0-9a-f]{2}/[0-9a-f]{32})-(${SIZES.join('|')})\\.webp$`);
export const copies = (file: string) => (file.endsWith('.webp') ? [file, ...SIZES.map((w) => file.replace(/\.webp$/, `-${w}.webp`))] : [file]);
const resize = async (from: string | Buffer, to: string, width: number) => {
  // Yarim yozilgan rasm hech kimga ko'rinmasin: avval yoniga yoziladi, keyin nomi almashadi
  const temp = `${to}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(temp, await sharp(from).resize({ width, withoutEnlargement: true }).webp({ quality: width > 640 ? 74 : 72, effort: 5 }).toBuffer());
  await rename(temp, to);
};
export const writeThumb = (file: string, img: Buffer) => resize(img, file.replace(/\.webp$/, '-640.webp'), 640);

const busy = new Map<string, Promise<void>>();
let line: Promise<unknown> = Promise.resolve();
/** Kichik nusxa birinchi so'ralganda yasaladi: eskidan yuklangan rasmlarga ham qo'lda hech narsa qilish kerak emas. Bir vaqtda bittadan, faqat shu uch o'lchamda */
export async function ensureSize(url: string): Promise<void> {
  const m = COPY.exec(url.split('?')[0]!);
  if (!m) return;
  const to = join(UPLOAD_ROOT, `${m[1]}-${m[2]}.webp`), from = join(UPLOAD_ROOT, `${m[1]}.webp`), there = (p: string) => access(p).then(() => true, () => false);
  if (await there(to) || !(await there(from))) return;
  const work = busy.get(to) ?? line.then(() => resize(from, to, Number(m[2]))).catch(() => undefined).finally(() => busy.delete(to));
  busy.set(to, work); line = work;
  await work;
}

/**
 * Fayl turi nomidan emas, tarkibidan aniqlanadi. Rasm qayta kodlanadi (EXIF/GPS va
 * yashirilgan kod yo'qoladi), nom tasodifiy bo'ladi. Ruxsat etilmagan tur uchun null.
 */
export async function storeFile(db: Db, buf: Buffer, meta: { originalName: string; sourceUrl?: string; uploadedBy?: string; legacyOffice?: boolean }) {
  const type = await fileTypeFromBuffer(buf);
  if (!type) return null;
  let out = buf, ext: string | undefined = DOCS[type.mime], mime: string = type.mime, width: number | undefined, height: number | undefined;
  if (IMAGES.includes(type.mime)) {
    const r = await encodeImage(buf);
    out = r.data; ext = 'webp'; mime = 'image/webp'; width = r.info.width; height = r.info.height;
  }
  if (!ext && meta.legacyOffice && type.mime === 'application/x-cfb') ext = LEGACY.find((e) => meta.originalName.toLowerCase().endsWith('.' + e));
  if (!ext) return null;
  const name = randomBytes(16).toString('hex');
  const path = `${name.slice(0, 2)}/${name}.${ext}`;
  const file = join(UPLOAD_ROOT, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, out, { flag: 'wx' });
  if (ext === 'webp') await writeThumb(file, out);
  const [row] = await db.insert(media).values({ path, originalName: meta.originalName.slice(0, 255), mime, size: out.length, width, height, sourceUrl: meta.sourceUrl, uploadedBy: meta.uploadedBy }).returning();
  return { ...row!, url: `/uploads/${path}` };
}

export const findBySource = async (db: Db, sourceUrl: string) => {
  const [m] = await db.select({ path: media.path }).from(media).where(eq(media.sourceUrl, sourceUrl));
  return m ? `/uploads/${m.path}` : null;
};
