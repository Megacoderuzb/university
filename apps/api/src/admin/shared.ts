import { BadRequestException, ConflictException } from '@nestjs/common';
import { z } from 'zod';
import { i18nSchema } from '../common/http.js';
import { cleanHtml, normalize } from '../common/text.js';
import type { I18n } from '../db/schema.js';

export const title = i18nSchema.refine((t) => !!t.uz?.trim(), 'Özbekça sarlavha kerak');
export const localUrl = z.string().regex(/^(\/(?!\/)|https:\/\/)/, 'Manzil / yoki https:// bilan boşlansin').max(1000);
export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Faqat kiçik lotin harflari, raqam va çiziqça').max(160);
export const listSchema = z.object({ page: z.coerce.number().int().min(1).max(10_000).default(1), q: z.string().trim().max(100).default('') });
export const cleanBody = (b: I18n): I18n => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, cleanHtml(v ?? '')]));
export const like = (s: string) => `%${normalize(s).replace(/[\\%_]/g, '\\$&')}%`;

export function conflict(e: unknown): never {
  const x = e as { cause?: { code?: string }; code?: string }, code = x.cause?.code ?? x.code;
  if (code === '23505') throw new ConflictException('Bunday yozuv allaqaçon mavjud');
  if (code === '23503') throw new BadRequestException('Tanlangan bölinma yoki bölim topilmadi');
  throw e;
}
