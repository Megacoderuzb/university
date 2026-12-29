import type { CSSProperties, ReactNode } from 'react';
import { DRAWN } from '@/lib/glyphs';
import type { Tongue } from '@/lib/tongues';

/** Bo'lak ranglari: sayt palitrasidan, yozuvi har birida o'qiladi */
export const TONE = { pine: 'on-dark bg-pine text-white', deep: 'on-dark bg-pine-deep text-white', link: 'on-dark bg-link text-white', mint: 'bg-mint text-ink', leaf: 'bg-leaf text-ink', sky: 'bg-sky text-ink', sand: 'bg-sand text-ink', mist: 'bg-mist text-ink' };
export type Tone = keyof typeof TONE;
/** Har tilning o'z rangi: bosh sahifada ham, dastur kartalarida ham bir xil. Yorqin yashil bu yerda yo'q, u ustiga kelganda chiqadi */
export const HUE: Partial<Record<string, Tone>> = { en: 'sky', ru: 'sand', de: 'leaf', fr: 'sky', ar: 'sand', zh: 'leaf', es: 'sky', ja: 'sand', ko: 'leaf', it: 'sky', tr: 'sand' };

/** Tillarning o'ziga xos harflari. O'zbekcha harflar umumiy to'plamda */
const LETTERS: Record<Tongue, string[]> = { en: ['W', 'th'], ru: ['Ж', 'Щ'], de: ['ß', 'ü'], fr: ['é', 'ç'], ar: ['ع', 'ض'], zh: ['语', '文'], es: ['ñ', '¿'], ja: ['あ', 'の'], ko: ['한', '글'], it: ['è', 'gli'], tr: ['ğ', 'ı'] };
export const letterOf = (t: Tongue, i = 0) => LETTERS[t][i % LETTERS[t].length]!;
const MIXED = ['Ж', '语', 'ß', 'Ö', 'ع', 'ñ', '한', 'é', 'あ', 'Ş', '学', 'W', 'ض', 'ç', 'Я', 'の', 'ğ', '글', 'ü', 'ك'];
/** Har sahifaning o'z harflari: manzil o'zgarmaguncha o'zgarmaydi. `tongues`: sahifa aniq tillarga tegishli bo'lsa, o'sha tillarning harflari */
export function lettersFor(seed: string, tongues: Tongue[] = []) {
  let n = 7;
  for (const c of seed) n = (n * 31 + c.codePointAt(0)!) >>> 0;
  const pool = tongues.length > 1 ? tongues.map((t) => letterOf(t, n)) : tongues[0] ? LETTERS[tongues[0]] : MIXED, a = pool[n % pool.length]!, b = pool[(n + 1 + (n % (pool.length - 1))) % pool.length]!;
  return [a, a === b ? pool[(n + 1) % pool.length]! : b] as const;
}

export function Letter({ c, className = '' }: { c: string; className?: string }) {
  const g = DRAWN[c];
  return g ? <svg aria-hidden viewBox={g.box} className={`letter-svg ${className}`}><path d={g.d} fill="currentColor" /></svg> : <span aria-hidden className={`letter ${className}`} style={c.length > 1 ? { '--letter': 1.45 / c.length } as CSSProperties : /[ğŞçÖ]/.test(c) ? { '--letter': 0.88, translate: c === 'ğ' ? '0 6%' : undefined } as CSSProperties : undefined}>{c}</span>;
}

/** Sarlavhaning eng uzun so'zi ustuniga sig'adigan kattalikda. `word` so'zdagi harflar soni */
export const fit = (title: string): CSSProperties => ({ '--word': Math.max(6, ...title.split(/[\s\u200b-]+/).map((w) => [...w].reduce((n, c) => n + (/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(c) ? 1.7 : /[mwшщжюфыМШЩЖЮФЫMW]/.test(c) ? 1.4 : /[iljtfr.,'’]/.test(c) ? 0.62 : 1), 0))) }) as CSSProperties;
