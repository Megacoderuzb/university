'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Program } from '@/lib/api';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { TONGUES } from '@/lib/tongues';

type Text = Pick<Dict, 'heroTitle' | 'heroPick' | 'heroAll' | 'programsIn' | 'bachelor' | 'master' | 'day' | 'evening' | 'external' | 'admission'>;

export function Finder({ l, d, programs }: { l: Locale; d: Text; programs: Program[] }) {
  const [code, setCode] = useState('en');
  const t = TONGUES.find((x) => x.code === code)!;
  // Bir dasturning kunduzgi va kechki shakllari bitta qatorda
  const rows = new Map<string, { p: Program; forms: string[] }>();
  for (const p of programs.filter((x) => x.language === code)) {
    const k = p.level + p.code + p.name, r = rows.get(k);
    if (r) r.forms.push(d[p.form]); else rows.set(k, { p, forms: [d[p.form]] });
  }
  const list = [...rows.values()];
  return (
    <section className="on-dark bg-pine text-white">
      <div className="wrap grid gap-x-14 gap-y-10 py-10 lg:grid-cols-[1.15fr_1fr] lg:py-16">
        <div className="flex min-w-0 flex-col">
          <h1 className="max-w-[20ch] text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.15] font-medium">{d.heroTitle}</h1>
          <p key={code} lang={t.lang} dir={code === 'ar' ? 'rtl' : 'ltr'} aria-hidden
            className={`word-in my-auto py-8 font-display leading-[1.05] font-bold tracking-[-0.04em] whitespace-nowrap text-mint ${[...t.hello].length > 5 || ['ja', 'ko'].includes(code) ? 'text-[clamp(3.2rem,8.6vw,7.4rem)]' : 'text-[clamp(5rem,14.5vw,12rem)]'} ${code === 'ar' ? 'text-left tracking-normal' : ''}`}>{t.hello}</p>
          <fieldset>
            <legend className="mb-3 text-white/80">{d.heroPick}</legend>
            <div className="flex flex-wrap gap-2">
              {TONGUES.map((x) => (
                <label key={x.code} className="cursor-pointer">
                  <input type="radio" name="tongue" value={x.code} checked={x.code === code} onChange={() => setCode(x.code)} className="peer sr-only" />
                  <span lang={x.lang} className="block rounded-md border border-white/30 px-3.5 py-2 transition-colors peer-checked:border-mint peer-checked:bg-mint peer-checked:text-pine-deep peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mint hover:border-mint active:bg-mint/20">{x.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="flex min-w-0 flex-col rounded-xl bg-paper p-6 text-ink sm:p-8 lg:min-h-[33rem]" aria-live="polite">
          <h2 className="text-xl font-semibold"><bdi lang={t.lang}>{t.name}</bdi>: {list.length} {d.programsIn}</h2>
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {list.map(({ p, forms }) => (
              <li key={p.level + p.code + p.name} className="py-3">
                <p className="leading-snug font-medium">{p.name}</p>
                <p className="mt-0.5 text-sm text-muted"><span className="tabular-nums">{p.code}</span>, {d[p.level]}, {forms.join(' / ')}</p>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <Link href={href(l, '/qabul-20262027')} className="btn-main">{d.admission}</Link>
            <Link href={href(l, '/dasturlar')} className="btn-line">{d.heroAll}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
