'use client';
import { useState } from 'react';
import { Head, Rows, Search, slugify } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';
import { FORMS, LEVELS } from '@/lib/admin-names';
import { dict } from '@/lib/i18n';

export default function Programs() {
  const { data, error } = useData<{ id: number; code: string; level: string; form: string; name: T4; language: string | null }[]>('/admin/programs'), [q, setQ] = useState(''), [level, setLevel] = useState('');
  const list = data?.filter((p) => (!level || p.level === level) && slugify(`${p.code} ${p.name.uz}`).includes(slugify(q)));
  return <><Head title="Ta’lim dasturlari" add={{ to: '/admin/dasturlar/yangi', name: 'Yangi dastur' }} />
    <div className="mb-5 flex flex-wrap gap-3"><div className="min-w-0 flex-[1_1_16rem]"><Search value={q} onChange={setQ} /></div><select aria-label="Bosqiç" className="field w-auto" value={level} onChange={(e) => setLevel(e.target.value)}><option value="">Barça bosqiçlar</option>{LEVELS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div><Notice text={error} />
    {list && <Rows none="Dastur topilmadi." items={list.map((p) => ({ key: p.id, to: `/admin/dasturlar/${p.id}`, main: <><span className="font-normal text-muted tabular-nums">{p.code}</span>{p.name.uz}</>, cells: [`${LEVELS.find((x) => x[0] === p.level)?.[1]}, ${FORMS.find((x) => x[0] === p.form)?.[1]}`, dict('uz').tongue[p.language as keyof ReturnType<typeof dict>['tongue']] ?? ''] }))} />}</>;
}
