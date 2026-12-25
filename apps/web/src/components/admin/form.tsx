'use client';
import { ArrowDown, ArrowUp, ExternalLink, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ApiError, call, useData, type T4 } from '@/lib/admin';
import { LOCALE_NAME, LOCALES, type Locale } from '@/lib/i18n';
import { upload } from './editor';
import { Notice, useMe } from './shell';

export const errorText = (e: unknown) => { const f = e instanceof ApiError ? [...new Set(Object.values(e.fields))] : []; return f.length ? f.join('. ') : (e as Error).message; };
/** "Ingliz tili fakulteti" → "ingliz-tili-fakulteti": manzil bo'sh qoldirilganda */
export const slugify = (s: string) => s.toLowerCase().replace(/[’‘ʻʼ`´']/g, '').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);

/** Bitta yozuvni ochish, saqlash va o'chirish. Saqlanmagan o'zgarish bo'lsa, sahifadan chiqishda ogohlantiradi */
export function useRecord<T extends object>(apiPath: string, listPath: string, blank: T) {
  const id = String(useParams().id), isNew = id === 'yangi', router = useRouter();
  const { data, error } = useData<T>(isNew ? null : `${apiPath}/${id}`);
  const [p, setP] = useState<T | null>(isNew ? blank : null), [msg, setMsg] = useState({ ok: false, text: '' }), [busy, setBusy] = useState(false);
  const dirty = useRef(false);
  useEffect(() => { if (data) { setP(data); dirty.current = false; } }, [data]);
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    addEventListener('beforeunload', f);
    return () => removeEventListener('beforeunload', f);
  }, []);
  const fail = (text: string) => setMsg({ ok: false, text });
  return {
    id, isNew, p, msg, busy, fail, loadError: error,
    set: (x: Partial<T>) => { dirty.current = true; setP((o) => ({ ...o!, ...x })); },
    save: async (body: unknown) => {
      setBusy(true); fail('');
      try {
        if (isNew) { const r = await call<{ id: number }>('POST', apiPath, body); dirty.current = false; router.replace(`${listPath}/${r.id}`); }
        else { await call('PATCH', `${apiPath}/${id}`, body); dirty.current = false; }
        setMsg({ ok: true, text: 'Saqlandi. Saytda bir daqiqa içida körinadi.' });
      } catch (e) { fail(errorText(e)); }
      setBusy(false);
    },
    remove: async (question: string) => {
      if (!confirm(`${question} Uni qaytarib bölmaydi.`)) return;
      try { await call('DELETE', `${apiPath}/${id}`); dirty.current = false; router.replace(listPath); } catch (e) { fail(errorText(e)); }
    },
  };
}

export function Head({ title, add, view }: { title: string; add?: { to: string; name: string }; view?: string | false }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">{title}</h1>
      {add && <Link href={add.to} className="btn-main">{add.name}</Link>}
      {view && <a href={view} target="_blank" rel="noopener noreferrer" className="btn-line">Saytda köriş<ExternalLink size={16} aria-hidden /></a>}
    </div>
  );
}

/** Chapda mazmun, o'ngda sozlamalar va saqlash tugmasi */
export function EditLayout({ children, side, msg, busy, onSave, onDelete }: { children: ReactNode; side: ReactNode; msg: { ok: boolean; text: string }; busy: boolean; onSave: () => void; onDelete?: (() => void) | false }) {
  const { me } = useMe();
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-8 rounded-lg bg-paper p-5 sm:p-6">{children}</div>
      <div className="space-y-5 rounded-lg bg-paper p-5 xl:sticky xl:top-8">{side}<Notice ok={msg.ok} text={msg.text} />
        <button type="button" className="btn-main w-full" disabled={busy} onClick={onSave}>Saqlaş</button>
        {onDelete && me.role === 'admin' && <button type="button" className="min-h-11 w-full font-medium text-[#a3231f] hover:underline" onClick={onDelete}>Öçiriş</button>}
      </div>
    </div>
  );
}

export function Text({ label, hint, value, onChange, ...rest }: { label: string; hint?: ReactNode; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const id = useId();
  return <div className="min-w-0"><label className="label" htmlFor={id}>{label}</label><input id={id} className="field disabled:bg-mist" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />{hint && <p className="mt-1 text-sm break-words text-muted">{hint}</p>}</div>;
}
export const Num = ({ label, hint, value, onChange }: { label: string; hint?: string; value: number; onChange: (v: number) => void }) => <Text label={label} hint={hint} type="number" min={0} value={String(value)} onChange={(v) => onChange(Math.max(0, Math.trunc(Number(v)) || 0))} />;
export function Select({ label, value, onChange, options, empty }: { label: string; value: string; onChange: (v: string) => void; options: (readonly [string, string])[]; empty?: string }) {
  const id = useId();
  return <div className="min-w-0"><label className="label" htmlFor={id}>{label}</label><select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)}>{empty !== undefined && <option value="">{empty}</option>}{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div>;
}

export const Check = ({ label, hint, value, onChange }: { label: string; hint?: ReactNode; value: boolean; onChange: (v: boolean) => void }) => (
  <div><label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" className="size-5 shrink-0 accent-pine" checked={value} onChange={(e) => onChange(e.target.checked)} />{label}</label>{hint && <p className="text-sm text-muted">{hint}</p>}</div>
);

export function LangTabs({ l, set, filled }: { l: Locale; set: (l: Locale) => void; filled?: T4 }) {
  return <div className="flex flex-wrap gap-1.5">{LOCALES.map((x) => <button key={x} type="button" aria-pressed={x === l} onClick={() => set(x)} className={x === l ? 'btn-main' : 'btn-line'}>{LOCALE_NAME[x]}{filled && !filled[x] && <span className="text-sm font-normal opacity-75">böş</span>}</button>)}</div>;
}
/** Qisqa matn to'rt tilda yonma-yon */
export const Text4 = ({ label, value, onChange }: { label: string; value: T4; onChange: (v: T4) => void }) => <fieldset><legend className="label">{label}</legend><div className="grid gap-3 sm:grid-cols-2">{LOCALES.map((x) => <Text key={x} label={LOCALE_NAME[x] + (x === 'uz' ? ' (majburiy)' : '')} value={value[x] ?? ''} maxLength={400} onChange={(v) => onChange({ ...value, [x]: v })} />)}</div></fieldset>;

export function ImageField({ label, value, onChange, onError }: { label: string; value: string | null; onChange: (u: string | null) => void; onError: (m: string) => void }) {
  const id = useId(), [busy, setBusy] = useState(false);
  return (
    <div><label className="label" htmlFor={id}>{label}</label>
      {value && <img src={value} alt="" className="mb-2 max-h-64 w-full rounded-md bg-mist object-contain" />}
      <input id={id} type="file" accept="image/*" disabled={busy} className="w-full text-sm" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); try { const m = await upload(f); if (m.mime.startsWith('image/')) onChange(m.url); else onError('Rasm tanlang'); } catch (x) { onError(errorText(x)); } setBusy(false); }} />
      {busy && <p className="mt-1 text-sm text-muted">Yuklanmoqda…</p>}
      {value && <button type="button" className="tlink mt-2 text-sm" onClick={() => onChange(null)}>Rasmni olib taşlaş</button>}
    </div>
  );
}

/** Ro'yxatdagi qatorni surish va olib tashlash tugmalari */
export function RowTools<T>({ list, i, set, name }: { list: T[]; i: number; set: (l: T[]) => void; name: string }) {
  const move = (d: number) => { const n = [...list]; [n[i], n[i + d]] = [n[i + d]!, n[i]!]; set(n); };
  return <span className="flex shrink-0"><button type="button" className="icon-btn disabled:opacity-30" aria-label={`${name}: yuqoriga`} disabled={i === 0} onClick={() => move(-1)}><ArrowUp size={18} /></button><button type="button" className="icon-btn disabled:opacity-30" aria-label={`${name}: pastga`} disabled={i === list.length - 1} onClick={() => move(1)}><ArrowDown size={18} /></button><button type="button" className="icon-btn text-[#a3231f]" aria-label={`${name}: olib taşlaş`} onClick={() => set(list.filter((_, j) => j !== i))}><Trash2 size={18} /></button></span>;
}

export const Rows = ({ items, none }: { items: { key: string | number; to: string; main: ReactNode; cells?: ReactNode[] }[]; none: string }) => items.length
  ? <ul className="divide-y divide-line overflow-hidden rounded-lg bg-paper">{items.map((x) => <li key={x.key}><Link href={x.to} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3.5 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press"><span className="flex min-w-0 flex-[1_1_16rem] items-center gap-3 font-medium">{x.main}</span>{x.cells?.map((c, i) => <span key={i} className="min-w-0 text-muted sm:w-44">{c}</span>)}</Link></li>)}</ul>
  : <p className="text-muted">{none}</p>;
export const Search = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <input type="search" aria-label="Qidiruv" placeholder="Qidiruv" className="field max-w-sm" value={value} onChange={(e) => onChange(e.target.value)} />;

export const StaffList = ({ staff, add }: { staff: { id: number; name: string; position: string }[]; add: string }) => (
  <section><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Xodimlar ({staff.length})</h2><Link href={add} className="btn-line">Xodim qöşiş</Link></div>
    {staff.length ? <ul className="divide-y divide-line border-y border-line">{staff.map((s) => <li key={s.id}><Link href={`/admin/xodimlar/${s.id}`} className="row-link min-h-11 py-2"><span className="font-medium">{s.name}</span><span className="text-sm text-muted">{s.position}</span></Link></li>)}</ul> : <p className="text-muted">Hozirça xodim biriktirilmagan. Mavjud xodimni öz sahifasida biriktirasiz.</p>}
  </section>
);
