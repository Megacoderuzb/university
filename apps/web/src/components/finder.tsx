'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Program } from '@/lib/api';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { TONGUES } from '@/lib/tongues';

type Text = Pick<Dict, 'programs' | 'programsLead' | 'heroPick' | 'heroAll' | 'programsIn' | 'bachelor' | 'master' | 'day' | 'evening' | 'external' | 'admission'>;

/** Til tanlanadi, shu tilga oid ta'lim yo'nalishlari bosqichlar bo'yicha chiqadi */
export function Finder({ l, d, programs }: { l: Locale; d: Text; programs: Program[] }) {
  const [code, setCode] = useState('en');
  // Bir dasturning kunduzgi va kechki shakllari bitta qatorda
  const rows = new Map<string, { p: Program; forms: string[] }>();
  for (const p of programs.filter((x) => x.language === code)) {
    const k = p.level + p.code + p.name, r = rows.get(k);
    if (r) r.forms.push(d[p.form]); else rows.set(k, { p, forms: [d[p.form]] });
  }
  const list = [...rows.values()];
  return (
    <section className="bg-pine">
      <div className="on-dark wrap pt-20 pb-14 text-center text-white lg:pt-28 lg:pb-16">
        <h2 className="h-big">{d.programs}</h2>
        <p className="mx-auto mt-6 max-w-[48ch] text-lg text-white/85">{d.programsLead}</p>
        <Link href={href(l, '/dasturlar')} className="btn-mint mt-8">{d.heroAll}</Link>
      </div>
      <div className="bg-linear-to-b from-pine from-50% to-paper to-50%"><div className="wrap">
        <div className="rounded-2xl border border-line bg-paper p-5 shadow-[0_30px_60px_-40px_rgb(7_43_38/0.6)] sm:p-10">
        <fieldset>
          <legend className="sr-only">{d.heroPick}</legend>
          <div className="flex flex-wrap gap-2">
            {TONGUES.map((x) => (
              <label key={x.code} className="cursor-pointer">
                <input type="radio" name="tongue" value={x.code} checked={x.code === code} onChange={() => setCode(x.code)} className="peer sr-only" />
                <span lang={x.lang} className="grid min-h-11 place-items-center rounded-full border border-line bg-paper px-5 transition-colors duration-150 peer-checked:border-pine peer-checked:bg-pine peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-link hover:border-link active:bg-press">{x.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-8 grid gap-x-12 gap-y-8 lg:min-h-[21rem] lg:grid-cols-2" aria-live="polite">
          {(['bachelor', 'master'] as const).map((level) => {
            const items = list.filter((x) => x.p.level === level);
            return items.length > 0 && (
              <div key={level}>
                <h3 className="text-lg font-semibold">{d[level]} <span className="font-normal text-muted">({items.length})</span></h3>
                <ul className="mt-3 divide-y divide-line border-y border-line">
                  {items.map(({ p, forms }) => (
                    <li key={p.code + p.name} className="py-3">
                      <p className="leading-snug font-medium">{p.name}</p>
                      <p className="mt-0.5 text-sm text-muted"><span className="tabular-nums">{p.code}</span>, {forms.join(' / ')}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        </div>
      </div></div>
    </section>
  );
}
