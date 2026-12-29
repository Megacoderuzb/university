'use client';
import { useState } from 'react';
import { upload } from '@/components/admin/editor';
import { Drop, EditLayout, errorText, Head, ImageField, LangTabs, Num, RowTools, Select, slugify, Text, useRecord } from '@/components/admin/form';
import { LangFields } from '@/components/admin/lang-fields';
import { Notice } from '@/components/admin/shell';
import { sectionNames, useData, type Section, type T4 } from '@/lib/admin';
import type { Locale } from '@/lib/i18n';

type Doc = { title: T4; url: string };
type Card = { name: T4; role: T4; note: T4; photo: string | null; href: string | null };
type Page = { slug: string; sectionKey: string | null; parentId: number | null; externalUrl: string | null; title: T4; body: T4; image: string | null; documents: Doc[]; staff: Card[]; order: number; status: string };
export default function EditPage() {
  const r = useRecord<Page>('/admin/pages', '/admin/sahifalar', { slug: '', sectionKey: null, parentId: null, externalUrl: null, title: {}, body: {}, image: null, documents: [], staff: [], order: 100, status: 'draft' }), { p, set } = r;
  const secs = useData<{ sections: Section[] }>('/admin/pages').data?.sections ?? [], all = useData<{ id: number; title: T4 }[]>('/admin/pages/options').data ?? [];
  const [l, setL] = useState<Locale>('uz'), [link, setLink] = useState(''), [busy, setBusy] = useState(false);
  if (!p) return <Notice text={r.loadError} />;
  const doc = (i: number, x: Partial<Doc>) => set({ documents: p.documents.map((y, j) => (j === i ? { ...y, ...x } : y)) });
  const card = (i: number, x: Partial<Card>) => set({ staff: p.staff.map((y, j) => (j === i ? { ...y, ...x } : y)) });
  const addDocs = async (files: File[]) => {
    setBusy(true);
    const added: Doc[] = [];
    try { for (const f of files) added.push({ title: { uz: f.name.replace(/\.\w+$/, '') }, url: (await upload(f)).url }); } catch (x) { r.fail(errorText(x)); }
    if (added.length) set({ documents: [...p.documents, ...added] });
    setBusy(false);
  };
  const save = () => {
    const { sectionKey, parentId, externalUrl, title, body, image, documents, staff, order, status } = p, slug = p.slug || slugify(title.uz ?? '');
    set({ slug });
    return r.save({ slug, sectionKey, parentId, externalUrl: externalUrl || null, title, body, image, documents, staff: staff.map((s) => ({ ...s, href: s.href || null })), order, status });
  };
  return (
    <>
      <Head title={r.isNew ? 'Yangi sahifa' : 'Sahifani tahrirlaş'} view={!r.isNew && p.status === 'published' && (p.externalUrl || `/${p.slug}`)} />
      <EditLayout msg={r.msg} busy={r.busy} onSave={save} onDelete={!r.isNew && (() => r.remove('Sahifa butunlay öçirilsinmi?'))} side={<>
        <Select label="Holati" value={p.status} options={[['published', 'Saytda'], ['draft', 'Qoralama']]} onChange={(status) => set({ status })} />
        <Text label="Manzil" value={p.slug} onChange={(slug) => set({ slug })} hint={p.slug ? `/${p.slug}` : 'Böş qoldirsangiz, sarlavhadan yasaladi.'} />
        <Select label="Menyudagi joyi" empty="Menyuda körinmaydi" value={p.sectionKey ?? ''} options={sectionNames(secs)} onChange={(v) => set({ sectionKey: v || null })} />
        <Select label="Ota sahifa" empty="Yöq" value={String(p.parentId ?? '')} options={all.filter((x) => String(x.id) !== r.id).map((x) => [String(x.id), x.title.uz ?? `№${x.id}`] as const)} onChange={(v) => set({ parentId: Number(v) || null })} />
        <Num label="Tartib raqami" value={p.order} onChange={(order) => set({ order })} hint="Kiçik raqam yuqorida turadi." />
        <Text label="Boşqa manzilga yönaltiriş (ixtiyoriy)" placeholder="https://…" value={p.externalUrl ?? ''} onChange={(externalUrl) => set({ externalUrl })} />
        <ImageField label="Sahifa tepasidagi surat (ixtiyoriy)" value={p.image} onChange={(image) => set({ image })} onError={r.fail} />
        <p className="text-sm text-muted">Böş qoldirilsa, mavzuga mos tayyor surat çiqadi. Tayyor suratlar “Sayt suratlari” bölimida almaştiriladi.</p>
      </>}>
        <LangFields title={p.title} body={p.body} onTitle={(title) => set({ title })} onBody={(body) => set({ body })} onError={r.fail} />
        <section className="space-y-4 border-t border-line pt-6"><h2 className="text-xl font-semibold">Hujjatlar va xodimlar kartalari</h2><p className="text-muted">Nomlar qaysi tilda yozilişini tanlang.</p><LangTabs l={l} set={setL} />
          <h3 className="pt-2 font-semibold">Hujjatlar</h3>
          <ul className="space-y-2">{p.documents.map((x, i) => <li key={i} data-row className="flex flex-wrap items-center gap-2"><input aria-label={`Hujjat ${i + 1} nomi`} placeholder={x.title.uz} className="field w-auto min-w-0 flex-[1_1_14rem]" value={x.title[l] ?? ''} onChange={(e) => doc(i, { title: { ...x.title, [l]: e.target.value } })} /><a className="tlink" href={x.url} target="_blank" rel="noopener noreferrer">Oçiş</a><RowTools list={p.documents} i={i} name="Hujjat" set={(documents) => set({ documents })} /></li>)}</ul>
          <Drop label="Hujjat yuklaş" hint="PDF, DOCX, XLSX yoki PPTX. Bir neçtasini birdan taşlaş mumkin." accept=".pdf,.docx,.xlsx,.pptx" multiple busy={busy} onFiles={addDocs} />
          <div className="flex items-end gap-2"><div className="flex-1"><Text label="Yoki havola qöşiş" placeholder="https://…" value={link} onChange={setLink} /></div><button type="button" className="btn-line" disabled={!/^https:\/\/./.test(link)} onClick={() => { set({ documents: [...p.documents, { title: { uz: decodeURIComponent(link.split('/').pop() || 'Hujjat').replace(/\.\w+$/, '') }, url: link }] }); setLink(''); }}>Qöşiş</button></div>
          <h3 className="pt-2 font-semibold">Xodimlar kartalari</h3><p className="text-sm text-muted">Masalan, rektorat yoki bölim rahbariyati uçun.</p>
          <ul className="space-y-4">{p.staff.map((x, i) => <li key={i} data-row className="space-y-4 rounded-md border border-line p-4"><div className="flex flex-wrap items-center gap-x-3"><p className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-medium">{x.name.uz || 'Yangi karta'}</p><span className="ml-auto"><RowTools list={p.staff} i={i} name="Karta" set={(staff) => set({ staff })} /></span></div>
            <div className="grid gap-4 sm:grid-cols-2"><Text label="Ism, familiya" value={x.name[l] ?? ''} onChange={(v) => card(i, { name: { ...x.name, [l]: v } })} /><Text label="Lavozimi" value={x.role[l] ?? ''} onChange={(v) => card(i, { role: { ...x.role, [l]: v } })} />
              <Text label="Izoh (telefon, qabul vaqti)" value={x.note[l] ?? ''} onChange={(v) => card(i, { note: { ...x.note, [l]: v } })} /><Text label="Havola (ixtiyoriy)" placeholder="/teacher/… yoki https://…" value={x.href ?? ''} onChange={(href) => card(i, { href })} />
              <ImageField label="Fotosurat" value={x.photo} onChange={(photo) => card(i, { photo })} onError={r.fail} /></div></li>)}</ul>
          <button type="button" className="btn-line" onClick={() => set({ staff: [...p.staff, { name: {}, role: {}, note: {}, photo: null, href: null }] })}>Karta qöşiş</button>
        </section>
      </EditLayout>
    </>
  );
}
