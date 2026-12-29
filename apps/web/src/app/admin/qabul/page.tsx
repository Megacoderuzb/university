'use client';
import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { Head, Num, RowTools, Select, Text, Text4 } from '@/components/admin/form';
import { at, Card, useSettings, type Settings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';
import { DICTS } from '@/lib/i18n';
import { money, season } from '@/lib/live';
import { PAGE_TEXTS } from '@/lib/page-text';
import { cut } from '@/lib/tracks';

type Intake = Settings['intake'];
type Row = Intake['rows'][number];
type Fee = Intake['fees']['day'][number];
const t = PAGE_TEXTS.uz, TONGUE = DICTS.uz.tongue as Record<string, string>;
const SUBJECTS = Object.entries(t.subject) as [string, string][];
const FEES: ['day' | 'evening' | 'master', string][] = [['day', 'Bakalavriat, kunduzgi'], ['evening', 'Bakalavriat, keçki'], ['master', 'Magistratura']];
const PARTS: ['first' | 'second' | 'common', string][] = [['first', '1-fan'], ['second', '2-fan'], ['common', 'Har bir umumiy fan (uçta)']];
const NOW = { closed: 'Hozir saytda: qabul yopiq, keyingi sanalar e’lon qilinadi, deb turibdi.', soon: 'Hozir saytda: qabul qaysi kunlarda bölişi yozib qöyilgan.', open: 'Hozir saytda: qabul oçiq, röyxatdan ötiş tugmasi bor.' };
const sum = (s?: number[] | null) => (s ? s[0]! + s[1]! : 0);

/** Bo'sh qoldirsa bo'ladigan son */
const Maybe = ({ label, value, onChange }: { label: string; value?: number | null; onChange: (v: number | undefined) => void }) => <Text label={label} type="number" min={0} inputMode="numeric" value={value == null ? '' : String(value)} onChange={(v) => onChange(v === '' ? undefined : Math.max(0, Math.trunc(Number(v)) || 0))} />;
/** Ikki guruh yoki ikki xil grant: ikkalasi ham bo'sh bo'lsa, saqlanmaydi */
function Pair({ label, names, value, onChange, must }: { label: string; names: [string, string]; value?: [number, number] | null; onChange: (v: [number, number] | undefined) => void; must?: boolean }) {
  const put = (i: 0 | 1, n?: number) => { const v: [number, number] = [value?.[0] ?? 0, value?.[1] ?? 0]; v[i] = n ?? 0; onChange(must || v[0] || v[1] ? v : undefined); };
  return <fieldset className="min-w-0"><legend className="label">{label}</legend><div className="grid grid-cols-2 gap-3">{names.map((n, i) => <Maybe key={n} label={n} value={value ? value[i] : must ? 0 : null} onChange={(v) => put(i as 0 | 1, v)} />)}</div></fieldset>;
}
const Day = ({ label, value, onChange }: { label: string; value?: string | null; onChange: (v: string | null) => void }) => { const id = useId(); return <div><label className="label" htmlFor={id}>{label}</label><input id={id} type="date" className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} /></div>; };

export default function IntakePage() {
  const store = useSettings(), programs = useData<{ code: string; level: string; name: T4 }[]>('/admin/programs').data ?? [], { s } = store;
  if (!s) return <Notice text={store.error} />;
  const x = s.intake, set = (v: Partial<Intake>) => store.set('intake', { ...x, ...v });
  const row = (i: number, v: Partial<Row>) => set({ rows: at(x.rows, i, v) }), fee = (k: 'day' | 'evening' | 'master', i: number, v: Partial<Fee>) => set({ fees: { ...x.fees, [k]: at(x.fees[k], i, v) } });
  const codes = new Map<string, string>([...programs.filter((p) => p.level === 'bachelor').map((p) => [p.code, cut(p.name.uz ?? '').field] as const), ...Object.entries(t.field)]);
  const title = (r: Row) => [codes.get(r.code) ?? r.code, r.lang && TONGUE[r.lang]].filter(Boolean).join(', ');
  return (
    <div>
      <Head title="Qabul va kontrakt" view="/qabul-20262027" />
      <Card store={store} k="intake" bar>
        <div className="space-y-6">
          <section className="space-y-5 rounded-lg bg-paper p-5 sm:p-6">
            <div><h2 className="text-xl font-semibold">Qabul mavsumi</h2><p className="mt-1 text-muted">Sanalar yozilgaç, sayt özi oçiladi va tugagan kuni özi yopiladi. Sanalar böş bölsa, saytda “keyingi qabul sanalari e’lon qilinadi” deb turadi.</p></div>
            <div className="grid gap-4 sm:grid-cols-2"><Day label="Hujjat qabuli boşlanadi" value={x.from} onChange={(from) => set({ from })} /><Day label="Hujjat qabuli tugaydi" value={x.to} onChange={(to) => set({ to })} />
              <Text label="Kvota va fanlar qaysi öquv yiliniki" placeholder="2026/2027" value={x.year} onChange={(year) => set({ year })} /><Text label="Kontrakt va grantlar qaysi öquv yiliniki" placeholder="2025/2026" value={x.feeYear} onChange={(feeYear) => set({ feeYear })} /></div>
            <p className="rounded-md bg-tint px-4 py-3">{NOW[season(x)]}</p>
          </section>

          <section className="space-y-4 rounded-lg bg-paper p-5 sm:p-6">
            <div><h2 className="text-xl font-semibold">Yönalişlar ({x.rows.length})</h2><p className="mt-1 text-muted">Kvota, imtihon fanlari va grantlar. Bakalavriat dasturining özi “Ta’lim dasturlari” bölimida qöşiladi.</p></div>
            <ul className="space-y-2">{x.rows.map((r, i) => (
              <li key={i} data-row className="rounded-md border border-line">
                <div className="flex flex-col sm:flex-row">
                  <details className="group min-w-0 flex-1">
                    <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-0.5 px-4 py-2.5 hover:text-link"><ChevronDown size={18} aria-hidden className="shrink-0 transition-transform group-open:rotate-180" /><span className="min-w-0 flex-[1_1_14rem] font-medium">{title(r)}</span><span className="text-sm text-muted tabular-nums">{r.code}, {sum(r.day) + sum(r.evening) + sum(r.angren)} örin</span></summary>
                    <div className="space-y-4 border-t border-line p-4">
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Select label="Yönaliş" value={r.code} options={[...new Map([...codes, [r.code, codes.get(r.code) ?? r.code]])].map(([c, n]) => [c, `${n} (${c})`] as const)} onChange={(code) => row(i, { code })} />
                        <Select label="Til" empty="Til yönalişi emas" value={r.lang ?? ''} options={Object.entries(TONGUE)} onChange={(v) => row(i, { lang: v || undefined })} />
                        <Select label="Kontrakt guruhi" value={r.fee} options={x.fees.day.map((f) => [f.key, f.name.uz ?? f.key] as const)} onChange={(v) => row(i, { fee: v })} />
                        <Select label="1-fan" value={r.exam[0]} options={SUBJECTS} onChange={(v) => row(i, { exam: [v, r.exam[1]] })} /><Select label="2-fan" value={r.exam[1]} options={SUBJECTS} onChange={(v) => row(i, { exam: [r.exam[0], v] })} />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Pair must label="Kunduzgi, Toşkent" names={['özbekça guruh', 'rusça guruh']} value={r.day} onChange={(v) => row(i, { day: v ?? [0, 0] })} />
                        <Pair label="Keçki" names={['özbekça guruh', 'rusça guruh']} value={r.evening} onChange={(evening) => row(i, { evening })} />
                        <Pair label="Kunduzgi, Angren fakulteti" names={['özbekça guruh', 'rusça guruh']} value={r.angren} onChange={(angren) => row(i, { angren })} />
                        <Pair label="Grantlar" names={['töliq', 'töliq bölmagan']} value={r.grant} onChange={(grant) => row(i, { grant })} />
                      </div>
                    </div>
                  </details>
                  <span className="self-end pr-1 max-sm:-mt-2 max-sm:pb-1 sm:self-start sm:pt-1.5"><RowTools list={x.rows} i={i} name={title(r)} set={(rows) => set({ rows })} /></span>
                </div>
              </li>))}</ul>
            <button type="button" className="btn-line" onClick={() => set({ rows: [...x.rows, { code: codes.keys().next().value ?? '', exam: ['foreign', 'uz'], day: [0, 0], fee: x.fees.day[0]?.key ?? '' }] })}>Yönaliş qöşiş</button>
          </section>

          <section className="space-y-6 rounded-lg bg-paper p-5 sm:p-6">
            <div><h2 className="text-xl font-semibold">Kontrakt miqdori</h2><p className="mt-1 text-muted">Bir yillik tölov, sömda. Yönalişning qaysi guruhga kirişi yuqoridagi röyxatda tanlanadi. Keçki şaklda ham şu guruh nomi böyiça topiladi.</p></div>
            {FEES.map(([k, name]) => <div key={k} className="space-y-3"><h3 className="text-lg font-semibold">{name}</h3>
              <ul className="space-y-3">{x.fees[k].map((f, i) => <li key={f.key} data-row className="space-y-4 rounded-md border border-line p-4"><div className="flex flex-wrap items-center gap-x-3"><p className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-medium">{f.name.uz || 'Yangi guruh'}{f.without > 0 && <span className="ml-2 font-normal text-muted">{money(f.without, 'uz')} söm</span>}</p><span className="ml-auto"><RowTools list={x.fees[k]} i={i} name="Guruh" set={(l) => set({ fees: { ...x.fees, [k]: l } })} /></span></div>
                <Text4 label="Guruh nomi" value={f.name} onChange={(v) => fee(k, i, { name: v })} />
                <div className="grid gap-4 sm:grid-cols-2"><Num label="Stipendiyasiz" value={f.without} onChange={(v) => fee(k, i, { without: v })} /><Maybe label="Stipendiya bilan (ixtiyoriy)" value={f.with} onChange={(v) => fee(k, i, { with: v })} /></div></li>)}</ul>
              <button type="button" className="btn-line" onClick={() => set({ fees: { ...x.fees, [k]: [...x.fees[k], { key: `g${Date.now().toString(36)}`, name: {}, without: 0 }] } })}>Guruh qöşiş</button></div>)}
          </section>

          <section className="space-y-4 rounded-lg bg-paper p-5 sm:p-6">
            <div><h2 className="text-xl font-semibold">Imtihon balli</h2><p className="mt-1 text-muted">Saytdagi ball hisoblagiç şu sonlardan foydalanadi.</p></div>
            <div className="grid gap-5 sm:grid-cols-3">{PARTS.map(([k, name]) => { const p = x.exam[k], put = (v: Partial<typeof p>) => set({ exam: { ...x.exam, [k]: { ...p, ...v } } }); return <fieldset key={k} className="min-w-0"><legend className="label">{name}</legend><div className="grid grid-cols-2 gap-3"><Num label="savollar" value={p.n} onChange={(n) => put({ n })} /><Text label="bittasi, ball" type="number" min={0.1} step={0.1} value={String(p.ball)} onChange={(v) => put({ ball: Number(v) })} /></div></fieldset>; })}</div>
          </section>
        </div>
      </Card>
    </div>
  );
}
