'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Notice, Steps } from '@/components/admin/shell';
import { sectionNames, useData, type Section, type T4 } from '@/lib/admin';

type R = { items: { id: number; slug: string; title: T4; sectionKey: string | null; parentId: number | null; status: string }[]; sections: Section[]; total: number; size: number };
export default function Pages() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1);
  const { data, error } = useData<R>(`/admin/pages?page=${page}&q=${encodeURIComponent(q)}`);
  const where = new Map(sectionNames(data?.sections ?? []));
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">Sahifalar</h1><Link href="/admin/sahifalar/yangi" className="btn-main">Yangi sahifa</Link></div>
      <input type="search" aria-label="Qidiruv" placeholder="Qidiruv" className="field mb-5 max-w-sm" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      <Notice text={error} />
      {data && (data.items.length ? <ul className="divide-y divide-line rounded-lg bg-paper">{data.items.map((p) => <li key={p.id}><Link href={`/admin/sahifalar/${p.id}`} className="grid gap-x-6 px-5 py-3.5 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press sm:grid-cols-[1fr_16rem]"><span className="font-medium">{p.title.uz}{p.status === 'draft' && <span className="ml-2 rounded bg-mist px-2 py-0.5 text-sm font-normal text-ink">qoralama</span>}</span><span className="text-muted">{where.get(p.sectionKey ?? '') ?? 'içki sahifa'}</span></Link></li>)}</ul> : <p className="text-muted">Sahifa topilmadi.</p>)}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </>
  );
}
