import { eq } from 'drizzle-orm';
import { fileTypeFromBuffer } from 'file-type';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { config } from '../config.js';
import type { Db } from '../db/db.module.js';
import { media } from '../db/schema.js';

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
/** Kartochkalar uchun kichik nusxa: <nom>-640.webp */
export const writeThumb = async (file: string, img: Buffer) =>
  writeFile(file.replace(/\.webp$/, '-640.webp'), await sharp(img).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 76 }).toBuffer());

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
