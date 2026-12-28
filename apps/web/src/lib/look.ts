import { cache } from 'react';

/** Saytning uch ko'rinishi va manzili: Koshin asosiy manzilda, Saroy /v2 da, Ovoz /v3 da. Mazmuni bitta, faqat dizayni boshqa */
export const LOOKS = { koshin: '', saroy: '/v2', ovoz: '/v3' } as const;
export type Look = keyof typeof LOOKS;

/**
 * Shu so'rovning ko'rinishi: `loc()` manzildan o'qib yozadi, `href()` va server komponentlari undan foydalanadi.
 * Brauzerdagi komponentlarda ishlamaydi, u yerda `useLook()` va `useHref()` (components/look.tsx).
 */
const now = cache((): { look: Look } => ({ look: 'koshin' }));
export const look = () => now().look;
export const setLook = (x: Look) => { now().look = x; };

/** Ichki manzildagi `[locale]`: "ru" yoki "ru-v2" (proxy.ts shunday yozadi) → til va ko'rinish */
export function place(s: string): { l: 'uz' | 'ru' | 'en' | 'cn'; look: Look } | null {
  const m = /^(uz|ru|en|cn)(?:-(v2|v3))?$/.exec(s);
  return m && { l: m[1] as 'uz', look: m[2] === 'v2' ? 'saroy' : m[2] === 'v3' ? 'ovoz' : 'koshin' };
}
/** Manzilning ko'rinish va tilsiz qismi: "/v2/ru/rektorat" → "/rektorat" */
export const bare = (path: string) => path.replace(/^(?:\/v[23])?(?:\/(?:uz|ru|en|cn)(?:-v[23])?)?(?=[/?#]|$)/, '') || '/';
