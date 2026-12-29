'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Notice, Steps, when } from '@/components/admin/shell';
import { useData } from '@/lib/admin';
import { appealText } from '@/lib/appeal-text';

type R = { items: { id: string; number: number; type: 'ariza' | 'shikoyat' | 'taklif'; status: 'new'; name: string; createdAt: string; dueAt: string }[]; total: number; size: number };
const t = appealText('uz');
export default function Appeals() {
  const [status, setStatus] = useState<'open' | 'overdue' | 'closed'>('open'), [page, setPage] = useState(1);
  const { data, error } = useData<R>(`/admin/appeals?status=${status}&page=${page}`);
  const counts = useData<{ open: number; overdue: number }>('/admin/appeals/counts').data;
  const tabs = { open: `Oçiq${counts ? ` (${counts.open})` : ''}`, overdue: `Muddati ötgan${counts ? ` (${counts.overdue})` : ''}`, closed: 'Yopilgan' };
  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold">Murojaatlar</h1>
      <div className="mb-5 flex flex-wrap gap-x-8 border-b border-line">{(Object.keys(tabs) as (keyof typeof tabs)[]).map((k) => <button key={k} type="button" aria-pressed={status === k} className="tab" onClick={() => { setStatus(k); setPage(1); }}>{tabs[k]}</button>)}</div>
      <Notice text={error} />
      {data && (data.items.length ? <ul className="divide-y divide-line rounded-lg bg-paper">{data.items.map((a) => {
        const days = Math.ceil((+new Date(a.dueAt) - Date.now()) / 86_400_000);
        return <li key={a.id}><Link href={`/admin/murojaatlar/${a.id}`} className="grid gap-x-6 gap-y-1 px-5 py-3.5 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press sm:grid-cols-2 xl:grid-cols-[4rem_minmax(0,1fr)_9rem_9rem_9rem]"><span className="tabular-nums">№{a.number}</span><span className="font-medium">{a.name}</span><span>{t.types[a.type][0]}</span><span className="text-muted">{t.states[a.status]}</span>{status !== 'closed' ? <span className={days < 0 ? 'font-medium text-[#a3231f]' : days <= 3 ? 'font-medium' : 'text-muted'}>{days < 0 ? `${-days} kun kecikdi` : `${days} kun qoldi`}</span> : <span className="text-muted">{when(a.createdAt)}</span>}</Link></li>;
      })}</ul> : <p className="text-muted">Bu röyxat böş.</p>)}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </>
  );
}
