import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const MANY = 12, SHOWN = 9;

/** Yon ustundagi qo'shni sahifalar kartasi: turgan sahifa belgilanadi. Ro'yxat uzun bo'lsa, unga yaqinlari chiqadi, qolgani bosh sahifasida (`to`) */
export function SideNav({ title, to, items: all, more }: { title: string; to?: string; items: { title: string; to: string; on: boolean }[]; more: string }) {
  const long = !!to && all.length > MANY, from = long ? Math.min(Math.max(0, all.findIndex((i) => i.on) - (SHOWN >> 1)), all.length - SHOWN) : 0, items = long ? all.slice(from, from + SHOWN) : all;
  return (
    <nav aria-label={title} className="r-card no-print bg-mist pb-2 koshin:border-t-[5px] koshin:border-mint saroy:border saroy:border-line saroy:bg-paper saroy:pt-1 saroy:pb-3 ovoz:pt-2 ovoz:pb-4">
      <h2 className="px-4 pt-4 pb-3 text-xl leading-tight title">{to ? <Link href={to} className="qlink hover:text-link">{title}</Link> : title}</h2>
      <ul className="text-[0.9375rem] font-medium">{items.map((i) => <li key={i.to}><Link href={i.to} aria-current={i.on ? 'page' : undefined} className="near">{i.title}</Link></li>)}</ul>
      {long && <Link href={to} className="tlink group mx-4 mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold">{more} ({all.length})<ArrowRight size={16} aria-hidden className="go" /></Link>}
    </nav>
  );
}
