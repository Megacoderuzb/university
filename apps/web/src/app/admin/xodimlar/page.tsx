'use client';
import { useState } from 'react';
import { Head, Rows, Search } from '@/components/admin/form';
import { Notice, Steps } from '@/components/admin/shell';
import { Face } from '@/components/ui';
import { useData } from '@/lib/admin';

type R = { items: { id: number; name: string; photo: string | null; position: string; unit: string }[]; total: number; size: number };
export default function People() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1);
  const { data, error } = useData<R>(`/admin/people?page=${page}&q=${encodeURIComponent(q)}`);
  return (
    <>
      <Head title="Xodimlar" add={{ to: '/admin/xodimlar/yangi', name: 'Yangi xodim' }} />
      <div className="mb-5"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} /></div>
      <Notice text={error} />
      {data && <Rows none={q ? 'Xodim topilmadi.' : 'Hozirça xodim yöq. “Yangi xodim” tugmasi bilan qöşing.'} items={data.items.map((p) => ({ key: p.id, to: `/admin/xodimlar/${p.id}`, main: <><Face src={p.photo} name={p.name} sizes="64px" className="size-16" /><span className="min-w-0">{p.name}</span></>, cells: [p.position, p.unit] }))} />}
      {data && <Steps page={page} total={data.total} size={data.size} go={setPage} />}
    </>
  );
}
