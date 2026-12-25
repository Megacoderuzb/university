import { ArrowRight, BookOpenText, BriefcaseBusiness, ChartColumn, Globe, GraduationCap, LayoutDashboard, Mail, type LucideIcon } from 'lucide-react';
import type { Site } from '@/lib/api';
import type { Dict } from '@/lib/i18n';

type Service = Site['settings']['services'][number];
const ICONS: Record<string, LucideIcon> = { student: GraduationCap, career: BriefcaseBusiness, hemis: LayoutDashboard, kpi: ChartColumn, mail: Mail, journal: BookOpenText };
// Tizim shriftlari: bezak uchun og'ir shrift yuklanmaydi
const GLYPHS = [['Aa', 'en'], ['Яя', 'ru'], ['文', 'zh-CN'], ['あ', 'ja'], ['한', 'ko'], ['ض', 'ar']] as const;
const FONTS = "'Segoe UI Light', 'Microsoft YaHei Light', 'Yu Gothic Light', 'Malgun Gothic Semilight', 'Segoe UI', 'Noto Sans', 'PingFang SC', 'Hiragino Sans', 'Apple SD Gothic Neo', 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans Arabic', sans-serif";

/** Keng ekranda auditoriya bo'yicha ro'yxat, tor ekranda (yoki matn kattalashtirilganda) kartalar. Ikkinchisi display:none */
export function Services({ d, items }: { d: Dict; items: Service[] }) {
  const pick = (...keys: string[]) => keys.flatMap((k) => items.filter((x) => x.key === k));
  const other = items.filter((x) => !ICONS[x.key]);
  const view = (x: Service) => ({ Icon: ICONS[x.key] ?? Globe, name: d.svc[x.key] ?? x.name, hint: d.svcHint[x.key], host: new URL(x.url).host });
  const columns = [[{ title: d.forStudents, list: pick('student', 'career') }, { title: d.svcAll, list: [...pick('journal'), ...other] }], [{ title: d.svcStaff, list: pick('hemis', 'kpi', 'mail') }]];
  const middle = [...pick('hemis', 'mail', 'career', 'kpi'), ...other], journal = pick('journal');
  const box = 'grid size-11 shrink-0 place-items-center rounded-lg bg-mist text-link';

  return (
    <section className="@container pt-16 lg:pt-24">
      <div className="wrap hidden lg:@min-[63rem]:block">
        <div className="grid grid-cols-[1fr_1.9fr] overflow-hidden rounded-xl border border-line">
          <div className="flex flex-col justify-between gap-10 bg-pine p-9 text-white">
            <div><h2 className="h-sec">{d.services}</h2><p className="mt-3 text-[#c9dcd6]">{d.svcLead}</p></div>
            <div aria-hidden className="grid grid-cols-3 gap-y-3 text-[2.875rem] leading-tight font-light text-mint/60" style={{ fontFamily: FONTS }}>
              {GLYPHS.map(([g, lang]) => <span key={lang} lang={lang}>{g}</span>)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-8 p-8">
            {columns.map((groups, i) => (
              <div key={i} className="min-w-0 space-y-8">
                {groups.filter((g) => g.list.length).map((g) => (
                  <div key={g.title}>
                    <h3 className="border-b border-line pb-2.5 font-sans text-[0.9375rem] font-semibold text-link">{g.title}</h3>
                    <ul className="divide-y divide-line">
                      {g.list.map((x) => { const v = view(x); return (
                        <li key={x.key} className="py-1.5"><a href={x.url} className="row-link -mx-3 py-2.5">
                          <span className="flex min-w-0 items-center gap-3.5"><span className={box}><v.Icon size={22} aria-hidden /></span>
                            <span className="min-w-0"><span className="block text-[1.0625rem] leading-snug font-medium">{v.name}</span><span className="block text-sm break-words text-muted">{v.host}</span></span></span>
                          <ArrowRight size={18} aria-hidden className="go" /></a></li>
                      ); })}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap lg:@min-[63rem]:hidden">
        <h2 className="h-sec mb-6">{d.services}</h2>
        <ul className="grid grid-cols-1 gap-3.5 sm:@min-[38rem]:grid-cols-2">
          {pick('student').map((x) => { const v = view(x); return (
            <li key={x.key} className="sm:@min-[38rem]:col-span-2"><a href={x.url} className="on-dark flex h-full flex-col gap-5 rounded-xl bg-pine p-6 sm:p-8 text-white transition-colors duration-200 hover:bg-pine-deep active:bg-pine-deep">
              <span className="grid size-13 place-items-center rounded-lg bg-white/10 text-mint"><v.Icon size={26} aria-hidden /></span>
              <span><span className="block font-display text-2xl leading-tight font-semibold">{v.name}</span><span className="mt-2 block text-[1.0625rem] text-[#c9dcd6]">{v.hint}</span><span className="mt-3 block text-sm break-words text-mint">{v.host}</span></span></a></li>
          ); })}
          {[...middle, ...journal].map((x, i) => { const v = view(x), wide = i >= middle.length || (i === middle.length - 1 && middle.length % 2 === 1); return (
            <li key={x.key} className={wide ? 'sm:@min-[38rem]:col-span-2' : ''}><a href={x.url} className={`card-link flex h-full flex-col items-start gap-4 rounded-xl @min-[19rem]:flex-row p-5 ${x.key === 'journal' ? 'bg-mist' : ''}`}>
              <span className={`${box} ${x.key === 'journal' ? 'bg-paper' : ''}`}><v.Icon size={22} aria-hidden /></span>
              <span className="min-w-0"><span className="block text-[1.0625rem] leading-snug font-medium">{v.name}</span>{v.hint && <span className="mt-1 block text-sm text-muted">{v.hint}</span>}<span className="mt-2 block text-sm break-words text-link">{v.host}</span></span></a></li>
          ); })}
        </ul>
      </div>
    </section>
  );
}
