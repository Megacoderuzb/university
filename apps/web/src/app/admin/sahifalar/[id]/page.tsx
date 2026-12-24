'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { upload } from '@/components/admin/editor';
import { LangFields } from '@/components/admin/lang-fields';
import { Notice } from '@/components/admin/shell';
import { call, useData, type T4 } from '@/lib/admin';

type Page = { slug: string; sectionKey: string | null; parentId: number | null; externalUrl: string | null; title: T4; body: T4; documents: { title: T4; url: string }[]; order: number; status: string };
export default function EditPage() {
  const id = String(useParams().id), isNew = id === 'yangi', router = useRouter();
  const { data, error: loadError } = useData<Page>(isNew ? null : `/admin/pages/${id}`);
  const secs = useData<{ sections: { key: string; title: T4 }[] }>('/admin/pages').data?.sections ?? [];
  const [p, setP] = useState<Page | null>(isNew ? { slug: '', sectionKey: null, parentId: null, externalUrl: null, title: {}, body: {}, documents: [], order: 100, status: 'draft' } : null);
  const [msg, setMsg] = useState({ ok: false, text: '' }), [busy, setBusy] = useState(false);
  useEffect(() => { if (data) setP(data); }, [data]);
  if (!p) return <Notice text={loadError} />;
  const set = (x: Partial<Page>) => setP((o) => ({ ...o!, ...x }));
  const fail = (text: string) => setMsg({ ok: false, text });
  async function save() {
    if (!p) return;
    setBusy(true); setMsg({ ok: false, text: '' });
    const { slug, sectionKey, parentId, externalUrl, title, body, documents, order, status } = p;
    try {
      const b = { slug, sectionKey, parentId, externalUrl: externalUrl || null, title, body, documents, order, status };
      if (isNew) { const r = await call<{ id: number }>('POST', '/admin/pages', b); router.replace(`/admin/sahifalar/${r.id}`); }
      else { await call('PATCH', `/admin/pages/${id}`, b); setMsg({ ok: true, text: 'Saqlandi. Saytda bir daqiqa içida körinadi.' }); }
    } catch (e) { const f = (e as { fields?: Record<string, string> }).fields; fail(f && Object.values(f)[0] ? Object.values(f).join('. ') : (e as Error).message); }
    setBusy(false);
  }
  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold">{isNew ? 'Yangi sahifa' : 'Sahifani tahrirlaş'}</h1>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_19rem]">
        <div className="min-w-0 space-y-8 rounded-lg bg-paper p-5 sm:p-6">
          <LangFields title={p.title} body={p.body} onTitle={(title) => set({ title })} onBody={(body) => set({ body })} onError={fail} />
          <section>
            <h2 className="mb-3 text-xl font-semibold">Hujjatlar</h2>
            <ul className="space-y-2">{p.documents.map((x, i) => <li key={x.url + i} className="flex items-center gap-2"><input aria-label="Hujjat nomi" className="field" value={x.title.uz ?? ''} onChange={(e) => set({ documents: p.documents.map((y, j) => (j === i ? { ...y, title: { ...y.title, uz: e.target.value } } : y)) })} /><a className="tlink shrink-0" href={x.url} target="_blank" rel="noopener noreferrer">Oçiş</a><button type="button" className="min-h-11 shrink-0 px-2 text-[#a3231f] hover:underline" onClick={() => set({ documents: p.documents.filter((_, j) => j !== i) })}>Olib taşlaş</button></li>)}</ul>
            <label className="label mt-4" htmlFor="doc">Hujjat qöşiş (PDF, DOCX, XLSX, PPTX)</label><input id="doc" type="file" accept=".pdf,.docx,.xlsx,.pptx" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { const m = await upload(f); setP((o) => ({ ...o!, documents: [...o!.documents, { title: { uz: f.name.replace(/\.\w+$/, '') }, url: m.url }] })); } catch (x) { fail((x as Error).message); } }} />
          </section>
        </div>
        <div className="space-y-5 rounded-lg bg-paper p-5">
          <div><label className="label" htmlFor="slug">Manzil</label><input id="slug" className="field" value={p.slug} onChange={(e) => set({ slug: e.target.value })} /><p className="mt-1 text-sm text-muted">uzswlu.uz/{p.slug || '…'}</p></div>
          <div><label className="label" htmlFor="sec">Menyu bölimi</label><select id="sec" className="field" value={p.sectionKey ?? ''} onChange={(e) => set({ sectionKey: e.target.value || null })}><option value="">Menyuda körinmaydi</option>{secs.map((s) => <option key={s.key} value={s.key}>{s.title.uz}</option>)}</select></div>
          <div><label className="label" htmlFor="ord">Tartib raqami</label><input id="ord" type="number" min={0} className="field" value={p.order} onChange={(e) => set({ order: Number(e.target.value) || 0 })} /></div>
          <div><label className="label" htmlFor="ext">Boşqa manzilga yönaltiriş (ixtiyoriy)</label><input id="ext" className="field" placeholder="https://…" value={p.externalUrl ?? ''} onChange={(e) => set({ externalUrl: e.target.value })} /></div>
          <div><label className="label" htmlFor="st">Holati</label><select id="st" className="field" value={p.status} onChange={(e) => set({ status: e.target.value })}><option value="published">Saytda</option><option value="draft">Qoralama</option></select></div>
          <Notice ok={msg.ok} text={msg.text} /><button type="button" className="btn-main w-full" disabled={busy} onClick={save}>Saqlaş</button>
        </div>
      </div>
    </>
  );
}
