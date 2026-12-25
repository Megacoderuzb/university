'use client';
import { useState } from 'react';
import { Head, Rows, Search, slugify } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

export default function Chairs() {
  const { data, error } = useData<{ id: number; name: T4; faculty: string; staff: number }[]>('/admin/chairs'), [q, setQ] = useState('');
  const list = data?.filter((c) => slugify(`${c.name.uz} ${c.faculty}`).includes(slugify(q)));
  return <><Head title="Kafedralar" add={{ to: '/admin/kafedralar/yangi', name: 'Yangi kafedra' }} /><div className="mb-5"><Search value={q} onChange={setQ} /></div><Notice text={error} />
    {list && <Rows none={q ? 'Kafedra topilmadi.' : 'Hozirça kafedra yöq.'} items={list.map((c) => ({ key: c.id, to: `/admin/kafedralar/${c.id}`, main: c.name.uz, cells: [c.faculty || 'fakultetsiz', `${c.staff} ta xodim`] }))} />}</>;
}
