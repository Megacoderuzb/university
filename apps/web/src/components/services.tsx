import { ArrowUpRight, BookOpenText, BriefcaseBusiness, ChartColumn, Globe, GraduationCap, LayoutDashboard, Mail, type LucideIcon } from 'lucide-react';
import type { Site } from '@/lib/api';
import type { Dict } from '@/lib/i18n';

const ICONS: Record<string, LucideIcon> = { student: GraduationCap, career: BriefcaseBusiness, hemis: LayoutDashboard, kpi: ChartColumn, mail: Mail, journal: BookOpenText };
const ORDER = Object.keys(ICONS);
const rank = (key: string) => (ORDER.indexOf(key) + 1) || ORDER.length + 1;

/** Tashqi tizimlar. Admin panelda qo'shilgan yangi xizmat ro'yxat oxirida globus belgisi bilan chiqadi */
export function Services({ d, items }: { d: Dict; items: Site['settings']['services'] }) {
  if (!items.length) return null;
  return (
    <section className="wrap @container py-16 lg:py-24"><div className="split">
      <div>
        <h2 className="h-sec">{d.services}</h2>
        <p className="mt-4 max-w-[34ch] text-lg text-muted">{d.svcLead}</p>
      </div>
      <ul className="grid gap-2.5 @min-[36rem]:grid-cols-2 @min-[36rem]:gap-4">
        {[...items].sort((a, b) => rank(a.key) - rank(b.key)).map((x) => { const Icon = ICONS[x.key] ?? Globe, hint = d.svcHint[x.key]; return (
          <li key={x.key}><a href={x.url} className="card-link group flex h-full items-start gap-4 rounded-xl px-5 py-4 @min-[36rem]:p-6">
            <Icon size={26} strokeWidth={1.6} aria-hidden className="mt-0.5 shrink-0 text-link" />
            <span className="min-w-0 flex-1"><span className="block text-lg leading-snug font-semibold">{d.svc[x.key] ?? x.name}</span>{hint && <span className="mt-1 block text-[0.9375rem] text-muted">{hint}</span>}<span className="mt-3 hidden text-sm break-words text-link @min-[36rem]:block">{new URL(x.url).host}</span></span>
            <ArrowUpRight size={20} aria-hidden className="shrink-0 text-muted transition-colors group-hover:text-link" />
          </a></li>
        ); })}
      </ul>
    </div></section>
  );
}
