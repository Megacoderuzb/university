'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Notice, Steps, when } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

type Row = { id: number; title: T4; kind: string; status: string; publishedAt: string };
const KINDS: Record<string, string> = { news: 'Yangilik', event: 'Tadbir', announcement: 'E’lon' };

export default function Posts() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1);
  const { data, error } = useData<{ items: Row[]; total: number; size: number }>(`/admin/posts?page=${page}&q=${encodeURIComponent(q)}`);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">Yangiliklar</h1><Link href="/admin/yangiliklar/yangi" className="btn-main">Yangi xabar</Link></div>
      <input type="search" aria-label="Qidiruv" placeholder="Qidiruv" className="field mb-5 max-w-sm" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      <Notice text={error} />
      {data && (data.items.length ? <ul className="divide-y divide-line rounded-lg bg-paper">{data.items.map((p) => <li key={p.id}><Link href={`/admin/yangiliklar/${p.id}`} className="grid gap-x-6 gap-y-1 px-5 py-3.5 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press sm:grid-cols-[1fr_6rem_10rem]"><span className="font-medium">{p.title.uz}{p.status === 'draft' && <span className="ml-2 rounded bg-mist px-2 py-0.5 text-sm font-normal text-ink">qoralama</span>}</span><span className="text-muted">{KINDS[p.kind]}</span><span className="text-muted tabular-nums whitespace-nowrap">{when(p.publishedAt)}</span></Link></li>)}</ul> : <p className="text-muted">Xabar topilmadi.</p>)}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </>
  );
}
