'use client';
import { useEffect, useState } from 'react';
import type { Heading } from '@/lib/prose';

/** Sahifa mundarijasi: o'qilayotgan bo'lim belgilanadi */
export function Toc({ items }: { items: Heading[] }) {
  const [on, setOn] = useState('');
  useEffect(() => {
    const all = items.map((i) => document.getElementById(i.id)).filter((x) => x !== null);
    const mark = () => setOn(all.findLast((e) => e.checkVisibility() && e.getBoundingClientRect().top < innerHeight * 0.3)?.id ?? '');
    const io = new IntersectionObserver(mark, { rootMargin: '0px 0px -70% 0px', threshold: [0, 1] });
    for (const e of all) io.observe(e);
    return () => io.disconnect();
  }, [items]);
  // Yopiq turgan davomidagi sarlavhaga o'tishdan oldin matn ochiladi
  const reveal = (id: string) => { const box = document.getElementById(id)?.closest('details'); if (box) box.open = true; };
  return (
    <ul className="border-l border-line text-[0.95rem]">
      {items.map((i) => <li key={i.id}><a href={`#${i.id}`} onClick={() => reveal(i.id)} aria-current={on === i.id ? 'location' : undefined} className="side-link">{i.text}</a></li>)}
    </ul>
  );
}
