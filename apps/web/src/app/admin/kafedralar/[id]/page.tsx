'use client';
import { EditLayout, Head, Num, Select, slugify, StaffList, Text, useRecord } from '@/components/admin/form';
import { LangFields } from '@/components/admin/lang-fields';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

type Chair = { slug: string; name: T4; body: T4; facultyId: number | null; order: number; staff?: { id: number; name: string; position: string }[] };
export default function EditChair() {
  const r = useRecord<Chair>('/admin/chairs', '/admin/kafedralar', { slug: '', name: {}, body: {}, facultyId: null, order: 100 }), { p, set } = r;
  const fs = useData<{ id: number; name: T4 }[]>('/admin/faculties').data ?? [];
  if (!p) return <Notice text={r.loadError} />;
  const save = () => { const slug = p.slug || slugify(p.name.uz ?? ''); set({ slug }); return r.save({ slug, name: p.name, body: p.body, facultyId: p.facultyId, order: p.order }); };
  return (
    <>
      <Head title={r.isNew ? 'Yangi kafedra' : 'Kafedrani tahrirlaş'} view={!r.isNew && `/chair/${p.slug}`} />
      <EditLayout msg={r.msg} busy={r.busy} onSave={save} onDelete={!r.isNew && (() => r.remove('Kafedra butunlay öçirilsinmi?'))} side={<>
        <Select label="Fakultet" empty="Fakultetsiz" value={String(p.facultyId ?? '')} options={fs.map((f) => [String(f.id), f.name.uz ?? ''] as const)} onChange={(v) => set({ facultyId: Number(v) || null })} />
        <Text label="Manzil" value={p.slug} onChange={(slug) => set({ slug })} hint={p.slug ? `/chair/${p.slug}` : 'Böş qoldirsangiz, nomidan yasaladi.'} />
        <Num label="Tartib raqami" value={p.order} onChange={(order) => set({ order })} hint="Kiçik raqam yuqorida turadi." />
      </>}>
        <LangFields titleLabel="Nomi" bodyLabel="Kafedra haqida" title={p.name} body={p.body} onTitle={(name) => set({ name })} onBody={(body) => set({ body })} onError={r.fail} />
        {!r.isNew && <StaffList staff={p.staff ?? []} add={`/admin/xodimlar/yangi?unit=chair-${r.id}`} />}
      </EditLayout>
    </>
  );
}
