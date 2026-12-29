import { ArrowUpRight, BookOpenText, BriefcaseBusiness, ChartColumn, Globe, GraduationCap, LayoutDashboard, Mail, type LucideIcon } from 'lucide-react';
import type { Site } from '@/lib/api';
import type { Dict, Locale } from '@/lib/i18n';

type Item = Site['settings']['services'][number];
/** Xizmat nomi va izohi: admin yozgani, bo'lmasa lug'atdagisi */
export const serviceName = (x: Item, l: Locale, d: Dict) => x.title?.[l] || d.svc[x.key] || x.title?.uz || x.name;
const hintOf = (x: Item, l: Locale, d: Dict) => x.hint?.[l] || d.svcHint[x.key] || x.hint?.uz;

const ICONS: Record<string, LucideIcon> = { student: GraduationCap, career: BriefcaseBusiness, hemis: LayoutDashboard, kpi: ChartColumn, mail: Mail, journal: BookOpenText };
const ORDER = Object.keys(ICONS);
const rank = (key: string) => (ORDER.indexOf(key) + 1) || ORDER.length + 1;

/** Tashqi tizimlar. Admin panelda qo'shilgan yangi xizmat ro'yxat oxirida globus belgisi bilan chiqadi */
export function Services({ l, d, items }: { l: Locale; d: Dict; items: Item[] }) {
  if (!items.length) return null;
  return (
    <section className="wrap @container sec">
      <h2 className="h-big">{d.services}</h2>
      <p className="mt-5 max-w-[46ch] text-lg text-muted lg:text-xl">{d.svcLead}</p>
      <ul className="wall hues mt-10 @min-[36rem]:grid-cols-2 @min-[64rem]:grid-cols-3 lg:mt-14">
        {[...items].sort((a, b) => rank(a.key) - rank(b.key)).map((x) => { const Icon = ICONS[x.key] ?? Globe, hint = hintOf(x, l, d); return (
          <li key={x.key}><a href={x.url} className="card-link group flex h-full flex-col justify-between gap-8 p-6 @max-[36rem]:flex-row @max-[36rem]:items-center @max-[36rem]:justify-start @max-[36rem]:gap-4 @max-[36rem]:p-4.5 @min-[36rem]:min-h-44 @min-[64rem]:min-h-60 @min-[64rem]:p-8">
            <span className="flex items-start justify-between gap-4 @max-[36rem]:contents"><Icon size={34} strokeWidth={1.8} aria-hidden className="shrink-0" /><ArrowUpRight size={26} aria-hidden className="shrink-0 @max-[36rem]:order-last @max-[36rem]:ml-auto transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            <span className="min-w-0"><span className="block text-xl leading-[1.1] title @min-[36rem]:text-2xl">{serviceName(x, l, d)}</span>{hint && <span className="mt-1 block text-[0.9375rem] leading-snug text-muted @min-[36rem]:mt-2 @min-[36rem]:text-base">{hint}</span>}<span className="mt-1 block text-sm font-medium break-words text-muted">{new URL(x.url).host}</span></span>
          </a></li>
        ); })}
      </ul>
    </section>
  );
}
