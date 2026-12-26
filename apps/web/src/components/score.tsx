'use client';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { EXAM, type Subject } from '@/lib/intake';
import { fill, type PageText } from '@/lib/page-text';

type T = Pick<PageText, 'subject' | 'score'>;
type Pick2 = { id: string; name: string; exam: [Subject, Subject] };
const MAX = EXAM.first.n * EXAM.first.ball + EXAM.second.n * EXAM.second.ball + 3 * EXAM.common.n * EXAM.common.ball;
/** Bitta fan: javoblar soni surgich yoki tugma bilan kiritiladi */
function Row({ name, hint, small, n, ball, value, set, t, comma }: { name: string; hint?: string; small?: boolean; n: number; ball: number; value: number; set: (v: number) => void; t: T['score']; comma: (x: number) => string }) {
  const step = (x: number) => set(Math.min(n, Math.max(0, value + x))), round = 'grid size-11 shrink-0 place-items-center rounded-full border border-line bg-paper transition-colors hover:border-link hover:text-link active:bg-press disabled:opacity-40';
  return (
    <div className={`grid items-center gap-x-6 gap-y-2 py-4 ${small ? '@max-[40rem]:grid-cols-[minmax(0,1fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto]'}`}>
      <div className="leading-snug">{hint && <p className="text-sm text-muted">{hint}</p>}<p className="font-semibold">{name}</p></div>
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={`${t.minus}: ${name}`} disabled={!value} onClick={() => step(-1)} className={round}><Minus size={18} aria-hidden /></button>
        <output className="w-10 text-center font-display text-2xl tabular-nums">{value}</output>
        <button type="button" aria-label={`${t.plus}: ${name}`} disabled={value === n} onClick={() => step(1)} className={round}><Plus size={18} aria-hidden /></button>
      </div>
      <input type="range" min={0} max={n} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={name} className="range col-span-full" style={{ '--at': `${(value / n) * 100}%` } as React.CSSProperties} />
      <p className="col-span-full flex justify-between gap-4 text-sm text-muted"><span>{fill(t.of, { n })}, {fill(t.each, { b: comma(ball) })}</span><span className="font-semibold text-ink tabular-nums">{comma(value * ball)}</span></p>
    </div>
  );
}

/** Kirish testi balli: to'g'ri javoblar soniga qarab. Ballar qabul fanlari sahifasidagi taqsimotdan */
export function Score({ list, t, dot }: { list: Pick2[]; t: T; dot?: boolean }) {
  const [id, setId] = useState(list[0]?.id ?? ''), [a, setA] = useState([24, 22, 8, 7, 8]), s = t.score, now = list.find((x) => x.id === id);
  const put = (i: number) => (v: number) => setA(a.map((x, k) => (k === i ? v : x))), comma = (x: number) => { const r = String(Math.round(x * 10) / 10); return dot ? r : r.replace('.', ','); };
  const total = a[0]! * EXAM.first.ball + a[1]! * EXAM.second.ball + (a[2]! + a[3]! + a[4]!) * EXAM.common.ball, common = [s.native, s.math, s.history];
  return (
    <div className="grid overflow-hidden rounded-2xl border border-line lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="p-5 sm:p-8">
        <label><span className="label">{s.track}</span><select value={id} onChange={(e) => setId(e.target.value)} className="field">{list.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <div className="mt-3 divide-y divide-line">
          {([EXAM.first, EXAM.second] as const).map((e, i) => <Row key={i} name={now ? t.subject[now.exam[i]!] : ''} hint={i ? s.second : s.first} n={e.n} ball={e.ball} value={a[i]!} set={put(i)} t={s} comma={comma} />)}
        </div>
        <div className="@container border-t border-line"><div className="grid gap-x-10 @min-[40rem]:grid-cols-3">{common.map((name, i) => <Row key={name} small name={name} n={EXAM.common.n} ball={EXAM.common.ball} value={a[i + 2]!} set={put(i + 2)} t={s} comma={comma} />)}</div></div>
      </div>
      <div className="on-dark flex flex-col justify-center bg-pine p-6 text-white sm:p-10 max-lg:order-first">
        <p className="text-lg text-white/85">{s.total}</p>
        <p aria-live="polite" className="mt-1 font-display text-[clamp(4rem,9vw,6.5rem)] leading-none text-mint tabular-nums">{comma(total)}</p>
        <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-mint transition-[width] duration-200" style={{ width: `${(total / MAX) * 100}%` }} /></div>
        <p className="mt-2.5 text-white/75">{fill(s.max, { n: Math.round(MAX) })}</p>
        <p className="mt-6 max-w-[34ch] text-[0.9375rem] text-white/75">{s.creative}</p>
      </div>
    </div>
  );
}
