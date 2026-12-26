'use client';
import { EditLayout, Head, Num, Select, Text, Text4, useRecord } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import type { T4 } from '@/lib/admin';
import { FORMS, LEVELS } from '@/lib/admin-names';
import { dict } from '@/lib/i18n';
import { TONGUES } from '@/lib/tongues';

type Program = { code: string; level: string; form: string; name: T4; language: string | null; order: number };
export default function EditProgram() {
  const r = useRecord<Program>('/admin/programs', '/admin/dasturlar', { code: '', level: 'bachelor', form: 'day', name: {}, language: null, order: 100 }), { p, set } = r;
  if (!p) return <Notice text={r.loadError} />;
  const save = () => { const { code, level, form, name, language, order } = p; return r.save({ code, level, form, name, language, order }); };
  return (
    <>
      <Head title={r.isNew ? 'Yangi dastur' : 'Dasturni tahrirlaş'} view={!r.isNew && '/dasturlar'} />
      <EditLayout msg={r.msg} busy={r.busy} onSave={save} onDelete={!r.isNew && (() => r.remove('Dastur butunlay öçirilsinmi?'))} side={<>
        <Select label="Bosqiç" value={p.level} options={[...LEVELS]} onChange={(level) => set({ level })} />
        <Select label="Ta’lim şakli" value={p.form} options={[...FORMS]} onChange={(form) => set({ form })} />
        <Select label="Örganiladigan til" empty="Tilga boğliq emas" value={p.language ?? ''} options={TONGUES.map((t) => [t.code, dict('uz').tongue[t.code]] as const)} onChange={(v) => set({ language: v || null })} />
        <Num label="Tartib raqami" value={p.order} onChange={(order) => set({ order })} />
      </>}>
        <Text label="Dastur kodi" value={p.code} maxLength={30} onChange={(code) => set({ code })} />
        <Text4 label="Nomi" value={p.name} onChange={(name) => set({ name })} />
      </EditLayout>
    </>
  );
}
