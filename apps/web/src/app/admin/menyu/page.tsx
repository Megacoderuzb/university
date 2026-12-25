'use client';
import { useState } from 'react';
import { errorText, Head, Num, slugify, Text4 } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { call, useData, type T4 } from '@/lib/admin';

type S = { key: string; title: T4; order: number; pages: number };
export default function MenuPage() {
  const { data, error, reload } = useData<S[]>('/admin/sections'), [edit, setEdit] = useState<S | null>(null), [msg, setMsg] = useState({ ok: false, text: '' });
  const isNew = edit?.key === '';
  const run = async (f: () => Promise<unknown>) => { try { await f(); setMsg({ ok: true, text: 'Saqlandi. Saytda bir daqiqa içida körinadi.' }); setEdit(null); reload(); } catch (e) { setMsg({ ok: false, text: errorText(e) }); } };
  const open = (s: S) => { setEdit(s); setMsg({ ok: false, text: '' }); };
  const save = () => { const { key, title, order } = edit!; return run(() => (isNew ? call('POST', '/admin/sections', { key: slugify(title.uz ?? '').slice(0, 40), title, order }) : call('PATCH', `/admin/sections/${key}`, { title, order }))); };
  return (
    <div className="space-y-6">
      <Head title="Menyu bölimlari" /><p className="max-w-[70ch] text-muted">Bular saytning yuqori menyusidagi bölimlar. Bölim içidagi sahifalarni “Sahifalar”da boşqarasiz: har bir sahifada “Menyu bölimi” va tartib raqami bor.</p>
      <Notice text={error} /><Notice ok={msg.ok} text={msg.text} />
      {data && <ul className="divide-y divide-line rounded-lg bg-paper">{data.map((s) => <li key={s.key} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"><span><span className="font-medium">{s.title.uz}</span><span className="block text-sm text-muted">{s.pages} ta sahifa, tartibi {s.order}</span></span><span className="flex gap-2"><button type="button" className="btn-line" onClick={() => open(s)}>Tahrirlaş</button>{s.pages === 0 && <button type="button" className="btn-line text-[#a3231f]" onClick={() => confirm(`“${s.title.uz}” bölimi öçirilsinmi?`) && run(() => call('DELETE', `/admin/sections/${s.key}`))}>Öçiriş</button>}</span></li>)}</ul>}
      {edit ? <section className="max-w-3xl space-y-5 rounded-lg bg-paper p-5"><h2 className="text-xl font-semibold">{isNew ? 'Yangi bölim' : 'Bölimni tahrirlaş'}</h2><Text4 label="Nomi" value={edit.title} onChange={(title) => setEdit({ ...edit, title })} /><Num label="Tartib raqami" value={edit.order} onChange={(order) => setEdit({ ...edit, order })} /><div className="flex gap-3"><button type="button" className="btn-main" onClick={save}>Saqlaş</button><button type="button" className="btn-line" onClick={() => setEdit(null)}>Bekor qiliş</button></div></section>
        : <button type="button" className="btn-main" onClick={() => open({ key: '', title: {}, order: data?.length ?? 0, pages: 0 })}>Yangi bölim</button>}
    </div>
  );
}
