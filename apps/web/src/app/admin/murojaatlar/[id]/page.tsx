'use client';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { sure } from '@/components/admin/dialog';
import { Notice, when } from '@/components/admin/shell';
import { call, useData } from '@/lib/admin';
import { appealText, type AppealText } from '@/lib/appeal-text';

type A = { number: number; type: keyof AppealText['types']; addressee: keyof AppealText['tos']; status: keyof AppealText['states']; createdAt: string; dueAt: string; name: string; address: string; phone: string; email: string | null; text: string; answer: string | null };
const t = appealText('uz');
export default function Appeal() {
  const id = String(useParams().id), { data: a, error, reload } = useData<A>(`/admin/appeals/${id}`);
  const [answer, setAnswer] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  if (!a) return <Notice text={error} />;
  const open = !['answered', 'rejected'].includes(a.status);
  const act = async (status: string) => { setBusy(true); setMsg(''); try { await call('PATCH', `/admin/appeals/${id}`, { status, ...(answer && { answer }) }); reload(); } catch (e) { const f = (e as { fields?: Record<string, string> }).fields; setMsg(f?.answer ?? (e as Error).message); } setBusy(false); };
  const rows: [string, string][] = [['Holati', t.states[a.status]], [t.type, t.types[a.type][0]!], [t.to, t.tos[a.addressee]], [t.name, a.name], [t.address, a.address], [t.phone, a.phone], ['Email', a.email ?? 'körsatilmagan'], ['Yuborilgan sana', when(a.createdAt)], [t.due, when(a.dueAt)]];
  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-3xl font-semibold">Murojaat №{a.number}</h1>
      <div className="space-y-7 rounded-lg bg-paper p-6">
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-[13rem_1fr]">{rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="mb-2 font-medium sm:mb-0">{v}</dd></div>)}</dl>
        <section><h2 className="mb-2 text-xl font-semibold">{t.text}</h2><p className="leading-relaxed break-words whitespace-pre-line">{a.text}</p></section>
        {a.answer && <section><h2 className="mb-2 text-xl font-semibold">{t.answer}</h2><p className="leading-relaxed whitespace-pre-line">{a.answer}</p></section>}
        {open && <section className="space-y-4 border-t border-line pt-6">
          <div><label htmlFor="ans" className="label">Javob yoki körmasdan qoldiriş sababi</label><textarea id="ans" rows={7} className="field" value={answer} onChange={(e) => setAnswer(e.target.value)} /></div>
          <Notice text={msg} />
          <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} className="btn-main" onClick={async () => { if (await sure('Javob yuborilsinmi?', 'Yuboriş', 'Yuborilgandan keyin özgartirib bölmaydi.', false)) await act('answered'); }}>Javob beriş</button>
            {a.status === 'new' && <button type="button" disabled={busy} className="btn-line" onClick={() => act('in_review')}>Körib çiqişga oliş</button>}
            {a.type !== 'taklif' && a.status !== 'extended' && <button type="button" disabled={busy} className="btn-line" onClick={() => act('extended')}>Muddatni 30 kungaça uzaytiriş</button>}
            <button type="button" disabled={busy} className="btn-line" onClick={async () => { if (await sure('Murojaat körmasdan qoldirilsinmi?', 'Körmasdan qoldiriş', 'Yozgan sababingizni ariza egasi köradi.')) await act('rejected'); }}>Körmasdan qoldiriş</button></div>
        </section>}
      </div>
    </div>
  );
}
