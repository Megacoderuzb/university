import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Program } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { courses, TONGUES } from '@/lib/tongues';

/** Universitetda öqitiladigan tillar o'z yozuvida, dasturi ko'pi oldinda. Son: shu tildagi ta'lim dasturlari */
export function Tongues({ l, d, programs }: { l: Locale; d: Dict; programs: Program[] }) {
  const list = TONGUES.map((t) => ({ ...t, n: courses(programs.filter((p) => p.language === t.code)).length })).filter((t) => t.n).sort((a, b) => b.n - a.n);
  if (!list.length) return null;
  return (
    <section className="on-dark bg-pine py-16 text-white lg:py-24">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 lg:mb-9">
          <h2 className="h-sec">{d.pickTongue}</h2>
          <Link href={href(l, '/dasturlar')} className="group inline-flex min-h-11 items-center gap-2 font-medium text-mint underline decoration-mint/40 underline-offset-4 transition-colors hover:decoration-mint">{d.programs}<ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link>
        </div>
        <ul className="-mx-2 flex flex-wrap gap-x-2 gap-y-1 sm:gap-x-6 lg:-mx-3 lg:gap-x-7">
          {list.map((t) => (
            <li key={t.code}>
              <Link href={href(l, `/dasturlar?language=${t.code}#${t.code}`)} aria-label={`${t.name}, ${t.n} ${plural(l, t.n, d.count.programs)}`} className="flex rounded-lg px-2 py-1 font-tongue text-[clamp(2.5rem,5.3vw,4.75rem)] leading-[1.3] tracking-[-0.02em] transition-colors duration-150 hover:text-mint active:text-mint lg:px-3">
                <bdi lang={t.lang}>{t.name}</bdi><span className="mt-[0.45em] ml-1.5 font-sans text-base leading-none font-medium tracking-normal text-mint tabular-nums">{t.n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Fakultet yoki kafedrada o'qitiladigan tillar, har biri o'z dasturlariga olib boradi */
export function TongueLinks({ list, l, d }: { list: typeof TONGUES; l: Locale; d: Dict }) {
  if (!list.length) return null;
  return (
    <ul aria-label={d.programs} className="-mx-2.5 mt-5 flex flex-wrap gap-x-3 gap-y-1">
      {list.map((t) => {
        const name = d.tongue[t.code as keyof typeof d.tongue];
        return <li key={t.code}><Link href={href(l, `/dasturlar?language=${t.code}#${t.code}`)} className="row-link min-h-11 justify-start gap-2.5 px-2.5"><bdi lang={t.lang} className="font-tongue text-[1.625rem] leading-[1.4]">{t.name}</bdi>{name !== t.name && <span className="text-[0.9375rem] text-muted">{name}</span>}</Link></li>;
      })}
    </ul>
  );
}
