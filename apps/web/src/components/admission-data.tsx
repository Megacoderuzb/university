import type { Program } from '@/lib/api';
import type { Dict, Locale } from '@/lib/i18n';
import { FEE_YEAR, INTAKE, seats, total, YEAR, type Seats } from '@/lib/intake';
import { fill, money, pageText } from '@/lib/page-text';
import { openTracks, tracks, type Track } from '@/lib/tracks';
import { Finder } from './finder';
import { Score } from './score';

type P = { l: Locale; d: Dict; programs: Program[] };
/** Brauzerga butun lug'at emas, kerakli so'zlar boradi */
export const finderWords = (l: Locale, d: Dict) => { const t = pageText(l); return { l, t: { any: t.any, clear: t.clear, showMore: t.showMore, subject: t.subject, finder: t.finder }, d: { bachelor: d.bachelor, master: d.master, day: d.day, evening: d.evening, external: d.external, nothing: d.nothing, tongue: d.tongue } }; };
const label = (x: Track) => (x.part ? `${x.field}: ${x.part}` : x.field);

/** Yo'nalish tanlash va ball hisoblash: «Qabul» va «Qabul fanlari» sahifalarida */
export function Choose({ l, d, programs }: P) {
  const t = pageText(l), list = openTracks(tracks(programs, l, d));
  return (
    <>
      <section id="yonalish" className="scroll-mt-24">
        <h2 className="h-sec">{t.finder.title}</h2><p className="mt-4 mb-8 max-w-[60ch] text-lg text-muted">{fill(t.finder.lead, { year: YEAR })}</p>
        <Finder tracks={list} admission {...finderWords(l, d)} />
      </section>
      <section id="ball" className="scroll-mt-24">
        <h2 className="h-sec">{t.score.title}</h2><p className="mt-4 mb-8 max-w-[60ch] text-lg text-muted">{t.score.lead}</p>
        <Score t={{ subject: t.subject, score: t.score }} dot={l === 'en' || l === 'cn'} list={list.filter((x) => !x.intake!.exam.includes('creative')).map((x) => ({ id: x.id, name: label(x), exam: x.intake!.exam }))} />
      </section>
    </>
  );
}

/** Kontrakt miqdori: guruhlar bo'yicha kartalar */
export function Fees({ l }: { l: Locale }) {
  const t = pageText(l).fee, day = (lang: string | undefined, code: string) => INTAKE.find((x) => x.code === code && x.lang === lang)!.fee;
  const groups: { title: string; rows: [string, { with?: number; without: number }][] }[] = [
    { title: t.day, rows: [[t.lingua, day('en', '60230100')], [t.teach, day('en', '60110900')], [t.media, day(undefined, '60320100')], [t.business, day(undefined, '60410800')], [t.world, day(undefined, '60310200')]] },
    { title: t.evening, rows: [[t.lingua, { without: 10_860_000 }], [t.teach, { without: 9_916_000 }]] },
    { title: t.master, rows: [[t.masterLang, { with: 17_991_040, without: 11_155_000 }], [t.masterRu, { with: 17_149_040, without: 10_313_000 }], [t.masterMedia, { with: 17_149_040, without: 10_313_000 }]] },
  ];
  const line = (n: number, name: string, parts: number, main?: boolean) => (
    <div><dt className="text-[0.9375rem] text-ink/75">{name}</dt><dd className={`mt-0.5 font-display leading-tight tabular-nums ${main ? 'text-[2.1rem]' : 'text-2xl'}`}>{money(n)}</dd><dd className="mt-0.5 text-[0.9375rem] text-ink/75">{fill(t.parts, { n: parts, sum: money(n / parts) })}</dd></div>
  );
  return (
    <section>
      <h2 className="h-sec">{fill(t.title, { year: FEE_YEAR })}</h2><p className="mt-3 max-w-[60ch] text-muted">{t.lead}</p>
      {groups.map((g) => (
        <div key={g.title} className="mt-9">
          <h3 className="mb-4 border-t-[3px] border-ink pt-3 text-2xl leading-tight font-bold tracking-[-0.025em]">{g.title}</h3>
          <ul className="wall hues grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))]">
            {g.rows.map(([name, f]) => (
              <li key={name} className="flex flex-col justify-between gap-8 bg-[var(--hue)] p-6 sm:p-7">
                <p className="text-lg leading-snug font-bold text-pretty">{name}</p>
                <dl className="grid gap-5">{line(f.without, t.without, 4, true)}{f.with && line(f.with, t.with, 2)}</dl>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

const cell = 'px-2.5 py-3 sm:px-4';
/** Grantlar soni: eng ko'pi tepada, chiziq uzunligi songa teng */
export function Grants({ l, d, programs }: P) {
  const t = pageText(l).grant, list = openTracks(tracks(programs, l, d)).filter((x) => x.intake!.grant).sort((a, b) => b.intake!.grant![0] - a.intake!.grant![0]);
  const sum = (i: 0 | 1) => list.reduce((n, x) => n + x.intake!.grant![i], 0), max = Math.max(...list.map((x) => x.intake!.grant![0] + x.intake!.grant![1]));
  return (
    <section>
      <h2 className="h-sec">{fill(t.title, { year: FEE_YEAR })}</h2>
      <dl className="wall mt-8 sm:grid-cols-2">
        {([[sum(0), t.full, t.fullHint, 'bg-pine text-white', 'text-mint', 'text-white/85'], [sum(1), t.part, t.partHint, 'bg-leaf', 'text-pine', '']] as const).map(([n, name, hint, box, tone, soft]) => <div key={name} className={`flex min-h-60 flex-col p-6 sm:p-8 ${box}`}><dd className={`font-display text-[clamp(4rem,8vw,7rem)] leading-[0.9] tabular-nums ${tone}`}>{n}</dd><dt className="mt-auto pt-6 text-2xl leading-tight font-bold tracking-[-0.025em]">{name}</dt><dd className={`mt-2 max-w-[40ch] ${soft}`}>{hint}</dd></div>)}
      </dl>
      <h3 className="mt-14 mb-4 text-2xl font-bold tracking-[-0.025em]">{t.table}</h3>
      <table className="w-full border-collapse text-left leading-snug">
        <thead><tr className="text-sm text-muted"><th className={`${cell} pl-0 font-medium`}>{t.track}</th><th className={`${cell} text-right font-medium`}>{t.full}</th><th className={`${cell} pr-0 text-right font-medium`}>{t.part}</th></tr></thead>
        <tbody>
          {list.map((x) => {
            const [a, b] = x.intake!.grant!;
            return <tr key={x.id} className="border-t-2 border-ink align-top"><td className={`${cell} w-full pl-0`}>{x.part ? <><span className="font-medium">{x.part}</span><span className="block text-sm text-muted">{x.field}</span></> : <span className="font-medium">{x.field}</span>}<span aria-hidden className="mt-2.5 flex h-3.5"><span className="bg-link" style={{ width: `${(a / max) * 100}%` }} /><span className="bg-mint" style={{ width: `${(b / max) * 100}%` }} /></span></td><td className={`${cell} text-right font-semibold tabular-nums`}>{a}</td><td className={`${cell} pr-0 text-right tabular-nums`}>{b}</td></tr>;
          })}
        </tbody>
      </table>
    </section>
  );
}

/** Kvota: ta'lim shakli va o'qitish tili bo'yicha */
export function Quota({ l, d, programs }: P) {
  const t = pageText(l).quota, list = openTracks(tracks(programs, l, d)), forms = ['day', 'evening', 'angren'] as const;
  const part = (f: (typeof forms)[number], i: 0 | 1) => INTAKE.reduce((n, x) => n + (x[f]?.[i] ?? 0), 0);
  const show = (s?: Seats) => (s ? <><span className="font-semibold">{money(seats(s))}</span><span className="block text-sm whitespace-nowrap text-muted max-md:hidden">{[s[0] && `${t.uz} ${s[0]}`, s[1] && `${t.ru} ${s[1]}`].filter(Boolean).join(' · ')}</span></> : <span className="text-muted">–</span>);
  return (
    <section>
      <h2 className="h-sec">{fill(t.title, { year: YEAR })}</h2><p className="mt-3 max-w-[60ch] text-muted">{t.lead}</p>
      <ul className="wall hues mt-8 sm:grid-cols-3">
        {forms.map((f) => {
          const n = total(f), a = part(f, 0);
          return <li key={f} className="bg-[var(--hue)] p-6 sm:p-7"><p className="font-display text-[clamp(3rem,5vw,4.75rem)] leading-none tabular-nums">{money(n)}</p><p className="mt-3 text-lg leading-snug font-bold">{t[f]}</p><span aria-hidden className="mt-6 flex h-3.5"><span className="bg-link" style={{ width: `${(a / n) * 100}%` }} /><span className="flex-1 bg-mint" /></span><p className="mt-2.5 text-[0.9375rem] text-ink/75">{t.uz} {money(a)} · {t.ru} {money(n - a)}</p></li>;
        })}
      </ul>
      <div tabIndex={0} className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse text-left leading-snug">
          <thead className="bg-pine text-sm text-white"><tr><th className={`${cell} font-medium`}>{pageText(l).score.track}</th>{forms.map((f) => <th key={f} className={`${cell} font-medium max-md:text-right max-md:text-xs`}>{t.short[f]}</th>)}</tr></thead>
          <tbody>{list.map((x) => <tr key={x.id} className="align-top even:bg-mist"><td className={cell}>{x.part ? <><span className="font-medium">{x.part}</span><span className="block text-sm text-muted">{x.field}</span></> : <span className="font-medium">{x.field}</span>}</td>{forms.map((f) => <td key={f} className={`${cell} tabular-nums max-md:text-right`}>{show(x.intake![f])}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
