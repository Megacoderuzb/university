'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search } from '@/components/admin/form';
import { Notice, Steps, when } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

type Row = { id: number; title: T4; kind: string; status: string; publishedAt: string };
const KINDS: Record<string, string> = { news: 'Yangilik', event: 'Tadbir', announcement: 'E’lon' };

export default function Posts() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1), [kind, setKind] = useState(''), [status, setStatus] = useState('');
  const { data, error } = useData<{ items: Row[]; total: number; size: number }>(`/admin/posts?page=${page}&q=${encodeURIComponent(q)}${kind && `&kind=${kind}`}${status && `&status=${status}`}`);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">Yangiliklar</h1><Link href="/admin/yangiliklar/yangi" className="btn-main">Yangi xabar</Link></div>
      <div className="mb-5 flex flex-wrap gap-3"><div className="min-w-0 flex-[1_1_16rem]"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} /></div>
        <select aria-label="Turi" className="field w-auto" value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }}><option value="">Barça turlar</option>{Object.entries(KINDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <select aria-label="Holati" className="field w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">Barça holatlar</option><option value="published">Saytda</option><option value="draft">Qoralama</option></select></div>
      <Notice text={error} />
      {data && (data.items.length ? <ul className="divide-y divide-line rounded-lg bg-paper">{data.items.map((p) => <li key={p.id}><Link href={`/admin/yangiliklar/${p.id}`} className="grid gap-x-6 gap-y-1 px-5 py-3.5 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press sm:grid-cols-[1fr_6rem_10rem]"><span className="font-medium">{p.title.uz}{p.status === 'draft' && <span className="ml-2 rounded bg-mist px-2 py-0.5 text-sm font-normal text-ink">qoralama</span>}</span><span className="text-muted">{KINDS[p.kind]}</span><span className="text-muted tabular-nums whitespace-nowrap">{when(p.publishedAt)}</span></Link></li>)}</ul> : <p className="text-muted">Xabar topilmadi.</p>)}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </>
  );
}
