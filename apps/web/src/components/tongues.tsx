import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Program } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { brief, courses, NATIVE, TONGUES } from '@/lib/tongues';

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** O'rganiladigan tillar yirik qatorlarda: sayt tilidagi nomi, yonida o'z tilidagi nomi. Har biri o'z dasturlarini ochadi, dasturi ko'pi oldinda */
export function Tongues({ l, d, programs }: { l: Locale; d: Dict; programs: Program[] }) {
  const list = TONGUES.map((t) => ({ ...t, n: courses(programs.filter((p) => p.language === t.code)).length })).filter((t) => t.n).sort((a, b) => b.n - a.n);
  if (!list.length) return null;
  return (
    <section className="wrap sec">
      <h2 className="h-big mb-10 max-w-[14ch] lg:mb-14 [:lang(zh)_&]:max-w-none">{d.pickTongue}</h2>
      <ul className="grid gap-x-[var(--gut)] rule-t md:grid-cols-2">
        {list.map((t) => (
          <li key={t.code}>
            <Link href={href(l, `/dasturlar?language=${t.code}`)} className="group flex h-full items-center gap-x-4 rule-b2 py-3.5 transition-[background-color,padding] duration-150 hover:bg-hover active:bg-hover sm:py-4 md:hover:px-5">
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4"><span className="text-[clamp(1.7rem,3.3vw,3.4rem)] leading-[1.08] disp">{up(brief(d.tongue[t.code]))}</span>{NATIVE[t.code] !== up(brief(d.tongue[t.code])) && <span lang={t.code} className="text-lg font-medium text-muted group-hover:text-onhover">{NATIVE[t.code]}</span>}</span>
              <span className="shrink-0 text-right leading-tight font-medium max-sm:text-[0.9375rem]">{t.n}{l === 'cn' ? '' : ' '}{plural(l, t.n, d.tracks)}</span>
              <ArrowRight size={26} strokeWidth={2.2} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
        <li>
          <Link href={href(l, '/dasturlar')} className="group flex h-full items-center justify-between gap-4 bg-mint px-5 py-3.5 wrap-anywhere transition-colors duration-150 hover:bg-ink hover:text-white active:bg-ink active:text-white sm:py-4">
            <span className="text-[clamp(1.7rem,3.3vw,3.4rem)] leading-[1.08] disp">{d.allPrograms}</span><ArrowRight size={26} strokeWidth={2.2} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </li>
      </ul>
    </section>
  );
}

/** Fakultet yoki kafedrada o'qitiladigan tillar: sarlavha ostidagi tugmalar, har biri o'z dasturlarini ochadi */
export function TongueLinks({ list, l, d }: { list: typeof TONGUES; l: Locale; d: Dict }) {
  if (!list.length) return null;
  return (
    <ul aria-label={d.programs} className="mt-8 flex flex-wrap gap-2">
      {list.map((t) => <li key={t.code}><Link href={href(l, `/dasturlar?language=${t.code}`)} className="btn-mint">{up(d.tongue[t.code])}<ArrowRight size={17} aria-hidden /></Link></li>)}
    </ul>
  );
}
