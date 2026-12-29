'use client';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Head, Search, Select, slugify, Text } from '@/components/admin/form';
import { at, Card, useSettings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import { COUNTRIES } from '@/lib/countries';
import { country } from '@/lib/partners';

const LANDS = COUNTRIES.map((c) => [c, country(c, 'uz')] as const).sort((a, b) => a[1].localeCompare(b[1], 'uz'));

export default function PartnersPage() {
  const store = useSettings(), { s } = store, [q, setQ] = useState(''), [open, setOpen] = useState(-1);
  if (!s) return <Notice text={store.error} />;
  const all = s.partners, set = (l: typeof all) => store.set('partners', l), find = slugify(q);
  const groups = Map.groupBy(all.map((p, i) => ({ ...p, i })).filter((p) => p.i === open || !find || slugify(`${p.name} ${country(p.country, 'uz')} ${p.site}`).includes(find)), (p) => p.country);
  const add = () => { setQ(''); set([{ country: '', name: '', site: 'https://' }, ...all]); setOpen(0); };
  return (
    <div>
      <Head title="Xalqaro hamkorlar" view="/xalqaro-aloqalar#hamkorlar" />
      <Card store={store} k="partners" bar hint={`Hozir ${all.length} ta hamkor, ${new Set(all.map((p) => p.country)).size} ta davlat. Boş sahifa va “Universitet haqida”dagi sonlar ham şu röyxatdan sanaladi.`}>
        <div className="mb-5 flex flex-wrap gap-3"><div className="min-w-0 flex-[1_1_16rem]"><Search value={q} onChange={setQ} /></div><button type="button" className="btn-line" onClick={add}><Plus size={18} aria-hidden />Hamkor qöşiş</button></div>
        <div className="space-y-5">
          {[...groups].sort(([a], [b]) => (a ? country(a, 'uz') : '').localeCompare(b ? country(b, 'uz') : '', 'uz')).map(([code, list]) => (
            <section key={code} className="overflow-hidden rounded-lg bg-paper">
              <h2 className="border-b border-line px-5 py-3 font-semibold">{code ? country(code, 'uz') : 'Yangi hamkor'} {code && <span className="font-normal text-muted">{list.length}</span>}</h2>
              <ul className="divide-y divide-line">{list.map(({ i, ...p }) => (
                <li key={i} className="px-5 py-2">
                  {open === i ? (
                    <div className="space-y-4 py-3"><div className="grid gap-4 sm:grid-cols-2"><Text label="Nomi" value={p.name} maxLength={200} onChange={(name) => set(at(all, i, { name }))} /><Select label="Davlat" empty="Tanlang" value={p.country} options={LANDS} onChange={(v) => set(at(all, i, { country: v }))} /></div>
                      <Text label="Sayti" type="url" value={p.site} onChange={(site) => set(at(all, i, { site }))} /><button type="button" className="btn-line" onClick={() => setOpen(-1)}>Yiğiş</button></div>
                  ) : (
                    <div className="flex items-center gap-2"><div className="min-w-0 flex-1"><p className="leading-snug font-medium">{p.name}</p><a href={p.site} target="_blank" rel="noopener noreferrer" className="tlink inline-flex max-w-full items-center gap-1.5 py-1 text-sm"><span className="truncate">{p.site.replace(/^https?:\/\/(www\.)?|\/$/g, '')}</span><ExternalLink size={14} aria-hidden className="shrink-0" /></a></div>
                      <button type="button" className="icon-btn" aria-label={`Tahrirlaş: ${p.name}`} onClick={() => setOpen(i)}><Pencil size={18} /></button><button type="button" className="icon-btn text-[#a3231f]" aria-label={`Olib taşlaş: ${p.name}`} onClick={() => { set(all.filter((_, j) => j !== i)); setOpen(-1); }}><Trash2 size={18} /></button></div>
                  )}
                </li>))}</ul>
            </section>))}
          {groups.size === 0 && <p className="text-muted">Hamkor topilmadi.</p>}
        </div>
      </Card>
    </div>
  );
}
