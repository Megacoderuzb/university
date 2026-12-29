import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const MANY = 12, SHOWN = 9;

/** Yon ustundagi qo'shni sahifalar kartasi: turgan sahifa belgilanadi. Ro'yxat uzun bo'lsa, unga yaqinlari chiqadi, qolgani bosh sahifasida (`to`) */
export function SideNav({ title, to, items: all, more }: { title: string; to?: string; items: { title: string; to: string; on: boolean }[]; more: string }) {
  const long = !!to && all.length > MANY, from = long ? Math.min(Math.max(0, all.findIndex((i) => i.on) - (SHOWN >> 1)), all.length - SHOWN) : 0, items = long ? all.slice(from, from + SHOWN) : all;
  return (
    <nav aria-label={title} className="r-card no-print bg-mist pt-2 pb-4">
      <h2 className="px-4 pt-4 pb-3 text-xl leading-tight title">{to ? <Link href={to} className="qlink hover:text-link">{title}</Link> : title}</h2>
      <ul className="text-[0.9375rem] font-medium">{items.map((i) => <li key={i.to}><Link href={i.to} aria-current={i.on ? 'page' : undefined} className="near">{i.title}</Link></li>)}</ul>
      {long && <Link href={to} className="tlink group mx-4 mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold">{more} ({all.length})<ArrowRight size={16} aria-hidden className="go" /></Link>}
    </nav>
  );
}

/** Keng sahifaning (tuzilma, binolar) oxirida qo'shni sahifalar: yon ustun o'rniga butun qatorda tugmalar */
export const NearRow = ({ title, items }: { title: string; items: { title: string; to: string; on: boolean }[] }) => (
  <nav aria-label={title} className="no-print r-panel bg-mist p-6 sm:p-9">
    <h2 className="h-sec">{title}</h2>
    <ul className="mt-6 flex flex-wrap gap-2">{items.map((i) => <li key={i.to} className="max-w-full"><Link href={i.to} aria-current={i.on ? 'page' : undefined} className="flex min-h-11 items-center rounded-3xl bg-paper px-5 py-2 leading-snug font-semibold transition-colors duration-150 hover:bg-hover hover:text-onhover active:bg-hover aria-[current]:bg-pine aria-[current]:text-white">{i.title}</Link></li>)}</ul>
  </nav>
);
