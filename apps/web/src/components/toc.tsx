'use client';
import { useEffect, useState } from 'react';
import type { Heading } from '@/lib/prose';

/** Sahifa mundarijasi: o'qilayotgan bo'lim belgilanadi */
export function Toc({ items }: { items: Heading[] }) {
  const [on, setOn] = useState('');
  useEffect(() => {
    const all = items.map((i) => document.getElementById(i.id)).filter((x) => x !== null);
    const mark = () => setOn(all.findLast((e) => e.checkVisibility() && e.getBoundingClientRect().top < innerHeight * 0.3)?.id ?? '');
    let wait = 0;
    const move = () => { wait ||= requestAnimationFrame(() => { wait = 0; mark(); }); };
    mark(); addEventListener('scroll', move, { passive: true });
    return () => { cancelAnimationFrame(wait); removeEventListener('scroll', move); };
  }, [items]);
  // Yopiq turgan davomidagi sarlavhaga o'tishdan oldin matn ochiladi
  const reveal = (id: string) => { const box = document.getElementById(id)?.closest('details'); if (box) box.open = true; };
  return (
    <ul className="px-2 text-[0.9375rem] font-medium">
      {items.map((i) => <li key={i.id}><a href={`#${i.id}`} onClick={() => reveal(i.id)} aria-current={on === i.id ? 'location' : undefined} className="side-link">{i.text}</a></li>)}
    </ul>
  );
}
