'use client';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { maxBall, type Exam, type Subject } from '@/lib/intake';
import { fill } from '@/lib/live';
import type { PageText } from '@/lib/page-text';

type T = Pick<PageText, 'subject' | 'score'>;
type Pick2 = { id: string; name: string; exam: [Subject, Subject] };
/** Bitta fan: javoblar soni surgich yoki tugma bilan kiritiladi */
function Row({ name, hint, small, n, ball, value, set, t, comma }: { name: string; hint?: string; small?: boolean; n: number; ball: number; value: number; set: (v: number) => void; t: T['score']; comma: (x: number) => string }) {
  const step = (x: number) => set(Math.min(n, Math.max(0, value + x))), round = 'r-btn grid size-11 shrink-0 place-items-center bg-paper transition-colors hover:bg-hover active:bg-hover disabled:opacity-40';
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
export function Score({ list, t, exam: e, dot }: { list: Pick2[]; t: T; exam: Exam; dot?: boolean }) {
  const [id, setId] = useState(list[0]?.id ?? ''), [a, setA] = useState(() => [0.8, 0.73].map((k, i) => Math.round((i ? e.second.n : e.first.n) * k)).concat([0.8, 0.7, 0.8].map((k) => Math.round(e.common.n * k)))), s = t.score, now = list.find((x) => x.id === id);
  const put = (i: number) => (v: number) => setA(a.map((x, k) => (k === i ? v : x))), comma = (x: number) => { const r = String(Math.round(x * 10) / 10); return dot ? r : r.replace('.', ','); };
  const total = a[0]! * e.first.ball + a[1]! * e.second.ball + (a[2]! + a[3]! + a[4]!) * e.common.ball, common = [s.native, s.math, s.history];
  return (
    <div className="grid r-panel bg-mist lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="p-5 sm:p-8">
        <label><span className="label">{s.track}</span><select value={id} onChange={(e) => setId(e.target.value)} className="field">{list.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <div className="mt-3 divide-y-2 divide-paper">
          {([e.first, e.second] as const).map((p, i) => <Row key={i} name={now ? t.subject[now.exam[i]!] : ''} hint={i ? s.second : s.first} n={p.n} ball={p.ball} value={a[i]!} set={put(i)} t={s} comma={comma} />)}
        </div>
        <div className="@container border-t-2 border-paper"><div className="grid gap-x-10 @min-[40rem]:grid-cols-3">{common.map((name, i) => <Row key={name} small name={name} n={e.common.n} ball={e.common.ball} value={a[i + 2]!} set={put(i + 2)} t={s} comma={comma} />)}</div></div>
      </div>
      <div className="on-dark flex flex-col justify-center bg-pine p-6 text-white sm:p-10 max-lg:order-first">
        <p className="text-lg text-white/85">{s.total}</p>
        <p aria-live="polite" className="mt-1 font-display text-[clamp(4.5rem,11vw,9.5rem)] leading-none text-mint tabular-nums">{comma(total)}</p>
        <div className="mt-6 h-4 overflow-hidden r-mark bg-white/20"><div className="h-full r-mark bg-mint transition-[width] duration-200" style={{ width: `${(total / (maxBall(e) || 1)) * 100}%` }} /></div>
        <p className="mt-2.5 text-white/75">{fill(s.max, { n: comma(maxBall(e)) })}</p>
        <p className="mt-6 max-w-[34ch] text-[0.9375rem] text-white/75">{s.creative}</p>
      </div>
    </div>
  );
}
