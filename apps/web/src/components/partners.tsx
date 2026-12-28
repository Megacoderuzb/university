'use client';
import { ArrowUpRight, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { simple } from '@/lib/find';
import type { PageText } from '@/lib/page-text';

/** Tugma bosilguncha ko'rinadigan davlatlar soni */
const FIRST = 4;
export type Land = { code: string; name: string; list: [name: string, site: string][] };
/** Hamkorlar: davlat tugmalari va qidiruv. Karta hamkorning o'z saytini ochadi */
export function Partners({ lands, t, none }: { lands: Land[]; t: Pick<PageText['partners'], 'find' | 'all'> & { more: string }; none: string }) {
  const [on, setOn] = useState(''), [q, setQ] = useState(''), [full, setFull] = useState(false), words = simple(q).split(' ').filter(Boolean);
  // Bosh sahifadagi davlat nomi shu davlatni tanlangan holda ochadi: #hamkorlar-KR
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const code = /^#hamkorlar-([A-Z]{2})$/.exec(location.hash)?.[1]; if (code && lands.some((x) => x.code === code)) { setOn(code); requestAnimationFrame(() => box.current?.closest('section')?.scrollIntoView()); } }, [lands]);
  const all = lands.filter((x) => !on || x.code === on).map((x) => ({ ...x, list: x.list.filter(([n]) => words.every((w) => simple(`${n} ${x.name}`).includes(w))) })).filter((x) => x.list.length);
  const part = !full && !on && !words.length, shown = part ? all.slice(0, FIRST) : all;
  return (
    <div ref={box}>
      <label className="relative block max-w-md"><span className="sr-only">{t.find}</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.find} maxLength={80} className="field pr-11" /><Search size={19} aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-link" /></label>
      <div className="mt-5 -mr-[var(--gut)] flex gap-1 saroy:gap-2 ovoz:gap-2 overflow-x-auto pb-2 [scrollbar-width:thin] sm:mr-0 sm:flex-wrap">
        <button type="button" aria-pressed={!on} onClick={() => setOn('')} className="pick shrink-0">{t.all}</button>
        {lands.map((x) => <button key={x.code} type="button" aria-pressed={on === x.code} onClick={() => setOn(on === x.code ? '' : x.code)} className="pick shrink-0 whitespace-nowrap">{x.name} <span className="opacity-70 tabular-nums">{x.list.length}</span></button>)}
      </div>
      {!all.length && <p role="status" className="mt-8 text-muted">{none}</p>}
      <div className="mt-9 space-y-10">
        {shown.map((x) => (
          <section key={x.code} aria-label={x.name}>
            <h3 className="mb-4 flex items-baseline justify-between gap-3 rule-t pt-3 text-[clamp(1.75rem,3vw,2.75rem)] leading-tight disp"><span className="min-w-0 wrap-anywhere">{x.name}</span><span className="tabular-nums">{x.list.length}</span></h3>
            <ul className="wall grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))]">
              {x.list.map(([n, site]) => <li key={n}><a href={`https://${site}`} target="_blank" rel="noopener noreferrer" className="card-link group flex h-full items-start min-h-20 sm:min-h-28 justify-between gap-3 p-5"><span className="min-w-0 leading-snug"><span className="block text-lg leading-[1.2] title text-pretty">{n}</span><span className="mt-1 block truncate text-sm text-muted">{site.replace(/^www\.|\/.*$/g, '')}</span></span><ArrowUpRight size={18} aria-hidden className="shrink-0 text-link" /></a></li>)}
            </ul>
          </section>
        ))}
      </div>
      {part && all.length > FIRST && <p className="mt-9 text-center"><button type="button" onClick={() => setFull(true)} className="btn-main">{t.more}</button></p>}
    </div>
  );
}
