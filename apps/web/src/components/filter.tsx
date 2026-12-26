'use client';
import { useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ChevronDown, Search } from 'lucide-react';
import { simple } from '@/lib/find';

/** Qatorning o'z matni, ichidagi ro'yxatsiz */
const own = (li: Element) => simple([...li.childNodes].filter((x) => !(x instanceof Element && x.querySelector('li'))).map((x) => x.textContent).join(' '));

/**
 * Uzun ro'yxat ustidagi qidiruv: yozilgan so'zlar uchramagan qatorlarni yashiradi. Ro'yxatning o'zi serverda chiziladi.
 * `more`: ro'yxatning boshidagi 12 tasi ko'rinadi, qolgani shu tugma bosilganda yoki qidirilganda ochiladi.
 * Guruhli ro'yxatda (fakultet va kafedralari, sayt xaritasi) guruh nomi ichidagi qatorlarga ham tegishli.
 */
export function Filter({ label, none, more, children }: { label: string; none: string; more?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [left, setLeft] = useState(-1), [open, setOpen] = useState(!more), fold = !open && left < 0;
  const run = (value: string) => {
    const words = simple(value).split(' ').filter(Boolean);
    const text = new Map<Element, string>();
    let n = 0;
    for (const li of box.current!.querySelectorAll('li')) {
      const group = li.parentElement!.closest('li');
      if (words.length) text.set(li, `${(group && text.get(group)) ?? ''} ${own(li)}`);
      li.hidden = !words.every((w) => text.get(li)!.includes(w));
      if (li.hidden) continue;
      n++;
      for (let up = group; up; up = up.parentElement!.closest('li')) up.hidden = false;
    }
    // Yopiq ro'yxat ichida topilgani ham ko'rinsin
    box.current!.querySelectorAll('details').forEach((x) => { x.open = words.length > 0; });
    setLeft(words.length ? n : -1);
  };
  // Tugma yo'qoladi, klaviatura bilan yurgan odam birinchi ochilgan qatorda qoladi
  const show = () => { flushSync(() => setOpen(true)); const li = box.current?.querySelector<HTMLElement>('ul > li:nth-child(13)'), to = li?.querySelector('a') ?? li; if (to === li && li) li.tabIndex = -1; to?.focus({ preventScroll: true }); };
  return (
    <div ref={box} className={fold ? '[&>ul>li:nth-child(n+13)]:not-print:hidden' : undefined}>
      <div className="no-print relative mb-5 max-w-md">
        <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
        <input type="search" aria-label={label} placeholder={label} className="field pl-11" onChange={(e) => run(e.target.value)} />
      </div>
      {children}
      {fold && <button type="button" onClick={show} className="btn-line no-print mt-6">{more}<ChevronDown size={18} aria-hidden /></button>}
      <p role="status" className="text-muted">{left === 0 ? none : <span className="sr-only">{left > 0 ? left : ''}</span>}</p>
    </div>
  );
}
