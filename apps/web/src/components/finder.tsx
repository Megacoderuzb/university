'use client';
import { ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { simple } from '@/lib/find';
import { plural, type Dict, type Locale } from '@/lib/i18n';
import type { Subject } from '@/lib/intake';
import { fill, money, type Seats } from '@/lib/live';
import type { PageText } from '@/lib/page-text';
import type { Form, Track } from '@/lib/tracks';
import type { Tongue } from '@/lib/tongues';
import { HUE, Letter, letterOf, TONE } from './koshin';
import { useLook } from './look';

type D = Pick<Dict, 'bachelor' | 'master' | 'day' | 'evening' | 'external' | 'nothing' | 'tongue'>;
type T = Pick<PageText, 'any' | 'clear' | 'showMore' | 'subject' | 'finder'>;
const SIZE = 12;
const sum = (s?: Seats) => (s ? s[0] + s[1] : 0);

/** O'rinlar o'zbek va rus guruhlariga bo'lingan: chiziq ulushini, ostidagi yozuv sonini ko'rsatadi */
function Bar({ s, t, l }: { s: Seats; t: T['finder']; l: Locale }) {
  const parts = ([[t.uzbek, s[0], 'bg-link'], [t.russian, s[1], 'bg-mint']] as const).filter(([, n]) => n);
  return (
    <>
      <span aria-hidden className="mt-1.5 flex h-1.5 gap-0.5 overflow-hidden r-mark">{parts.map(([name, n, c]) => <span key={name} className={c} style={{ width: `${(n / sum(s)) * 100}%` }} />)}</span>
      <span className="mt-1.5 flex flex-wrap gap-x-4 text-sm text-muted">{parts.map(([name, n, c]) => <span key={name} className="inline-flex items-center gap-1.5"><span aria-hidden className={`size-2.5 r-mark ${c}`} />{name}{parts.length > 1 && <span className="tabular-nums">{money(n, l)}</span>}</span>)}</span>
    </>
  );
}

type Years = { quota: string; fee: string };
function Card({ x, t, d, l, years }: { x: Track; t: T; d: D; l: Locale; years: Years }) {
  const saroy = useLook() === 'saroy', f = t.finder, i = x.intake, rows = i ? ([[d.day, i.day], [d.evening, i.evening], [f.angren, i.angren]] as const).filter((r): r is [string, Seats] => !!r[1]) : [];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <li className="flex flex-col bg-mist saroy:border saroy:border-pine/18 saroy:bg-paper">
      <div className={`flex min-h-44 items-stretch justify-between gap-3 ${saroy ? 'border-b border-pine/18' : TONE[(x.lang && HUE[x.lang]) || 'pine']}`}>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-6 p-5 sm:p-6">
          <p className="text-[0.9375rem] leading-snug font-semibold">{d[x.level]}<span className="block font-normal tabular-nums">{x.code}</span></p>
          <div><h3 className="text-[1.75rem] leading-[1.04] disp text-pretty">{x.part || x.field}</h3>{x.part && <p className="mt-1.5 leading-snug">{x.field}</p>}</div>
        </div>
        {x.lang && <span className="tile w-22 shrink-0 saroy:arch saroy:mr-5 saroy:h-26 saroy:self-end saroy:bg-leaf saroy:text-link ovoz:mt-5 ovoz:mr-5 ovoz:size-22 ovoz:rounded-full ovoz:bg-paper ovoz:text-ink"><Letter c={letterOf(x.lang as Tongue)} /></span>}
      </div>
      <div className="flex-1 p-5 sm:p-6">
        {!i && <p className="flex flex-wrap gap-1 ovoz:gap-1.5">{x.forms.map((k) => <span key={k} className="r-mark bg-paper px-3 saroy:bg-mist py-1.5 text-[0.9375rem] font-medium">{cap(d[k])}</span>)}</p>}
        {i && (
          <dl className="space-y-5 text-[0.9375rem]">
            <div><dt className="text-sm text-muted">{f.exam}</dt><dd className="mt-1.5 space-y-1">{i.exam.map((s, n) => <span key={n} className="flex items-center gap-2.5"><span aria-hidden className="grid size-6 shrink-0 place-items-center r-mark bg-pine text-xs font-bold text-white">{n + 1}</span>{t.subject[s]}</span>)}</dd></div>
            <div><dt className="text-sm text-muted">{f.quota}, {years.quota}</dt><dd className="mt-1.5 space-y-2.5">{rows.map(([name, s]) => <span key={name} className="block"><span className="flex justify-between gap-3"><span>{cap(name)}</span><span className="font-semibold tabular-nums">{money(sum(s), l)}</span></span><Bar s={s} t={f} l={l} /></span>)}</dd></div>
            {i.fee && <div className="flex flex-wrap items-baseline justify-between gap-x-3"><dt className="text-sm text-muted">{f.fee}, {years.fee}</dt><dd className="font-semibold tabular-nums">{fill(f.from, { sum: money(i.fee.without, l) })}</dd></div>}
          </dl>
        )}
      </div>
      {x.files.length > 0 && <p className="flex flex-wrap gap-x-5 border-t-2 border-paper px-5 py-2 saroy:border-t saroy:border-line sm:px-6">{x.files.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={`${n}: ${x.field} ${x.part}`} className="tlink inline-flex min-h-11 items-center gap-1 text-[0.9375rem]">{n}<ArrowUpRight size={16} aria-hidden /></a>)}</p>}
    </li>
  );
}

/** Dastur tanlash: til, bosqich, shakl va fan bo'yicha saralanadigan kartalar. `admission`: faqat shu yilgi qabul, fan bo'yicha ham saralanadi */
export function Finder({ tracks, t, d, l, years, lang = '', admission }: { tracks: Track[]; t: T; d: D; l: Locale; years: Years; lang?: string; admission?: boolean }) {
  const start = { q: '', lang, form: '', level: '', subject: '' }, [on, setOn] = useState(start), [shown, setShown] = useState(SIZE);
  const set = (x: Partial<typeof start>) => { setOn({ ...on, ...x }); setShown(SIZE); };
  const langs = [...new Set(tracks.map((x) => x.lang).filter(Boolean))], other = tracks.some((x) => !x.lang);
  const forms = (['day', 'evening', 'external'] as Form[]).filter((f) => tracks.some((x) => x.forms.includes(f))), subjects = [...new Set(tracks.flatMap((x) => x.intake?.exam ?? []))] as Subject[];
  const list = useMemo(() => {
    const words = simple(on.q).split(' ').filter(Boolean);
    const has = (x: Track) => (admission && x.intake ? (on.form === 'evening' ? !!x.intake.evening : on.form !== 'external') : !on.form || x.forms.includes(on.form as Form));
    return tracks.filter((x) => (!on.lang || x.lang === (on.lang === 'x' ? '' : on.lang)) && (!on.level || x.level === on.level) && has(x) && (!on.subject || x.intake?.exam.includes(on.subject as Subject)) && words.every((w) => simple(`${x.field} ${x.part} ${x.code}`).includes(w)));
  }, [on, tracks, admission]);
  const pick = (name: string, key: keyof typeof start, items: [string, string][]) => (
    <label key={key} className="min-w-0 flex-1 basis-33"><span className="label">{name}</span><select value={on[key]} onChange={(e) => set({ [key]: e.target.value })} className="field border-paper!"><option value="">{t.any}</option>{items.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
  );
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), n = list.length;
  return (
    <div>
      <div className="on-dark flex flex-wrap items-end gap-4 r-panel bg-pine p-5 text-white sm:p-7">
        <label className="min-w-0 flex-1 basis-33 max-lg:basis-full"><span className="label">{t.finder.name}</span><span className="relative block"><input type="search" value={on.q} onChange={(e) => set({ q: e.target.value })} maxLength={80} className="field border-paper! pr-11" /><Search size={19} aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-link" /></span></label>
        {pick(t.finder.lang, 'lang', [...langs.map((x): [string, string] => [x, cap(d.tongue[x as keyof typeof d.tongue])]), ...(other ? [['x', t.finder.noLang] as [string, string]] : [])])}
        {!admission && new Set(tracks.map((x) => x.level)).size > 1 && pick(t.finder.level, 'level', [['bachelor', d.bachelor], ['master', d.master]])}
        {pick(t.finder.form, 'form', forms.filter((f) => !admission || f !== 'external').map((f) => [f, cap(d[f])]))}
        {admission && pick(t.finder.subject, 'subject', subjects.map((s) => [s, t.subject[s]]))}
      </div>
      <div className="mt-6 flex min-h-11 flex-wrap items-center justify-between gap-x-6">
        <h2 className="text-xl title"><span role="status">{n ? `${n}${l === 'cn' ? '' : ' '}${plural(l, n, t.finder.found)}` : d.nothing}</span></h2>
        {Object.values(on).some(Boolean) && <button type="button" onClick={() => set({ q: '', lang: '', form: '', level: '', subject: '' })} className="tlink inline-flex min-h-11 items-center gap-2"><RotateCcw size={16} aria-hidden />{t.clear}</button>}
      </div>
      <ul className="wall mt-4 grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))]">{list.slice(0, shown).map((x) => <Card key={x.id} x={x} t={t} d={d} l={l} years={years} />)}</ul>
      {n > shown && <p className="mt-7 text-center"><button type="button" onClick={() => setShown(n)} className="btn-main">{t.showMore}: {n - shown}</button></p>}
    </div>
  );
}
