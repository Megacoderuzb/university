'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { upload } from '@/components/admin/editor';
import { Check, Head } from '@/components/admin/form';
import { LangFields } from '@/components/admin/lang-fields';
import { Notice, useMe } from '@/components/admin/shell';
import { call, useData, type T4 } from '@/lib/admin';

type Post = { slug?: string; kind: string; title: T4; body: T4; cover: string | null; status: string; publishedAt: string; eventAt: string | null; featured: boolean };
// datetime-local uchun Toshkent vaqti (UTC+5, yozgi vaqt yo'q)
const toLocal = (iso: string) => new Date(+new Date(iso) + 5 * 3_600_000).toISOString().slice(0, 16);
const fromLocal = (s: string) => new Date(`${s}:00+05:00`).toISOString();

export default function EditPost() {
  const id = String(useParams().id), isNew = id === 'yangi', router = useRouter(), { me } = useMe();
  const { data, error: loadError } = useData<Post>(isNew ? null : `/admin/posts/${id}`);
  const [p, setP] = useState<Post | null>(isNew ? { kind: 'news', title: {}, body: {}, cover: null, status: 'draft', publishedAt: new Date().toISOString(), eventAt: null, featured: false } : null);
  const [msg, setMsg] = useState({ ok: false, text: '' }), [busy, setBusy] = useState(false);
  useEffect(() => { if (data) setP(data); }, [data]);
  if (!p) return <Notice text={loadError} />;
  const set = (x: Partial<Post>) => setP((o) => ({ ...o!, ...x }));
  const fail = (text: string) => setMsg({ ok: false, text });
  async function save(status: string) {
    if (!p) return;
    setBusy(true); setMsg({ ok: false, text: '' });
    const b = { kind: p.kind, title: p.title, body: p.body, cover: p.cover, status, publishedAt: p.publishedAt, eventAt: p.eventAt, featured: p.featured };
    try {
      if (isNew) { const r = await call<{ id: number }>('POST', '/admin/posts', b); router.replace(`/admin/yangiliklar/${r.id}`); }
      else { await call('PATCH', `/admin/posts/${id}`, b); set({ status }); setMsg({ ok: true, text: status === 'published' ? 'Saqlandi. Saytda bir daqiqa içida körinadi.' : 'Qoralama saqlandi.' }); }
    } catch (e) { fail((e as { fields?: Record<string, string> }).fields?.title ?? (e as Error).message); }
    setBusy(false);
  }
  return (
    <>
      <Head title={isNew ? 'Yangi xabar' : 'Xabarni tahrirlaş'} view={!isNew && data?.status === 'published' && `/news/${p.slug}`} />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_19rem]">
        <div className="min-w-0 rounded-lg bg-paper p-5 sm:p-6"><LangFields title={p.title} body={p.body} onTitle={(title) => set({ title })} onBody={(body) => set({ body })} onError={fail} /></div>
        <div className="space-y-5 rounded-lg bg-paper p-5">
          <div><label className="label" htmlFor="kind">Turi</label><select id="kind" className="field" value={p.kind} onChange={(e) => set({ kind: e.target.value })}><option value="news">Yangilik</option><option value="event">Tadbir</option><option value="announcement">E’lon</option></select></div>
          <div><label className="label" htmlFor="at">Sana (Toşkent vaqti)</label><input id="at" type="datetime-local" className="field" value={toLocal(p.publishedAt)} onChange={(e) => e.target.value && set({ publishedAt: fromLocal(e.target.value) })} /><p className="mt-1 text-sm text-muted">Kelajakdagi sana qöyilsa, xabar öşa vaqtda çiqadi.</p></div>
          <div><label className="label" htmlFor="event">Tadbir yoki himoya vaqti (ixtiyoriy)</label><input id="event" type="datetime-local" className="field" value={p.eventAt ? toLocal(p.eventAt) : ''} onChange={(e) => set({ eventAt: e.target.value ? fromLocal(e.target.value) : null })} /><p className="mt-1 text-sm text-muted">Yozilsa, boş sahifadagi “Yaqin kunlarda” taqvimiga çiqadi va vaqti ötgaç özi tuşadi.</p></div>
          <div><label className="label" htmlFor="cover">Asosiy rasm</label>{p.cover && <img src={p.cover} alt="" className="mb-2 w-full rounded-md" />}<input id="cover" type="file" accept="image/*" className="w-full text-sm" onChange={async (e) => { const f = e.target.files?.[0]; if (f) try { set({ cover: (await upload(f)).url }); } catch (x) { fail((x as Error).message); } }} />{p.cover && <button type="button" className="tlink mt-2 text-sm" onClick={() => set({ cover: null })}>Rasmni olib taşlaş</button>}</div>
          {p.kind === 'news' && <Check label="Boş sahifada körsatiş" hint="“Universitet hayoti”da rasmi bilan turadi, 3 oydan keyin özi tuşadi. Eng yangi uçta xabar belgisiz ham çiqadi." value={p.featured} onChange={(featured) => set({ featured })} />}
          <Notice ok={msg.ok} text={msg.text} />
          <button type="button" className="btn-main w-full" disabled={busy} onClick={() => save('published')}>{p.status === 'published' ? 'Saqlaş' : 'Çop etiş'}</button>
          <button type="button" className="btn-line w-full" disabled={busy} onClick={() => save('draft')}>{p.status === 'published' ? 'Saytdan olib, qoralama qiliş' : 'Qoralama saqlaş'}</button>
          {!isNew && me.role === 'admin' && <button type="button" className="min-h-11 w-full font-medium text-[#a3231f] hover:underline" onClick={async () => { if (confirm('Xabar butunlay öçirilsinmi? Uni qaytarib bölmaydi.')) try { await call('DELETE', `/admin/posts/${id}`); router.replace('/admin/yangiliklar'); } catch (x) { fail((x as Error).message); } }}>Öçiriş</button>}
        </div>
      </div>
    </>
  );
}
