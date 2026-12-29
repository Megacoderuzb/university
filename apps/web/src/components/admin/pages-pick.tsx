'use client';
import { useId, useState } from 'react';
import type { T4 } from '@/lib/admin';
import { RowTools, slugify } from './form';

export type PageOption = { id: number; slug: string; title: T4 };
/** Sahifalar ro'yxati: nomi yozib qidiriladi, tartibi suriladi. Saytning o'z sahifalari (masalan, /aloqa) ham tanlanadi */
export function PagesPick({ label, options, value, onChange }: { label: string; options: PageOption[]; value: string[]; onChange: (v: string[]) => void }) {
  const id = useId(), [q, setQ] = useState(''), find = slugify(q), name = (slug: string) => options.find((p) => p.slug === slug)?.title.uz;
  const hits = find ? options.filter((p) => !value.includes(p.slug) && slugify(`${p.title.uz} ${p.slug}`).includes(find)).slice(0, 8) : [];
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {value.length > 0 && <ul className="mb-3 divide-y divide-line rounded-md border border-line">{value.map((slug, i) => <li key={slug} data-row className="flex items-center gap-2 py-1 pr-1 pl-4"><span className="min-w-0 flex-1 leading-snug wrap-anywhere">{name(slug) ?? `/${slug}`}</span><RowTools list={value} i={i} name={name(slug) ?? slug} set={onChange} /></li>)}</ul>}
      <input id={id} type="search" className="field" placeholder="Sahifa nomini yozing va tanlang" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits.length > 0 && <ul className="mt-1 divide-y divide-line rounded-md border border-line bg-paper">{hits.map((p) => <li key={p.id}><button type="button" className="flex min-h-11 w-full flex-wrap items-center gap-x-3 px-4 py-2 text-left hover:bg-tint hover:text-link" onClick={() => { onChange([...value, p.slug]); setQ(''); }}><span className="font-medium">{p.title.uz}</span><span className="text-sm text-muted wrap-anywhere">/{p.slug}</span></button></li>)}</ul>}
      {find && !hits.length && <p className="mt-1 text-sm text-muted">Bunday sahifa topilmadi.</p>}
    </div>
  );
}
