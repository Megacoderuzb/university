import sanitizeHtml from 'sanitize-html';
import type { I18n, Locale } from '../db/schema.js';

export const pick = (v: I18n | null | undefined, l: Locale): string => v?.[l] || v?.uz || v?.en || v?.ru || '';

/** Kirill harflari lotinga: «қабул» va «qabul» qidiruvda bitta so'z. Ruscha matn ham, ruscha so'rov ham shu qoida bilan o'giriladi */
const KIRILL: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
const fromCyrillic = (s: string) => (/[\u0400-\u04FF]/.test(s) ? s.replace(/(?<!\p{L})е/gu, 'ye').replace(/[\u0400-\u04FF]/g, (c) => KIRILL[c] ?? c) : s);

/**
 * Qidiruv uchun bir xil ko'rinish: yangi (ö ğ ş ç) va eski (o‘ g‘ sh ch) lotin hamda kirill
 * yozuvlari bir-biriga mos kelishi uchun hammasi bitta shaklga keltiriladi. Brauzerdagi nusxasi: web/src/lib/find.ts
 */
export function normalize(s: string): string {
  return fromCyrillic(s.toLowerCase().normalize('NFC'))
    .replace(/[’‘ʻʼ`´']/g, '')
    .replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
}

export const stripHtml = (h: string): string =>
  sanitizeHtml(h.replace(/<\/(p|div|li|h\d|td|tr)>|<br\s*\/?>/gi, ' $&'), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ').trim();

/** `more`: matndan tashqari qidiriladigan so'zlar, masalan sahifadagi hujjat va xodimlarning nomi */
export const searchText = (title: I18n, body: I18n, more: I18n[] = []): string =>
  normalize([...Object.values(title), ...more.flatMap((x) => Object.values(x)), ...Object.values(body).map(stripHtml)].join(' ')).slice(0, 60_000);
type Rich = { title: I18n; body: I18n; documents?: { title: I18n }[]; staff?: { name: I18n; role: I18n }[] };
export const pageSearch = (p: Rich) => searchText(p.title, p.body, [...(p.documents ?? []).map((d) => d.title), ...(p.staff ?? []).flatMap((s) => [s.name, s.role])]);

/** Matnni so'z o'rtasidan uzmasdan qisqartiradi. Xitoychada bo'sh joy yo'q, u to'g'ridan-to'g'ri kesiladi */
export const cut = (t: string, n: number): string => (t.length <= n ? t : `${/\s/.test(t.slice(n / 2, n)) ? t.slice(0, n + 1).replace(/\s+\S*$/, '') : t.slice(0, n)}`.replace(/[\s,;:.–—-]+$/, '') + '…');

/** Qidirilgan so'z uchragan joy atrofidagi matn. Hech qaysisi uchramasa, matnning boshi */
export function around(t: string, terms: string[], n: number): string {
  const list = t.split(' ');
  let at = -1, len = 0;
  for (let i = 0; i < list.length && at < 0; i++) if (terms.some((x) => normalize(list[i]!).includes(x))) at = i;
  // Topilgan so'z qisqa parchada ham ko'rinib tursin
  while (at > 0 && len < n / 4) len += list[--at]!.length + 1;
  return (at > 0 ? '…' : '') + cut(list.slice(Math.max(0, at)).join(' '), n);
}

/** Kontent HTML'i: faqat ma'noli teglar, hech qanday style/script/event. */
export function cleanHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'u', 's', 'sub', 'sup', 'br', 'hr', 'blockquote',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption', 'figure', 'figcaption', 'img', 'iframe'],
    allowedAttributes: {
      a: ['href', 'rel', 'target'], img: ['src', 'alt', 'width', 'height', 'loading'],
      th: ['colspan', 'rowspan', 'scope'], td: ['colspan', 'rowspan'], ol: ['start'],
      iframe: ['src', 'title', 'loading', 'allowfullscreen'],
    },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowProtocolRelative: false,
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'youtube.com'],
    transformTags: {
      b: 'strong', i: 'em', h1: 'h2', h5: 'h4', h6: 'h4',
      a: (tagName, a): sanitizeHtml.Tag => ({
        tagName,
        attribs: /^https?:/i.test(a.href ?? '') ? { href: a.href!, target: '_blank', rel: 'noopener noreferrer' } : { href: a.href ?? '' },
      }),
      img: (tagName, a) => ({ tagName, attribs: { ...a, alt: a.alt ?? '', loading: 'lazy' } }),
      iframe: (tagName, a) => ({ tagName, attribs: { ...a, loading: 'lazy', title: a.title || 'Video' } }),
    },
    exclusiveFilter: (f) => (['p', 'h2', 'h3', 'h4', 'li', 'strong', 'em', 'a'].includes(f.tag) && !f.text.trim() && !f.mediaChildren.length)
      || (f.tag === 'iframe' && !f.attribs.src) || (f.tag === 'img' && !f.attribs.src),
  }).replace(/(&nbsp;|\u00a0)/g, ' ').replace(/ {2,}/g, ' ').trim();
}
