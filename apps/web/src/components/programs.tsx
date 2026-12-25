import { ChevronDown, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Faculty, Program } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { courses, TONGUES, units, type Course } from '@/lib/tongues';

const LEVELS = ['bachelor', 'master'] as const, FORMS = ['day', 'evening', 'external'] as const;

/** Malaka talabi va o'quv reja havolalari */
function Files({ c, d }: { c: Course; d: Dict }) {
  const list = ([[d.standardDoc, c.standard], [d.planDoc, c.plan]] as const).filter(([, url]) => url);
  return list.length > 0 && <p className="flex flex-wrap gap-x-6">{list.map(([name, url]) => <a key={name} href={url!} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${c.name}`} className="tlink inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem]">{name}<ExternalLink size={15} aria-hidden className="shrink-0" /></a>)}</p>;
}

/** Ta'lim dasturlari: nomi, shakllari, kodi va hujjatlari */
export function Courses({ list, d }: { list: Course[]; d: Dict }) {
  return (
    <ul className="divide-y divide-line">
      {list.map((c) => (
        <li key={c.code + c.name} className="@container py-3.5">
          <div className="grid gap-x-8 gap-y-1 @min-[40rem]:grid-cols-[minmax(0,1fr)_auto] @min-[40rem]:items-center">
            <div>
              <p className="text-lg leading-snug font-medium text-pretty">{c.name}</p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-[0.9375rem] text-muted"><span>{c.forms.map((f) => d[f]).join(', ')}</span><span className="tabular-nums">{c.code}</span></p>
            </div>
            <Files c={c} d={d} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Bitta bosqichdagi yo'nalishlar: kodi bir xil dasturlar bitta nom ostida, ichida tillari. Shakl va hujjatlar hamma qatorda bitta ustunda turadi */
export function Fields({ programs, l, d }: { programs: Program[]; l: Locale; d: Dict }) {
  const list = courses(programs), codes = [...new Set(list.map((c) => c.code))];
  if (!list.length) return null;
  // "Lingvistika (nemis tili)", "Adabiyotşunoslik: rus adabiyoti": yo'nalish nomi va tili
  const cut = (name: string) => { const [, field = name, a, b] = /^(.+?)\s*(?:[（(]([^()（）]*)[)）]|[:：]\s*(.+))$/.exec(name) ?? []; return { field, part: a ?? b ?? '' }; };
  const row = '@min-[44rem]:col-span-3 @min-[44rem]:grid @min-[44rem]:grid-cols-subgrid';
  return (
    <section className="@container">
      <p className="mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3"><span className="text-lg text-muted">{list.length}{l === 'cn' ? '' : ' '}{plural(l, list.length, d.count.programs)}</span><Link href={href(l, '/dasturlar')} className="btn-line">{d.byTongueLink}</Link></p>
      <ul className="border-t border-line @min-[44rem]:grid @min-[44rem]:grid-cols-[minmax(0,1fr)_auto_auto] @min-[44rem]:gap-x-10">
        {codes.map((code) => {
          const own = list.filter((c) => c.code === code), many = own.length > 1;
          const name = <div><h2 className="font-sans text-lg leading-snug font-semibold text-pretty">{many ? cut(own[0]!.name).field : own[0]!.name}</h2><p className="mt-0.5 text-[0.9375rem] text-muted tabular-nums">{code}</p></div>;
          const line = (c: Course, first: ReactNode) => <>{first}<p className="text-[0.9375rem] text-muted @max-[44rem]:mt-1">{c.forms.map((f) => d[f]).join(', ')}</p><Files c={c} d={d} /></>;
          return (
            <li key={code} className={`border-b border-line py-4 ${row} ${many ? '' : 'items-center'}`}>
              {many ? (
                <>
                  <div className="@min-[44rem]:col-span-3">{name}</div>
                  <ul className={`mt-3 @min-[44rem]:mt-2 ${row}`}>
                    {own.map((c) => {
                      const tongue = TONGUES.find((t) => t.code === c.language), { part } = cut(c.name);
                      return (
                        <li key={c.name} className={`items-center @max-[44rem]:py-2.5 ${row}`}>
                          {line(c, <p className="flex flex-wrap items-baseline gap-x-3 leading-snug">{tongue && <bdi lang={tongue.lang} className="font-tongue text-xl leading-[1.3]">{tongue.name}</bdi>}{part.toLowerCase() !== tongue?.name.toLowerCase() && <span className={tongue ? 'text-[0.9375rem] text-muted' : ''}>{part}</span>}</p>)}
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : line(own[0]!, name)}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Tillar jadvali: qatorda til, ustunda bosqich va shakl. Qator ochilsa, dasturlari va kafedralari chiqadi */
export function TongueTable({ id, l, d, programs, faculties, open }: { id: string; l: Locale; d: Dict; programs: Program[]; faculties: Faculty[]; open: string }) {
  const rows = TONGUES.map((t) => ({ ...t, list: courses(programs.filter((p) => p.language === t.code)) })).filter((t) => t.list.length);
  const used = rows.flatMap((r) => r.list);
  const cols = LEVELS.flatMap((level) => {
    const forms = FORMS.filter((f) => used.some((c) => c.level === level && c.forms.includes(f)));
    return forms.map((form) => ({ level, form, name: forms.length > 1 ? `${d[level]}, ${d[form]}` : d[level], short: forms.length > 1 ? d[form] : d[level].toLowerCase() }));
  });
  const grid = 'grid-cols-[minmax(0,1fr)_auto_1.5rem] @min-[60rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_repeat(var(--cols),minmax(0,1fr))_1.5rem]';
  return (
    <div id={id} className="@container -mx-4" style={{ '--cols': cols.length } as React.CSSProperties}>
      <div aria-hidden className={`hidden gap-x-4 px-4 pb-3 text-[0.9375rem] text-muted @min-[60rem]:grid ${grid}`}><span className="col-span-2" />{cols.map((c) => <span key={c.name}>{c.name}</span>)}</div>
      <div className="divide-y divide-line border-y border-line">
        {rows.map((t) => {
          const n = (c: (typeof cols)[number]) => t.list.filter((x) => x.level === c.level && x.forms.includes(c.form)).length, name = d.tongue[t.code as keyof typeof d.tongue];
          // Til nomi qatorning o'zida turibdi: "Lingvistika (nemis tili)" emas, "Lingvistika"
          const plain = t.list.map((c) => ({ ...c, name: c.name.replace(/\s*[（(]([^()（）]*)[)）]$/, (all, x: string) => (x.toLowerCase() === name.toLowerCase() ? '' : all)) }));
          const taught = units(t, faculties);
          return (
            <details key={t.code} id={t.code} open={open === t.code} className="unfold group scroll-mt-4 open:bg-mist">
              <summary className={`grid cursor-pointer list-none items-center gap-x-4 px-4 py-3 transition-colors duration-150 group-open:pt-5 hover:text-link active:bg-press [&::-webkit-details-marker]:hidden ${grid}`}>
                <bdi lang={t.lang} className="w-fit font-tongue text-[1.75rem] leading-[1.3] tracking-[-0.01em]">{t.name}</bdi>
                <span className="text-[0.9375rem] text-muted @min-[60rem]:text-base">{name !== t.name && name}</span>
                {cols.map((c) => <span key={c.name} className="hidden @min-[60rem]:block"><span className="sr-only">{c.name}: </span>{n(c) ? <span className="inline-block rounded-md bg-[#d8f3ea] px-2.5 py-1 text-[0.9375rem] text-pine">{n(c)} {plural(l, n(c), d.tracks)}</span> : <span className="px-2.5 text-muted">–</span>}</span>)}
                <ChevronDown size={20} aria-hidden className="text-link transition-transform duration-200 group-open:rotate-180" />
                <span className="col-span-2 text-sm text-muted @min-[60rem]:hidden">{cols.filter(n).map((c) => c.short).join(', ')}</span>
              </summary>
              <div className="grid gap-x-14 gap-y-8 px-4 pt-3 pb-9 @min-[60rem]:grid-cols-[minmax(0,1fr)_17rem]">
                <div className="space-y-6">
                  {LEVELS.filter((lv) => plain.some((c) => c.level === lv)).map((lv) => <div key={lv}><h3 className="border-b border-line pb-2 font-semibold text-link">{d[lv]}</h3><Courses d={d} list={plain.filter((c) => c.level === lv)} /></div>)}
                </div>
                {taught.length > 0 && <div><h3 className="border-b border-line pb-2 font-semibold text-link">{d.taughtBy}</h3><ul className="pt-2">{taught.map((u) => <li key={u.to}><Link href={href(l, u.to)} className="qlink block py-1.5 leading-snug hover:text-link">{u.name}</Link></li>)}</ul></div>}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
