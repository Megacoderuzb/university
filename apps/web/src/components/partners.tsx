'use client';
import { ArrowUpRight, Search } from 'lucide-react';
import { useState } from 'react';
import { simple } from '@/lib/find';
import type { PageText } from '@/lib/page-text';

/** Tugma bosilguncha ko'rinadigan davlatlar soni */
const FIRST = 4;
export type Land = { code: string; name: string; list: [name: string, site: string][] };
/** Hamkorlar: davlat tugmalari va qidiruv. Karta hamkorning o'z saytini ochadi */
export function Partners({ lands, t, none }: { lands: Land[]; t: Pick<PageText['partners'], 'find' | 'all'> & { more: string }; none: string }) {
  const [on, setOn] = useState(''), [q, setQ] = useState(''), [full, setFull] = useState(false), words = simple(q).split(' ').filter(Boolean);
  const all = lands.filter((x) => !on || x.code === on).map((x) => ({ ...x, list: x.list.filter(([n]) => words.every((w) => simple(`${n} ${x.name}`).includes(w))) })).filter((x) => x.list.length);
  const part = !full && !on && !words.length, shown = part ? all.slice(0, FIRST) : all;
  return (
    <div>
      <label className="relative block max-w-md"><span className="sr-only">{t.find}</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.find} maxLength={80} className="field pr-11" /><Search size={19} aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-link" /></label>
      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={!on} onClick={() => setOn('')} className="pick shrink-0 rounded-full px-4">{t.all}</button>
        {lands.map((x) => <button key={x.code} type="button" aria-pressed={on === x.code} onClick={() => setOn(on === x.code ? '' : x.code)} className="pick shrink-0 rounded-full px-4 whitespace-nowrap">{x.name} <span className="opacity-70 tabular-nums">{x.list.length}</span></button>)}
      </div>
      {!all.length && <p role="status" className="mt-8 text-muted">{none}</p>}
      <div className="mt-9 space-y-10">
        {shown.map((x) => (
          <section key={x.code} aria-label={x.name}>
            <h3 className="mb-4 flex items-baseline gap-3 font-display text-2xl font-normal">{x.name}<span className="font-sans text-base text-muted tabular-nums">{x.list.length}</span></h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
              {x.list.map(([n, site]) => <li key={n}><a href={`https://${site}`} target="_blank" rel="noopener noreferrer" className="card-link group flex h-full items-start justify-between gap-3 rounded-xl p-4"><span className="min-w-0 leading-snug"><span className="block font-medium text-pretty">{n}</span><span className="mt-1 block truncate text-sm text-muted">{site.replace(/^www\.|\/.*$/g, '')}</span></span><ArrowUpRight size={18} aria-hidden className="shrink-0 text-link" /></a></li>)}
            </ul>
          </section>
        ))}
      </div>
      {part && all.length > FIRST && <p className="mt-9 text-center"><button type="button" onClick={() => setFull(true)} className="btn-main">{t.more}</button></p>}
    </div>
  );
}
