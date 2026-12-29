'use client';
import { Check, EditLayout, Head, ImageField, Select, useRecord } from '@/components/admin/form';
import { LangFields } from '@/components/admin/lang-fields';
import { Notice } from '@/components/admin/shell';
import type { T4 } from '@/lib/admin';

type Post = { slug?: string; kind: string; title: T4; body: T4; cover: string | null; status: string; publishedAt: string; eventAt: string | null; featured: boolean };
// datetime-local uchun Toshkent vaqti (UTC+5, yozgi vaqt yo'q)
const toLocal = (iso: string) => new Date(+new Date(iso) + 5 * 3_600_000).toISOString().slice(0, 16);
const fromLocal = (s: string) => new Date(`${s}:00+05:00`).toISOString();

export default function EditPost() {
  const r = useRecord<Post>('/admin/posts', '/admin/yangiliklar', { kind: 'news', title: {}, body: {}, cover: null, status: 'draft', publishedAt: new Date().toISOString(), eventAt: null, featured: false }), { p, set } = r;
  if (!p) return <Notice text={r.loadError} />;
  const save = (status: string) => {
    const { kind, title, body, cover, publishedAt, eventAt, featured } = p;
    return r.save({ kind, title, body, cover, status, publishedAt, eventAt, featured }, { status }, status === 'draft' ? 'Qoralama saqlandi.' : undefined);
  };
  const live = p.status === 'published';
  return (
    <>
      <Head title={r.isNew ? 'Yangi xabar' : 'Xabarni tahrirlaş'} view={!r.isNew && live && `/news/${p.slug}`} />
      <EditLayout msg={r.msg} busy={r.busy} onDelete={!r.isNew && (() => r.remove('Xabar butunlay öçirilsinmi?'))}
        actions={<><button type="button" className="btn-main" disabled={r.busy} onClick={() => save('published')}>{live ? 'Saqlaş' : 'Çop etiş'}</button><button type="button" className="btn-line" disabled={r.busy} onClick={() => save('draft')}>{live ? 'Saytdan oliş' : 'Qoralama saqlaş'}</button></>}
        side={<>
          <Select label="Turi" value={p.kind} options={[['news', 'Yangilik'], ['event', 'Tadbir'], ['announcement', 'E’lon'], ['statement', 'Rasmiy munosabat']]} onChange={(kind) => set({ kind })} />
          <ImageField label="Asosiy rasm" value={p.cover} onChange={(cover) => set({ cover })} onError={r.fail} />
          <div><label className="label" htmlFor="at">Sana (Toşkent vaqti)</label><input id="at" type="datetime-local" className="field" value={toLocal(p.publishedAt)} onChange={(e) => e.target.value && set({ publishedAt: fromLocal(e.target.value) })} /><p className="mt-1 text-sm text-muted">Kelajakdagi sana qöyilsa, xabar öşa vaqtda çiqadi.</p></div>
          <div><label className="label" htmlFor="event">Tadbir yoki himoya vaqti (ixtiyoriy)</label><input id="event" type="datetime-local" className="field" value={p.eventAt ? toLocal(p.eventAt) : ''} onChange={(e) => set({ eventAt: e.target.value ? fromLocal(e.target.value) : null })} /><p className="mt-1 text-sm text-muted">Yozilsa, boş sahifadagi “Yaqin kunlarda” taqvimiga çiqadi va vaqti ötgaç özi tuşadi.</p></div>
          {p.kind === 'news' && <Check label="Boş sahifada körsatiş" hint="“Universitet hayoti”da rasmi bilan turadi, 3 oydan keyin özi tuşadi. Eng yangi uçta xabar belgisiz ham çiqadi." value={p.featured} onChange={(featured) => set({ featured })} />}
        </>}>
        <LangFields title={p.title} body={p.body} onTitle={(title) => set({ title })} onBody={(body) => set({ body })} onError={r.fail} />
      </EditLayout>
    </>
  );
}
