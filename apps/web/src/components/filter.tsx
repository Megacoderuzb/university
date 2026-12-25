'use client';
import { useRef, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { simple } from '@/lib/find';

/** Uzun ro'yxat ustidagi qidiruv: yozilgan so'zlar uchramagan qatorlarni yashiradi. Ro'yxatning o'zi serverda chiziladi. */
export function Filter({ label, none, children }: { label: string; none: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [left, setLeft] = useState(-1);
  const run = (value: string) => {
    const words = simple(value).split(' ').filter(Boolean);
    let n = 0;
    for (const li of box.current!.querySelectorAll('li')) {
      const text = words.length ? simple(li.textContent ?? '') : '';
      li.hidden = !words.every((w) => text.includes(w));
      if (!li.hidden) n++;
    }
    setLeft(words.length ? n : -1);
  };
  return (
    <div ref={box}>
      <div className="no-print relative mb-5 max-w-md">
        <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
        <input type="search" aria-label={label} placeholder={label} className="field pl-11" onChange={(e) => run(e.target.value)} />
      </div>
      {children}
      <p role="status" className="text-muted">{left === 0 ? none : <span className="sr-only">{left > 0 ? left : ''}</span>}</p>
    </div>
  );
}
