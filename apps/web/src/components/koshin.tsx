import type { CSSProperties, ReactNode } from 'react';
import { DRAWN } from '@/lib/glyphs';
import type { Tongue } from '@/lib/tongues';

/** Koshin ranglari: sayt palitrasidan, yozuvi har birida o'qiladi */
export const TONE = { pine: 'on-dark bg-pine text-white', deep: 'on-dark bg-pine-deep text-white', link: 'on-dark bg-link text-white', mint: 'bg-mint text-ink', leaf: 'bg-leaf text-ink', sky: 'bg-sky text-ink', sand: 'bg-sand text-ink', mist: 'bg-mist text-ink' };
export type Tone = keyof typeof TONE;
/** Har tilning o'z rangi: dastur kartasida tilning harfi shu rangda turadi */
export const HUE: Partial<Record<string, Tone>> = { en: 'sky', ru: 'sand', de: 'leaf', fr: 'mint', ar: 'sand', zh: 'mint', es: 'sky', ja: 'leaf', ko: 'sand', it: 'sky', tr: 'mint' };

/** Sakkiz qirrali yulduz: peştoq va koshinlardagi girih naqshi. `size`: bitta takror kengligi */
export function Star({ id, size = 100, width = 2.2, className = '' }: { id: string; size?: number; width?: number; className?: string }) {
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`}>
      <defs><pattern id={`y-${id}`} width={size} height={size} patternUnits="userSpaceOnUse" viewBox="0 0 100 100"><path d="M50 8 62 21 79 21 79 38 92 50 79 62 79 79 62 79 50 92 38 79 21 79 21 62 8 50 21 38 21 21 38 21ZM50 8V0M50 92v8M8 50H0M92 50h8M21 21 0 0M79 21 100 0M21 79 0 100M79 79l21 21M50 30 58 42 70 50 58 58 50 70 42 58 30 50 42 42Z" fill="none" stroke="currentColor" strokeWidth={width} /></pattern></defs>
      <rect width="100%" height="100%" fill={`url(#y-${id})`} />
    </svg>
  );
}

/** Tillarning o'ziga xos harflari. O'zbekcha harflar umumiy to'plamda */
const LETTERS: Record<Tongue, string[]> = { en: ['W', 'th'], ru: ['Ж', 'Щ'], de: ['ß', 'ü'], fr: ['é', 'ç'], ar: ['ع', 'ض'], zh: ['语', '文'], es: ['ñ', '¿'], ja: ['あ', 'の'], ko: ['한', '글'], it: ['è', 'gli'], tr: ['ğ', 'ı'] };
export const letterOf = (t: Tongue, i = 0) => LETTERS[t][i % LETTERS[t].length]!;
const MIXED = ['Ж', '语', 'ß', 'Ö', 'ع', 'ñ', '한', 'é', 'あ', 'Ş', '学', 'W', 'ض', 'ç', 'Я', 'の', 'ğ', '글', 'ü', 'ك'];
const TONES: [Tone, Tone][] = [['mint', 'sand'], ['sand', 'mint'], ['sky', 'mint'], ['mint', 'sky'], ['leaf', 'mint'], ['mint', 'leaf']];
/** Har sahifaning o'z harflari: manzil o'zgarmaguncha o'zgarmaydi. `tongues`: sahifa aniq tillarga tegishli bo'lsa, o'sha tillarning harflari */
export function lettersFor(seed: string, tongues: Tongue[] = []) {
  let n = 7;
  for (const c of seed) n = (n * 31 + c.codePointAt(0)!) >>> 0;
  const pool = tongues.length > 1 ? tongues.map((t) => letterOf(t, n)) : tongues[0] ? LETTERS[tongues[0]] : MIXED, a = pool[n % pool.length]!, b = pool[(n + 1 + (n % (pool.length - 1))) % pool.length]!;
  return { letters: [a, a === b ? pool[(n + 1) % pool.length]! : b] as const, tones: TONES[n % TONES.length]! };
}

export function Letter({ c, className = '' }: { c: string; className?: string }) {
  const g = DRAWN[c];
  return g ? <svg aria-hidden viewBox={g.box} className={`letter-svg ${className}`}><path d={g.d} fill="currentColor" /></svg> : <span aria-hidden className={`letter ${className}`} style={c.length > 1 ? { '--letter': 1.45 / c.length } as CSSProperties : /[ğŞçÖ]/.test(c) ? { '--letter': 0.88, translate: c === 'ğ' ? '0 6%' : undefined } as CSSProperties : undefined}>{c}</span>;
}

export const LetterTile = ({ c, tone, className = '' }: { c: string; tone: Tone; className?: string }) => <div className={`tile ${TONE[tone]} ${className}`}><Letter c={c} /></div>;
export const StarTile = ({ id, className = '' }: { id: string; className?: string }) => <div className={`tile bg-pine-deep text-mint ${className}`}><Star id={id} /></div>;

/** Sarlavhaning eng uzun so'zi ustuniga sig'adigan kattalikda. `word` so'zdagi harflar soni */
export const fit = (title: string): CSSProperties => ({ '--word': Math.max(6, ...title.split(/[\s\u200b-]+/).map((w) => [...w].reduce((n, c) => n + (/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(c) ? 1.7 : /[mwшщжюфыМШЩЖЮФЫMW]/.test(c) ? 1.4 : /[iljtfr.,'’]/.test(c) ? 0.62 : 1), 0))) }) as CSSProperties;

/** Rangli bo'lak: koshin devorning matnli qismi */
export const Block = ({ tone, className = '', children }: { tone: Tone; className?: string; children: ReactNode }) => <div className={`${TONE[tone]} ${className}`}>{children}</div>;
