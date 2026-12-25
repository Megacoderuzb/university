'use client';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { RichText } from '@/components/admin/editor';
import { EditLayout, Head, ImageField, LangTabs, RowTools, Select, Text, useRecord } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';
import { LOCALE_NAME, type Locale } from '@/lib/i18n';

type Pos = { type: string; unitId: number; position: string; order: number };
type Person = { name: string; photo: string | null; email: string | null; phone: string | null; bio: T4; positions: Pos[] };
type Unit = { id: number; name: T4 };
export default function EditPerson() {
  const from = useSearchParams().get('unit')?.match(/^(faculty|chair)-(\d+)$/);
  const r = useRecord<Person>('/admin/people', '/admin/xodimlar', { name: '', photo: null, email: null, phone: null, bio: {}, positions: from ? [{ type: from[1]!, unitId: Number(from[2]), position: '', order: 100 }] : [] });
  const fs = useData<Unit[]>('/admin/faculties').data, cs = useData<Unit[]>('/admin/chairs').data, [l, setL] = useState<Locale>('uz');
  const { p, set } = r;
  if (!p) return <Notice text={r.loadError} />;
  const setPos = (i: number, x: Partial<Pos>) => set({ positions: p.positions.map((y, j) => (j === i ? { ...y, ...x } : y)) });
  const units = [...(fs ?? []).map((u) => [`faculty-${u.id}`, `Fakultet: ${u.name.uz}`] as const), ...(cs ?? []).map((u) => [`chair-${u.id}`, `Kafedra: ${u.name.uz}`] as const)];
  function save() {
    const { name, photo, email, phone, bio, positions } = p!;
    if (positions.some((x) => !x.unitId)) return r.fail('Lavozim uçun fakultet yoki kafedrani tanlang');
    return r.save({ name, photo, email, phone, bio, positions });
  }
  return (
    <>
      <Head title={r.isNew ? 'Yangi xodim' : 'Xodimni tahrirlaş'} view={!r.isNew && `/teacher/${r.id}`} />
      <EditLayout msg={r.msg} busy={r.busy} onSave={save} onDelete={!r.isNew && (() => r.remove('Xodim butunlay öçirilsinmi?'))} side={<>
        <ImageField label="Fotosurat" value={p.photo} onChange={(photo) => set({ photo })} onError={r.fail} />
        <Text label="Elektron poçta" type="email" value={p.email ?? ''} onChange={(email) => set({ email })} />
        <Text label="Telefon" type="tel" placeholder="+998 71 230 00 00" value={p.phone ?? ''} onChange={(phone) => set({ phone })} hint="Email va telefon saytda hammaga körinadi." />
      </>}>
        <Text label="Familiya, ism, şarif" value={p.name} maxLength={200} onChange={(name) => set({ name })} />
        <section><h2 className="mb-3 text-xl font-semibold">Lavozimlari</h2>
          <ul className="space-y-4">{p.positions.map((x, i) => <li key={i} data-row className="rounded-md border border-line p-4"><div className="grid gap-4 sm:grid-cols-2">
            <Select label="Fakultet yoki kafedra" empty="Tanlang" value={x.unitId ? `${x.type}-${x.unitId}` : ''} options={units} onChange={(v) => { const [type, uid] = v.split('-'); setPos(i, { type: type || 'chair', unitId: Number(uid) || 0 }); }} />
            <Text label="Lavozimi" placeholder="Masalan: dotsent" value={x.position} maxLength={300} onChange={(position) => setPos(i, { position })} />
            <Text label="Röyxatdagi tartibi" type="number" min={0} value={String(x.order)} hint="Kiçik raqam yuqorida turadi." onChange={(v) => setPos(i, { order: Math.max(0, Math.trunc(Number(v)) || 0) })} />
            <div className="self-end justify-self-end"><RowTools list={p.positions} i={i} name="Lavozim" set={(positions) => set({ positions })} /></div></div></li>)}</ul>
          <button type="button" className="btn-line mt-4" onClick={() => set({ positions: [...p.positions, { type: 'chair', unitId: 0, position: '', order: 100 }] })}>Lavozim qöşiş</button>
        </section>
        <section className="space-y-4"><h2 className="text-xl font-semibold">Maʼlumot</h2><p className="text-muted">Tarjimai hol, ilmiy işlar, qabul vaqti.</p><LangTabs l={l} set={setL} filled={p.bio} />
          <RichText key={l} label={`Maʼlumot, ${LOCALE_NAME[l]}`} value={p.bio[l] ?? ''} onChange={(h) => set({ bio: { ...p.bio, [l]: h } })} onError={r.fail} /></section>
      </EditLayout>
    </>
  );
}
