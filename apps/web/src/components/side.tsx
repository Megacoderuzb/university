import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const MANY = 12, SHOWN = 9;

/** Yon ustundagi qo'shni sahifalar kartasi: turgan sahifa belgilanadi. Ro'yxat uzun bo'lsa, unga yaqinlari chiqadi, qolgani bosh sahifasida (`to`) */
export function SideNav({ title, to, items: all, more }: { title: string; to?: string; items: { title: string; to: string; on: boolean }[]; more: string }) {
  const long = !!to && all.length > MANY, from = long ? Math.min(Math.max(0, all.findIndex((i) => i.on) - (SHOWN >> 1)), all.length - SHOWN) : 0, items = long ? all.slice(from, from + SHOWN) : all;
  return (
    <nav aria-label={title} className="no-print rounded-2xl bg-mist p-3 sm:p-4">
      <h2 className="px-3 pt-2 pb-2.5 font-sans leading-snug font-semibold">{to ? <Link href={to} className="qlink hover:text-link">{title}</Link> : title}</h2>
      <ul className="space-y-0.5 text-[0.9375rem]">{items.map((i) => <li key={i.to}><Link href={i.to} aria-current={i.on ? 'page' : undefined} className="near">{i.title}</Link></li>)}</ul>
      {long && <Link href={to} className="tlink group mx-3 mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold">{more} ({all.length})<ArrowRight size={16} aria-hidden className="go" /></Link>}
    </nav>
  );
}
