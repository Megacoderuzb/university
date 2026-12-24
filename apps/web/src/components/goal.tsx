import type { Locale } from '@/lib/i18n';

// BMTning 17 maqsadi uchun rasmiy ranglar
const COLORS = ['#e5243b', '#dda63a', '#4c9f38', '#c5192d', '#ff3a21', '#26bde2', '#fcc30b', '#a21942', '#fd6925', '#dd1367', '#fd9d24', '#bf8b2e', '#3f7e44', '#0a97d9', '#56c02b', '#00689d', '#19486a'];
const DARK_TEXT = new Set([2, 5, 6, 7, 9, 11, 12, 14, 15]);
// Eski saytda 9-maqsadning nomi yozilmagan
const NINE: Record<Locale, string> = {
  uz: 'Sanoat, innovatsiyalar va infratuzilma', ru: 'Индустриализация, инновации и инфраструктура',
  en: 'Industry, innovation and infrastructure', cn: '产业、创新和基础设施',
};

/** "BRM 4: Sifatli ta'lim" → raqam va nom. Rasmiy ranglar faqat BRM sahifasining o'zida (color). Raqamsiz sarlavha o'zgarishsiz chiqadi. */
export function Goal({ title, l, color }: { title: string; l: Locale; color?: boolean }) {
  const m = title.match(/^\D*?(\d{1,2})\s*[:.：]\s*(.*)$/), n = Number(m?.[1]);
  if (!m || !COLORS[n - 1]) return <span className="min-w-0">{title}</span>;
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className={`grid size-7 shrink-0 place-items-center rounded-[5px] text-sm font-semibold tabular-nums ${!color ? 'border border-line text-link' : DARK_TEXT.has(n) ? 'text-black' : 'text-white'}`} style={color ? { background: COLORS[n - 1] } : undefined}>{n}</span>
      <span className="min-w-0">{m[2] || (n === 9 ? NINE[l] : title)}</span>
    </span>
  );
}
