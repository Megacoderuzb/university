'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Draft, Search, Thumb } from '@/components/admin/form';
import { Notice, Steps, when } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

type Row = { id: number; title: T4; kind: string; status: string; publishedAt: string; cover: string | null; eventAt: string | null; featured: boolean };
const KINDS: Record<string, string> = { news: 'Yangilik', event: 'Tadbir', announcement: 'E’lon', statement: 'Rasmiy munosabat' };

export default function Posts() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1), [kind, setKind] = useState(''), [status, setStatus] = useState(useSearchParams().get('status') ?? '');
  const { data, error } = useData<{ items: Row[]; total: number; size: number }>(`/admin/posts?page=${page}&q=${encodeURIComponent(q)}${kind && `&kind=${kind}`}${status && `&status=${status}`}`);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">Yangiliklar</h1><Link href="/admin/yangiliklar/yangi" className="btn-main">Yangi xabar</Link></div>
      <div className="mb-5 flex flex-wrap gap-3"><div className="min-w-0 flex-[1_1_16rem]"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} /></div>
        <select aria-label="Turi" className="field w-auto" value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }}><option value="">Barça turlar</option>{Object.entries(KINDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <select aria-label="Holati" className="field w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">Barça holatlar</option><option value="published">Saytda</option><option value="draft">Qoralama</option></select></div>
      <Notice text={error} />
      {data && (data.items.length ? <ul className="divide-y divide-line rounded-lg bg-paper">{data.items.map((p) => (
        <li key={p.id}><Link href={`/admin/yangiliklar/${p.id}`} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press lg:grid-cols-[4.5rem_minmax(0,1fr)_9.5rem_9rem]">
          <Thumb src={p.cover} />
          <span className="min-w-0"><span className="mr-2 leading-snug font-medium">{p.title.uz}</span>{p.status === 'draft' && <Draft />}{(p.eventAt || p.featured) && <span className="block text-sm text-muted">{[p.eventAt && `Vaqti: ${when(p.eventAt)}`, p.featured && 'boş sahifada'].filter(Boolean).join(', ')}</span>}</span>
          <span className="text-muted max-lg:col-start-2">{KINDS[p.kind]}<span className="lg:hidden">, {when(p.publishedAt)}</span></span><span className="text-muted tabular-nums whitespace-nowrap max-lg:hidden">{when(p.publishedAt)}</span>
        </Link></li>
      ))}</ul> : <p className="text-muted">Xabar topilmadi.</p>)}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </>
  );
}
