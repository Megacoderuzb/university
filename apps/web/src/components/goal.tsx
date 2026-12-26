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
  return g ? <span className="flex min-w-0 items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-[5px] border border-line text-sm font-semibold text-link tabular-nums">{g.n}</span><span className="min-w-0">{g.name}</span></span> : <span className="min-w-0">{title}</span>;
}

/** 17 maqsad: rasmiy rangdagi kataklar. Maqsad bo'lmagan sahifalar (hisobot) oxirgi katakda */
export function GoalTiles({ items, l }: { items: MenuItem[]; l: Locale }) {
  const rest = items.filter((i) => !goalOf(i.title));
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
      {items.map((i) => {
        const g = goalOf(i.title);
        return g && (
          <li key={i.slug}>
            <Link href={href(l, i.url ?? `/${i.slug}`)} style={g.style} className="group flex h-full min-h-44 flex-col justify-between gap-5 rounded-lg p-4 transition-[box-shadow] duration-200 hover:shadow-[0_0_0_3px_var(--color-paper),0_0_0_6px_currentColor] sm:min-h-52">
              <span className="font-display text-5xl leading-none">{g.n}</span>
              <span className="leading-snug font-semibold hyphens-auto wrap-break-word [hyphenate-limit-chars:13_5_5] underline decoration-transparent underline-offset-4 transition-colors duration-150 group-hover:decoration-current">{g.name}</span>
            </Link>
          </li>
        );
      })}
      {rest.length > 0 && <li className="on-dark flex flex-col justify-end gap-1 rounded-lg bg-pine p-2 text-white">{rest.map((i) => <Link key={i.slug} href={href(l, i.url ?? `/${i.slug}`)} className="flex min-h-11 items-center justify-between gap-2 rounded-md px-2 py-2 leading-snug font-semibold transition-colors duration-150 hover:bg-white/10 hover:text-mint">{i.title}<ChevronRight size={18} aria-hidden className="shrink-0" /></Link>)}</li>}
    </ul>
  );
}

/** Maqsad raqami o'z rasmiy rangidagi ravoqda */
export const GoalArch = ({ g }: { g: NonNullable<ReturnType<typeof goalOf>> }) => <div aria-hidden style={g.style} className="arch mx-auto grid aspect-[380/300] w-80 place-items-center pt-10 font-display text-[9.5rem] leading-none tabular-nums">{g.n}</div>;

/** Maqsad sahifasining tepasida: qo'shni maqsadlarga o'tish */
export function GoalStrip({ items, now, here, l, d }: { items: MenuItem[]; now: number; here: string; l: Locale; d: Dict }) {
  return (
    <nav aria-label={d.sdg} className="no-print mt-8">
      <ul className="grid grid-cols-9 items-end gap-1 sm:grid-cols-[repeat(17,minmax(0,1fr))]">
        {items.map((i) => {
          const g = goalOf(i.title), on = g?.n === now;
          return g && <li key={i.slug}><Link href={href(l, i.url ?? `/${i.slug}`)} title={g.name} aria-label={`${g.n}. ${g.name}`} aria-current={on ? (i.slug === here ? 'page' : 'true') : undefined} style={g.style} className={`grid place-items-center rounded-[5px] tabular-nums transition-[height] duration-200 ${on ? 'h-14 font-display text-2xl' : 'h-10 text-sm font-semibold hover:h-12'}`}>{g.n}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
