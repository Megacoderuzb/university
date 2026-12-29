import { CalendarClock, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { date, href, type Dict, type Locale } from '@/lib/i18n';
import { fill, live, season } from '@/lib/live';

/** Qabul hozir oçiqmi, sanalari qaysi. Sanalar admin paneldagi «Qabul» sahifasida */
export function seasonLine(l: Locale, d: Dict): string {
  const { from, to } = live().intake;
  return fill(d.season[season()], { from: from ? date(l, from) : '', to: to ? date(l, to) : '' });
}
/** `data`: pastda qabul raqamlari bor sahifada ular qaysi yilniki ekani ham yoziladi */
export function SeasonNote({ l, d, data }: { l: Locale; d: Dict; data?: boolean }) {
  const now = season(), { links, intake } = live();
  return (
    <aside aria-label={d.onAdmission} className="flex gap-4 r-panel bg-sand p-5 text-ink sm:gap-5 sm:p-7">
      <CalendarClock size={30} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="max-w-[60ch] text-lg leading-snug font-semibold text-pretty">{seasonLine(l, d)}</p>
        {data && <p className="mt-1.5">{fill(d.season.data, { year: intake.year })}</p>}
        <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          {now === 'open' && <a href={links.register} target="_blank" rel="noopener noreferrer" className="btn-main">{d.registerAt.replace('{site}', new URL(links.register).host)}<ExternalLink size={16} aria-hidden /></a>}
          <Link href={href(l, '/xorijiy-talabalar-uchun-qabul-shartlari')} className="tlink py-1.5">{d.season.foreign}</Link>
        </p>
      </div>
    </aside>
  );
}
