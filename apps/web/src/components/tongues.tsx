import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Program } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { courses, TONGUES } from '@/lib/tongues';

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** O'rganiladigan tillar sayt tilida, har biri o'z dasturlariga olib boradigan karta. Dasturi ko'pi oldinda */
export function Tongues({ l, d, programs }: { l: Locale; d: Dict; programs: Program[] }) {
  const list = TONGUES.map((t) => ({ ...t, n: courses(programs.filter((p) => p.language === t.code)).length })).filter((t) => t.n).sort((a, b) => b.n - a.n);
  if (!list.length) return null;
  return (
    <section className="on-dark bg-pine py-16 text-white lg:py-24">
      <div className="wrap">
        <h2 className="h-sec mb-8 lg:mb-10">{d.pickTongue}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {list.map((t) => (
            <li key={t.code}>
              <Link href={href(l, `/dasturlar?language=${t.code}`)} className="group flex h-full flex-col justify-between gap-5 rounded-2xl bg-white p-4 text-ink transition-colors duration-150 hover:bg-mint active:bg-mint sm:min-h-32 sm:p-5">
                <span className="font-display text-[clamp(1.25rem,2vw,1.625rem)] leading-tight text-balance">{up(d.tongue[t.code])}</span>
                <span className="flex items-center justify-between gap-2 text-sm text-muted group-hover:text-pine-deep sm:text-[0.9375rem]">{t.n}{l === 'cn' ? '' : ' '}{plural(l, t.n, d.tracks)}<span className="grid size-9 shrink-0 place-items-center rounded-full bg-leaf text-pine transition-colors duration-150 group-hover:bg-pine group-hover:text-white"><ArrowRight size={18} aria-hidden /></span></span>
              </Link>
            </li>
          ))}
          <li className="max-lg:hidden">
            <Link href={href(l, '/dasturlar')} className="group flex h-full min-h-32 flex-col justify-between gap-5 rounded-2xl border border-white/35 p-5 transition-colors duration-150 hover:border-mint hover:text-mint">
              <span className="font-display text-[1.625rem] leading-tight">{d.allPrograms}</span><ArrowRight size={22} aria-hidden className="self-end transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </li>
        </ul>
        <p className="mt-6 lg:hidden"><Link href={href(l, '/dasturlar')} className="btn-mint">{d.allPrograms}<ArrowRight size={18} aria-hidden /></Link></p>
      </div>
    </section>
  );
}

/** Fakultet yoki kafedrada o'qitiladigan tillar: sarlavha ostidagi tugmalar, har biri o'z dasturlarini ochadi */
export function TongueLinks({ list, l, d }: { list: typeof TONGUES; l: Locale; d: Dict }) {
  if (!list.length) return null;
  return (
    <ul aria-label={d.programs} className="mt-7 flex flex-wrap gap-2.5">
      {list.map((t) => <li key={t.code}><Link href={href(l, `/dasturlar?language=${t.code}`)} className="btn border border-white/35 hover:border-mint hover:text-mint">{up(d.tongue[t.code])}<ArrowRight size={17} aria-hidden /></Link></li>)}
    </ul>
  );
}
