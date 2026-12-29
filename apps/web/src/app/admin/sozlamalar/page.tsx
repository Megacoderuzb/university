'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Head, ImageField, Num, RowTools, Text, Text4 } from '@/components/admin/form';
import { at, Card, useSettings, type Settings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import type { T4 } from '@/lib/admin';
import { DICTS, LOCALES } from '@/lib/i18n';

const OFFICE: NonNullable<Settings['admission']> = { phone: '', hours: {}, telegram: '', lines: [] };
const STATS: ['students' | 'staff' | 'founded', string][] = [['students', 'Talabalar soni'], ['staff', 'Xodimlar soni'], ['founded', 'Taşkil topgan yili']];
const NETS: [string, string][] = [['telegram', 'Telegram'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube']];
const AREA: ['study' | 'dorm' | 'area' | 'green', string][] = [['study', 'Öquv binolari soni'], ['dorm', 'Yotoqxonalar soni'], ['area', 'Umumiy maydoni, kv. metr'], ['green', 'Yaşil maydoni, kv. metr']];
/** Asosiy tizimlarning lug'atdagi nomi va izohi: admin panelda yozilgani bo'lmasa, shakl shu matn bilan ochiladi */
const known = (key: string, kind: 'svc' | 'svcHint'): T4 => Object.fromEntries(LOCALES.map((l) => [l, (DICTS[l][kind] as Record<string, string>)[key]]).filter(([, v]) => v));
const box = 'space-y-4 rounded-md border border-line p-4';

function LinkList({ list, set, add }: { list: { name: T4; url: string }[]; set: (l: { name: T4; url: string }[]) => void; add: string }) {
  return <>{list.map((x, i) => <div key={i} data-row className={box}><div className="flex flex-wrap items-center gap-x-3"><p className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-medium">{x.name.uz || 'Yangi havola'}</p><span className="ml-auto"><RowTools list={list} i={i} name={x.name.uz || 'Havola'} set={set} /></span></div><Text4 label="Nomi" value={x.name} onChange={(name) => set(at(list, i, { name }))} /><Text label="Havola" type="url" value={x.url} onChange={(url) => set(at(list, i, { url }))} /></div>)}
    <button type="button" className="btn-line" onClick={() => set([...list, { name: {}, url: 'https://' }])}>{add}</button></>;
}

export default function SettingsPage() {
  const store = useSettings(), { s, set } = store, [bad, setBad] = useState('');
  if (!s) return <Notice text={store.error} />;
  const office = s.admission ?? OFFICE, line = (i: number, x: Partial<(typeof office)['lines'][number]>) => set('admission', { ...office, lines: at(office.lines, i, x) });
  const nets = [...NETS, ...Object.keys(s.social).filter((k) => !NETS.some((n) => n[0] === k)).map((k) => [k, k] as [string, string])];
  const bino = (i: number, x: Partial<Settings['buildings'][number]>) => set('buildings', at(s.buildings, i, x)), svc = (i: number, x: Partial<Settings['services'][number]>) => set('services', at(s.services, i, x));
  const services = s.services.map((x) => ({ ...x, title: x.title ?? (x.key in DICTS.uz.svc ? known(x.key, 'svc') : { uz: x.name }), hint: x.hint ?? known(x.key, 'svcHint') }));
  return (
    <div className="max-w-4xl space-y-6">
      <Head title="Sayt sozlamalari" view="/aloqa" />
      <p className="max-w-[70ch] text-muted">Tugma, sarlavha va izohlar matni <Link href="/admin/yozuvlar" className="tlink">“Sayt yozuvlari”</Link>da, kvota va kontrakt <Link href="/admin/qabul" className="tlink">“Qabul va kontrakt”</Link>da.</p>
      <Card store={store} k="stats" title="Raqamlar" hint="Boş sahifa, “Universitet haqida” va matnlar içidagi hamma son şu yerdan olinadi. Hamkor, fakultet, kafedra va dasturlar soni röyxatlarning özidan sanaladi."><div className="grid gap-4 sm:grid-cols-3">{STATS.map(([k, n]) => <Num key={k} label={n} value={s.stats[k]} onChange={(v) => set('stats', { ...s.stats, [k]: v })} />)}</div></Card>
      <Card store={store} k="ranks" title="Xalqaro reytingdagi örni" hint="Boş sahifa va “Universitet haqida” sahifasida çiqadi.">
        <Text4 label="Reyting nomi" value={s.ranks.title} onChange={(title) => set('ranks', { ...s.ranks, title })} /><Text label="Qisqa nomi" placeholder="QS 2026" value={s.ranks.short} onChange={(short) => set('ranks', { ...s.ranks, short })} />
        {s.ranks.items.map((x, i) => <div key={i} className={box}><Text label={`${i + 1}-körsatkiç: örni`} placeholder="201–250" value={x.value} onChange={(value) => set('ranks', { ...s.ranks, items: at(s.ranks.items, i, { value }) })} /><Text4 label="Sohasi" value={x.name} onChange={(name) => set('ranks', { ...s.ranks, items: at(s.ranks.items, i, { name }) })} /></div>)}</Card>
      <Card store={store} k="hotline" title="Işonç telefoni"><div className="grid gap-4 sm:grid-cols-2"><Text label="Telefon" type="tel" value={s.hotline.phone} onChange={(phone) => set('hotline', { ...s.hotline, phone })} /><Text label="Içki raqamlar" value={s.hotline.ext} onChange={(ext) => set('hotline', { ...s.hotline, ext })} /></div></Card>
      <Card store={store} k="admission" value={office} title="Qabul komissiyasi" hint="“Qabul” bölimidagi hamma sahifada va “Aloqa” sahifasida çiqadi.">
        <div className="grid gap-4 sm:grid-cols-2"><Text label="Telefon" type="tel" value={office.phone} onChange={(phone) => set('admission', { ...office, phone })} /><Text label="Telegram kanal" type="url" placeholder="https://t.me/…" value={office.telegram} onChange={(telegram) => set('admission', { ...office, telegram })} /></div>
        <Text4 label="Iş vaqti" value={office.hours} onChange={(hours) => set('admission', { ...office, hours })} />
        {office.lines.map((x, i) => <div key={i} data-row className={box}><div className="flex flex-wrap items-center gap-x-3"><h3 className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-semibold">{x.name.uz || 'Yangi bölim'}</h3><span className="ml-auto"><RowTools list={office.lines} i={i} name="Bölim" set={(lines) => set('admission', { ...office, lines })} /></span></div>
          <Text4 label="Kimlar uçun" value={x.name} onChange={(name) => line(i, { name })} /><Text label="Içki raqamlar" hint="Bir neçta bölsa, vergul bilan: 1061, 1062" value={x.ext} onChange={(ext) => line(i, { ext })} /></div>)}
        <button type="button" className="btn-line" onClick={() => set('admission', { ...office, lines: [...office.lines, { name: {}, ext: '' }] })}>Içki raqam qöşiş</button></Card>
      <Card store={store} k="links" title="Asosiy tugmalar qayerga oçiladi"><Text label="Rektorga Telegram’da yoziş" type="url" value={s.links.rectorBot} onChange={(rectorBot) => set('links', { ...s.links, rectorBot })} /><Text label="Abituriyentlar röyxatdan ötadigan sayt" type="url" value={s.links.register} onChange={(register) => set('links', { ...s.links, register })} /><Text label="Xorijiy talabalar ariza topşiradigan sayt" type="url" value={s.links.studyin} onChange={(studyin) => set('links', { ...s.links, studyin })} /></Card>
      <Card store={store} k="emails" value={s.emails.filter(Boolean)} title="Elektron poçta" hint="Birinçi manzil saytning pastki qismida çiqadi.">
        {s.emails.map((x, i) => <div key={i} data-row className="flex items-end gap-2"><div className="min-w-0 flex-1"><Text label={`Manzil ${i + 1}`} type="email" value={x} onChange={(v) => set('emails', s.emails.map((y, j) => (j === i ? v : y)))} /></div><RowTools list={s.emails} i={i} name="Email" set={(l) => set('emails', l)} /></div>)}
        <button type="button" className="btn-line" onClick={() => set('emails', [...s.emails, ''])}>Email qöşiş</button></Card>
      <Card store={store} k="buildings" title="Binolar va manzillar" hint="“Aloqa” va “Öquv binolari” sahifalarida çiqadi. Birinçi bino saytning pastki qismida ham körinadi.">
        {s.buildings.map((b, i) => <div key={i} data-row className={box}><div className="flex flex-wrap items-center gap-x-3"><h3 className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-semibold">{b.name.uz || 'Yangi bino'}</h3><span className="ml-auto"><RowTools list={s.buildings} i={i} name="Bino" set={(l) => set('buildings', l)} /></span></div>
          <Text4 label="Nomi" value={b.name} onChange={(name) => bino(i, { name })} /><Text4 label="Manzili" value={b.address} onChange={(address) => bino(i, { address })} />
          <div className="grid gap-4 sm:grid-cols-2"><Text label="Telefon" type="tel" value={b.phone} onChange={(phone) => bino(i, { phone })} /><Text label="Xaritadagi havola" type="url" placeholder="https://www.google.com/maps…" value={b.map} onChange={(map) => bino(i, { map })} />
            {AREA.map(([k, n]) => <Text key={k} label={n} type="number" min={0} value={b[k] == null ? '' : String(b[k])} onChange={(v) => bino(i, { [k]: v === '' ? null : Math.max(0, Math.trunc(Number(v)) || 0) })} />)}</div>
          <ImageField label="Surati" value={b.photo ?? null} onChange={(photo) => bino(i, { photo })} onError={setBad} /></div>)}
        <Notice text={bad} />
        <button type="button" className="btn-line" onClick={() => set('buildings', [...s.buildings, { name: {}, address: {}, phone: '', map: '' }])}>Bino qöşiş</button></Card>
      <Card store={store} k="services" value={services.map((x) => ({ ...x, name: x.title.uz || x.name }))} title="Elektron xizmatlar" hint="Boş sahifa va saytning pastki qismidagi tizimlar.">
        {services.map((x, i) => <div key={x.key} data-row className={box}><div className="flex flex-wrap items-center gap-x-3"><h3 className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-semibold">{x.title.uz || 'Yangi xizmat'}</h3><span className="ml-auto"><RowTools list={s.services} i={i} name={x.title.uz || 'Xizmat'} set={(l) => set('services', l)} /></span></div>
          <Text label="Havola" type="url" value={x.url} onChange={(url) => svc(i, { url })} /><Text4 label="Nomi" value={x.title} onChange={(title) => svc(i, { title })} /><Text4 label="Qisqa izoh" optional value={x.hint} onChange={(hint) => svc(i, { hint })} /></div>)}
        <button type="button" className="btn-line" onClick={() => set('services', [...s.services, { name: '', url: '', key: `x${Date.now().toString(36)}` }])}>Xizmat qöşiş</button></Card>
      <Card store={store} k="social" value={Object.fromEntries(Object.entries(s.social).filter(([, u]) => u))} title="Ijtimoiy tarmoqlar" hint="Böş qoldirilgani saytda körinmaydi."><div className="grid gap-4 sm:grid-cols-2">{nets.map(([k, n]) => <Text key={k} label={n} type="url" value={s.social[k] ?? ''} onChange={(u) => set('social', { ...s.social, [k]: u })} />)}</div></Card>
      <Card store={store} k="footer" title="Saytning pastki qismidagi havolalar">
        <h3 className="text-lg font-semibold">Foydali havolalar</h3><LinkList list={s.footer.useful} set={(useful) => set('footer', { ...s.footer, useful })} add="Havola qöşiş" />
        <h3 className="pt-3 text-lg font-semibold">Davlat ramzlari</h3><LinkList list={s.footer.state} set={(state) => set('footer', { ...s.footer, state })} add="Ramz qöşiş" /></Card>
    </div>
  );
}
