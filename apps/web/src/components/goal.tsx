import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { href, type Dict, type Locale } from '@/lib/i18n';
import type { MenuItem } from '@/lib/api';

// BMTning 17 maqsadi uchun rasmiy ranglar
const COLORS = ['#e5243b', '#dda63a', '#4c9f38', '#c5192d', '#ff3a21', '#26bde2', '#fcc30b', '#a21942', '#fd6925', '#dd1367', '#fd9d24', '#bf8b2e', '#3f7e44', '#0a97d9', '#56c02b', '#00689d', '#19486a'];
/** Oq yozuv yetarlicha ajralmaydigan ranglarda yozuv qora */
const WHITE = new Set([1, 4, 8, 10, 13, 16, 17]);

/** "BRM 4: Sifatli ta'lim" → raqam, nom va rang */
export function goalOf(title: string) {
  const m = /^\D*?(\d{1,2})\s*[:.：]\s*(.+)$/.exec(title), n = Number(m?.[1]), color = COLORS[n - 1];
  return m && color ? { n, name: m[2]!, style: { background: color, color: WHITE.has(n) ? '#fff' : '#000' } } : null;
}

/** Menyuda: raqami va nomi. Rasmiy ranglar faqat BRM sahifalarining o'zida */
export function Goal({ title }: { title: string }) {
  const g = goalOf(title);
  return g ? <span className="flex min-w-0 items-center gap-3"><span className="grid size-7 shrink-0 place-items-center r-mark bg-mist text-sm font-bold tabular-nums">{g.n}</span><span className="min-w-0">{g.name}</span></span> : <span className="min-w-0">{title}</span>;
}

/** 17 maqsad: rasmiy rangdagi kataklar. Maqsad bo'lmagan sahifalar (hisobot) oxirgi katakda */
export function GoalTiles({ items, l }: { items: MenuItem[]; l: Locale }) {
  const rest = items.filter((i) => !goalOf(i.title));
  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 saroy:gap-3 ovoz:gap-3">
      {items.map((i) => {
        const g = goalOf(i.title);
        return g && (
          <li key={i.slug} className="min-w-0">
            <Link href={href(l, i.url ?? `/${i.slug}`)} style={g.style} className="group r-card flex h-full min-h-44 min-w-0 flex-col justify-between gap-5 p-4 transition-[box-shadow] duration-150 hover:shadow-[inset_0_0_0_6px_currentColor] sm:p-6 lg:min-h-[var(--tile)]">
              <span className="font-display text-[clamp(3rem,5.4vw,5.5rem)] leading-[0.85]">{g.n}</span>
              <span className="text-lg leading-[1.15] font-bold hyphens-auto wrap-anywhere [hyphenate-limit-chars:13_5_5] underline decoration-transparent underline-offset-4 transition-colors duration-150 group-hover:decoration-current">{g.name}</span>
            </Link>
          </li>
        );
      })}
      {rest.length > 0 && <li className="on-dark r-card flex min-w-0 flex-col justify-end gap-1 bg-pine p-3 text-white">{rest.map((i) => <Link key={i.slug} href={href(l, i.url ?? `/${i.slug}`)} className="flex min-h-11 items-center justify-between gap-2 r-field px-3 py-2 text-lg leading-snug font-bold wrap-anywhere hyphens-auto transition-colors duration-150 hover:bg-hover hover:text-onhover">{i.title}<ChevronRight size={18} aria-hidden className="shrink-0" /></Link>)}</li>}
    </ul>
  );
}

/** Maqsad raqami o'z rasmiy rangidagi koshinda */
export const GoalArch = ({ g }: { g: NonNullable<ReturnType<typeof goalOf>> }) => <div aria-hidden style={g.style} className="absolute inset-0 grid place-items-center"><span className="letter tabular-nums">{g.n}</span></div>;

/** Maqsad sahifasining tepasida: qo'shni maqsadlarga o'tish */
export function GoalStrip({ items, now, here, l, d }: { items: MenuItem[]; now: number; here: string; l: Locale; d: Dict }) {
  return (
    <nav aria-label={d.sdg} className="no-print">
      <ul className="grid grid-cols-9 saroy:px-[var(--gut)] saroy:grid-cols-6 saroy:gap-1.5 saroy:pt-5 ovoz:px-[var(--gut)] ovoz:grid-cols-6 ovoz:gap-1.5 ovoz:pt-5 sm:grid-cols-[repeat(17,minmax(0,1fr))]! lg:saroy:gap-2.5 lg:ovoz:gap-2.5">
        {items.map((i) => {
          const g = goalOf(i.title), on = g?.n === now;
          return g && <li key={i.slug}><Link href={href(l, i.url ?? `/${i.slug}`)} title={g.name} aria-label={`${g.n}. ${g.name}`} aria-current={on ? (i.slug === here ? 'page' : 'true') : undefined} style={g.style} className={`grid h-13 place-items-center saroy:arch saroy:pt-1 ovoz:aspect-square ovoz:h-auto ovoz:w-full ovoz:mx-auto ovoz:max-w-16 ovoz:rounded-full font-bold tabular-nums transition-shadow duration-150 lg:h-16 lg:text-lg ${on ? 'koshin:shadow-[inset_0_-8px_currentColor] saroy:outline-3 saroy:outline-offset-3 saroy:outline-pine ovoz:outline-3 ovoz:outline-offset-3 ovoz:outline-pine' : 'hover:shadow-[inset_0_0_0_4px_currentColor]'}`}>{g.n}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
