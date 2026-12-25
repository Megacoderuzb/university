'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { errorText, Head, ImageField, Num, RowTools, Text, Text4 } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { call, useData } from '@/lib/admin';
import type { Site } from '@/lib/api';
import { dict } from '@/lib/i18n';

type S = Site['settings'];
const OFFICE: NonNullable<S['admission']> = { phone: '', hours: {}, telegram: '', lines: [] };
const STATS: [keyof S['stats'], string][] = [['students', 'Talabalar soni'], ['staff', 'Xodimlar soni'], ['partners', 'Hamkorlar soni'], ['faculties', 'Fakultetlar soni'], ['chairs', 'Kafedralar soni'], ['founded', 'Taşkil topgan yili']];
const NETS: [string, string][] = [['telegram', 'Telegram'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube']];
const known = dict('uz').svc;

function Card({ title, hint, onSave, children }: { title: string; hint?: string; onSave: () => Promise<unknown>; children: ReactNode }) {
  const [msg, setMsg] = useState({ ok: false, text: '' }), [busy, setBusy] = useState(false);
  const save = async () => { setBusy(true); try { await onSave(); setMsg({ ok: true, text: 'Saqlandi. Saytda bir daqiqa içida körinadi.' }); } catch (e) { setMsg({ ok: false, text: errorText(e) }); } setBusy(false); };
  return <section className="space-y-5 rounded-lg bg-paper p-5 sm:p-6"><div><h2 className="text-xl font-semibold">{title}</h2>{hint && <p className="mt-1 text-muted">{hint}</p>}</div>{children}<Notice ok={msg.ok} text={msg.text} /><div className="border-t border-line pt-5"><button type="button" className="btn-main" disabled={busy} onClick={save}>Saqlaş</button></div></section>;
}

export default function SettingsPage() {
  const { data, error } = useData<S>('/admin/settings'), [s, setS] = useState<S | null>(null), [bad, setBad] = useState('');
  useEffect(() => { if (data) setS(data); }, [data]);
  if (!s) return <Notice text={error} />;
  const set = <K extends keyof S>(k: K, v: S[K]) => setS((o) => ({ ...o!, [k]: v }));
  const put = (k: keyof S, value: unknown = s[k]) => () => call('PUT', `/admin/settings/${k}`, { value });
  const at = <T,>(list: T[], i: number, x: Partial<T>) => list.map((y, j) => (j === i ? { ...y, ...x } : y));
  const office = s.admission ?? OFFICE, line = (i: number, x: Partial<(typeof office)['lines'][number]>) => set('admission', { ...office, lines: at(office.lines, i, x) });
  const nets = [...NETS, ...Object.keys(s.social).filter((k) => !NETS.some((n) => n[0] === k)).map((k) => [k, k] as [string, string])];
  return (
    <div className="max-w-4xl space-y-6">
      <Head title="Sayt sozlamalari" view="/aloqa" />
      <Card title="Işonç telefoni" onSave={put('hotline')}><div className="grid gap-4 sm:grid-cols-2"><Text label="Telefon" type="tel" value={s.hotline.phone} onChange={(phone) => set('hotline', { ...s.hotline, phone })} /><Text label="Içki raqamlar" value={s.hotline.ext} onChange={(ext) => set('hotline', { ...s.hotline, ext })} /></div></Card>
      <Card title="Qabul komissiyasi" hint="“Qabul” bölimidagi hamma sahifada va “Aloqa” sahifasida çiqadi." onSave={put('admission', office)}>
        <div className="grid gap-4 sm:grid-cols-2"><Text label="Telefon" type="tel" value={office.phone} onChange={(phone) => set('admission', { ...office, phone })} /><Text label="Telegram kanal" type="url" placeholder="https://t.me/…" value={office.telegram} onChange={(telegram) => set('admission', { ...office, telegram })} /></div>
        <Text4 label="Iş vaqti" value={office.hours} onChange={(hours) => set('admission', { ...office, hours })} />
        {office.lines.map((x, i) => <div key={i} data-row className="space-y-4 rounded-md border border-line p-4"><div className="flex items-center justify-between"><h3 className="font-semibold">{x.name.uz || 'Yangi bölim'}</h3><RowTools list={office.lines} i={i} name="Bölim" set={(lines) => set('admission', { ...office, lines })} /></div>
          <Text4 label="Kimlar uçun" value={x.name} onChange={(name) => line(i, { name })} /><Text label="Içki raqamlar" hint="Bir neçta bölsa, vergul bilan: 1061, 1062" value={x.ext} onChange={(ext) => line(i, { ext })} /></div>)}
        <button type="button" className="btn-line" onClick={() => set('admission', { ...office, lines: [...office.lines, { name: {}, ext: '' }] })}>Içki raqam qöşiş</button></Card>
      <Card title="Elektron poçta" hint="Birinçi manzil saytning pastki qismida çiqadi." onSave={put('emails', s.emails.filter(Boolean))}>
        {s.emails.map((x, i) => <div key={i} data-row className="flex items-end gap-2"><div className="flex-1"><Text label={`Manzil ${i + 1}`} type="email" value={x} onChange={(v) => set('emails', s.emails.map((y, j) => (j === i ? v : y)))} /></div><RowTools list={s.emails} i={i} name="Email" set={(l) => set('emails', l)} /></div>)}
        <button type="button" className="btn-line" onClick={() => set('emails', [...s.emails, ''])}>Email qöşiş</button></Card>
      <Card title="Raqamlar" hint="Boş sahifadagi “Universitet haqida” qismi." onSave={put('stats')}><div className="grid gap-4 sm:grid-cols-3">{STATS.map(([k, n]) => <Num key={k} label={n} value={s.stats[k]} onChange={(v) => set('stats', { ...s.stats, [k]: v })} />)}</div></Card>
      <Card title="Binolar va manzillar" hint="“Aloqa” sahifasida çiqadi. Birinçi bino saytning pastki qismida ham körinadi." onSave={put('buildings')}>
        {s.buildings.map((b, i) => <div key={i} data-row className="space-y-4 rounded-md border border-line p-4"><div className="flex items-center justify-between"><h3 className="font-semibold">{b.name.uz || 'Yangi bino'}</h3><RowTools list={s.buildings} i={i} name="Bino" set={(l) => set('buildings', l)} /></div>
          <Text4 label="Nomi" value={b.name} onChange={(name) => set('buildings', at(s.buildings, i, { name }))} /><Text4 label="Manzili" value={b.address} onChange={(address) => set('buildings', at(s.buildings, i, { address }))} />
          <div className="grid gap-4 sm:grid-cols-2"><Text label="Telefon" type="tel" value={b.phone} onChange={(phone) => set('buildings', at(s.buildings, i, { phone }))} /><Text label="Xaritadagi havola" type="url" placeholder="https://www.google.com/maps…" value={b.map} onChange={(map) => set('buildings', at(s.buildings, i, { map }))} /></div>
          <ImageField label="Surati" value={b.photo ?? null} onChange={(photo) => set('buildings', at(s.buildings, i, { photo }))} onError={setBad} /></div>)}
        <Notice text={bad} />
        <button type="button" className="btn-line" onClick={() => set('buildings', [...s.buildings, { name: {}, address: {}, phone: '', map: '' }])}>Bino qöşiş</button></Card>
      <Card title="Elektron xizmatlar" hint="Boş sahifa va saytning pastki qismidagi tizimlar." onSave={put('services')}>
        {s.services.map((x, i) => <div key={x.key} data-row className="grid items-end gap-3 rounded-md border border-line p-4 sm:grid-cols-[1fr_1fr_auto]"><Text label="Nomi" disabled={x.key in known} value={known[x.key] ?? x.name} onChange={(name) => set('services', at(s.services, i, { name }))} /><Text label="Havola" type="url" value={x.url} onChange={(url) => set('services', at(s.services, i, { url }))} /><RowTools list={s.services} i={i} name="Xizmat" set={(l) => set('services', l)} /></div>)}
        <p className="text-sm text-muted">Asosiy tizimlarning nomi törtta tilga tarjima qilingan, şuning uçun bu yerda özgarmaydi.</p>
        <button type="button" className="btn-line" onClick={() => set('services', [...s.services, { name: '', url: '', key: `x${Date.now().toString(36)}` }])}>Xizmat qöşiş</button></Card>
      <Card title="Ijtimoiy tarmoqlar" hint="Böş qoldirilgani saytda körinmaydi." onSave={put('social', Object.fromEntries(Object.entries(s.social).filter(([, u]) => u)))}><div className="grid gap-4 sm:grid-cols-2">{nets.map(([k, n]) => <Text key={k} label={n} type="url" value={s.social[k] ?? ''} onChange={(u) => set('social', { ...s.social, [k]: u })} />)}</div></Card>
    </div>
  );
}
