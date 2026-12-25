'use client';
import { EditLayout, Head, ImageField, Num, slugify, StaffList, Text, useRecord } from '@/components/admin/form';
import { LangFields } from '@/components/admin/lang-fields';
import { Notice } from '@/components/admin/shell';
import type { T4 } from '@/lib/admin';

type Faculty = { slug: string; name: T4; body: T4; image: string | null; order: number; staff?: { id: number; name: string; position: string }[] };
export default function EditFaculty() {
  const r = useRecord<Faculty>('/admin/faculties', '/admin/fakultetlar', { slug: '', name: {}, body: {}, image: null, order: 100 }), { p, set } = r;
  if (!p) return <Notice text={r.loadError} />;
  const save = () => { const slug = p.slug || slugify(p.name.uz ?? ''); set({ slug }); return r.save({ slug, name: p.name, body: p.body, image: p.image, order: p.order }); };
  return (
    <>
      <Head title={r.isNew ? 'Yangi fakultet' : 'Fakultetni tahrirlaş'} view={!r.isNew && `/faculty/${p.slug}`} />
      <EditLayout msg={r.msg} busy={r.busy} onSave={save} onDelete={!r.isNew && (() => r.remove('Fakultet butunlay öçirilsinmi?'))} side={<>
        <Text label="Manzil" value={p.slug} onChange={(slug) => set({ slug })} hint={p.slug ? `/faculty/${p.slug}` : 'Böş qoldirsangiz, nomidan yasaladi.'} />
        <Num label="Tartib raqami" value={p.order} onChange={(order) => set({ order })} hint="Kiçik raqam yuqorida turadi." />
        <ImageField label="Rasm" value={p.image} onChange={(image) => set({ image })} onError={r.fail} />
      </>}>
        <LangFields titleLabel="Nomi" bodyLabel="Fakultet haqida" title={p.name} body={p.body} onTitle={(name) => set({ name })} onBody={(body) => set({ body })} onError={r.fail} />
        {!r.isNew && <StaffList staff={p.staff ?? []} add={`/admin/xodimlar/yangi?unit=faculty-${r.id}`} />}
      </EditLayout>
    </>
  );
}
