'use client';
import { useState } from 'react';
import { sure } from '@/components/admin/dialog';
import { Check, errorText, Head, Num, Select, slugify, Text4 } from '@/components/admin/form';
import { Notice } from '@/components/admin/shell';
import { call, useData, type Section } from '@/lib/admin';

type S = Section & { pages: number };
const EMPTY = { ok: false, text: '' };

export default function MenuPage() {
  const { data, error, reload } = useData<S[]>('/admin/sections'), [edit, setEdit] = useState<S | null>(null), [msg, setMsg] = useState(EMPTY);
  // Forma tahrirlanayotgan qatorning o'rnida ochiladi: ota bo'lim almashtirilsa ham joyidan siljimaydi
  const [at, setAt] = useState('');
  const all = data ?? [], top = all.filter((s) => !s.parentKey), groupsOf = (key: string) => all.filter((g) => g.parentKey === key);
  const open = (s: S) => { setEdit(s); setAt(s.key || `+${s.parentKey ?? ''}`); setMsg(EMPTY); };
  const add = (parentKey: string | null) => open({ key: '', parentKey, title: {}, order: (parentKey ? groupsOf(parentKey) : top).length, hidden: false, pages: 0 });
  const run = async (f: () => Promise<unknown>) => { try { await f(); setMsg({ ok: true, text: 'Saqlandi. Saytda bir daqiqa içida körinadi.' }); setEdit(null); setAt(''); reload(); } catch (e) { setMsg({ ok: false, text: errorText(e) }); } };
  const save = () => {
    const { key, parentKey, title, order, hidden } = edit!, body = { parentKey, title, order, hidden };
    return run(() => (key ? call('PATCH', `/admin/sections/${key}`, body) : call('POST', '/admin/sections', { key: slugify(title.uz ?? '').slice(0, 40), ...body })));
  };

  const form = edit && (
    <section className="space-y-5 bg-mist p-5">
      <h2 className="text-lg font-semibold">{edit.key ? 'Tahrirlaş' : edit.parentKey ? 'Yangi guruh' : 'Yangi bölim'}</h2>
      <Text4 label="Nomi" value={edit.title} onChange={(title) => setEdit({ ...edit, title })} />
      <div className="grid gap-4 sm:grid-cols-2">
        {!(edit.key && groupsOf(edit.key).length) && <Select label="Qayerda turadi" empty="Yuqori qatorda, alohida bölim" value={edit.parentKey ?? ''} options={top.filter((s) => s.key !== edit.key).map((s) => [s.key, `“${s.title.uz}” içida, guruh`] as const)} onChange={(v) => setEdit({ ...edit, parentKey: v || null })} />}
        <Num label="Tartib raqami" hint="Kiçik raqam oldinda turadi." value={edit.order} onChange={(order) => setEdit({ ...edit, order })} />
      </div>
      <Check label="Menyuda körsatmaslik" hint="Sahifalari saytda qoladi va qidiruvda topiladi, faqat menyuga çiqmaydi." value={edit.hidden} onChange={(hidden) => setEdit({ ...edit, hidden })} />
      <Notice text={msg.ok ? '' : msg.text} />
      <div className="flex gap-3"><button type="button" className="btn-main" onClick={save}>Saqlaş</button><button type="button" className="btn-line" onClick={() => { setEdit(null); setAt(''); setMsg(EMPTY); }}>Bekor qiliş</button></div>
    </section>
  );
  const row = (s: S) => {
    const groups = groupsOf(s.key).length;
    return at === s.key ? form : (
      <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 pr-5 ${s.parentKey ? 'pl-9' : 'pl-5'}`}>
        <div><h2 className={s.parentKey ? '' : 'text-lg font-semibold'}>{s.title.uz}{s.hidden && <span className="ml-2 rounded bg-mist px-2 py-0.5 text-sm font-normal text-ink">menyuda yöq</span>}</h2>
          <p className="text-sm text-muted">{[groups > 0 && `${groups} ta guruh`, (s.pages > 0 || !groups) && `${s.pages} ta sahifa`].filter(Boolean).join(', ')}</p></div>
        <div className="flex flex-wrap gap-2">
          {!s.parentKey && <button type="button" className="btn-line" onClick={() => add(s.key)}>Guruh qöşiş</button>}
          <button type="button" className="btn-line" aria-label={`Tahrirlaş: ${s.title.uz}`} onClick={() => open(s)}>Tahrirlaş</button>
          {s.pages === 0 && groups === 0 && <button type="button" className="btn-line text-[#a3231f]" aria-label={`Öçiriş: ${s.title.uz}`} onClick={async () => { if (await sure(`“${s.title.uz}” öçirilsinmi?`, 'Öçiriş')) await run(() => call('DELETE', `/admin/sections/${s.key}`)); }}>Öçiriş</button>}
        </div>
      </div>
    );
  };
  return (
    <div className="max-w-5xl space-y-5">
      <Head title="Menyu bölimlari" />
      <p className="max-w-[70ch] text-muted">Sayt menyusi ikki qavatli: yuqori qatordagi bölim va uning içidagi guruhlar. Sahifa qaysi guruhda turişi “Sahifalar”da tanlanadi.</p>
      <Notice text={error} />{msg.ok && <Notice ok text={msg.text} />}{!edit && !msg.ok && <Notice text={msg.text} />}
      {top.map((s) => (
        <section key={s.key} className="overflow-hidden rounded-lg bg-paper">
          {row(s)}
          {groupsOf(s.key).length > 0 && <ul className="divide-y divide-line border-t border-line">{groupsOf(s.key).map((g) => <li key={g.key}>{row(g)}</li>)}</ul>}
          {at === `+${s.key}` && form}
        </section>
      ))}
      {data && (at === '+' ? <div className="overflow-hidden rounded-lg">{form}</div> : <button type="button" className="btn-main" onClick={() => add(null)}>Yangi bölim</button>)}
    </div>
  );
}
