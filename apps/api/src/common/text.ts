import sanitizeHtml from 'sanitize-html';
import type { I18n, Locale } from '../db/schema.js';

export const pick = (v: I18n | null | undefined, l: Locale): string => v?.[l] || v?.uz || v?.en || v?.ru || '';

/**
 * Qidiruv uchun bir xil ko'rinish: yangi (ö ğ ş ç) va eski (o‘ g‘ sh ch) lotin
 * yozuvlari bir-biriga mos kelishi uchun ikkalasi ham bitta shaklga keltiriladi.
 */
export function normalize(s: string): string {
  return s
    .toLowerCase()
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

export const searchText = (title: I18n, body: I18n): string =>
  normalize([...Object.values(title), ...Object.values(body).map(stripHtml)].join(' ')).slice(0, 60_000);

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
