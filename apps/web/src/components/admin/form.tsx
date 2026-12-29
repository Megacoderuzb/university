'use client';
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Trash2, Upload } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ApiError, call, useData, type T4 } from '@/lib/admin';
import { LOCALE_NAME, LOCALES, type Locale } from '@/lib/i18n';
import { sure } from './dialog';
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
    /** `then`: saqlangach yozuvda o'zgaradigan maydonlar, `ok`: xabar matni */
    save: async (body: unknown, then: Partial<T> = {}, ok = 'Saqlandi. Saytda bir daqiqa içida körinadi.') => {
      setBusy(true); fail('');
      try {
        if (isNew) { const r = await call<{ id: number }>('POST', apiPath, body); dirty.current = false; router.replace(`${listPath}/${r.id}`); }
        else { await call('PATCH', `${apiPath}/${id}`, body); dirty.current = false; setP((o) => ({ ...o!, ...then })); }
        setMsg({ ok: true, text: ok });
      } catch (e) { fail(errorText(e)); }
      setBusy(false);
    },
    remove: async (question: string) => {
      if (!(await sure(question, 'Öçiriş', 'Uni qaytarib bölmaydi.'))) return;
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

/** Chapda mazmun, o'ngda sozlamalar. Saqlash tugmasi har doim ekran pastida ko'rinib turadi. `actions`: "Saqlaş" o'rniga boshqa tugmalar */
export function EditLayout({ children, side, msg, busy, onSave, onDelete, actions }: { children: ReactNode; side: ReactNode; msg: { ok: boolean; text: string }; busy: boolean; onSave?: () => void; onDelete?: (() => void) | false; actions?: ReactNode }) {
  const { me } = useMe();
  return (
    <div>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-8 rounded-lg bg-paper p-5 sm:p-6">{children}</div>
        <div className="space-y-5 rounded-lg bg-paper p-5">{side}</div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line bg-paper px-5 py-3 sm:-mx-8 sm:px-8">
        {actions ?? <button type="button" className="btn-main" disabled={busy} onClick={onSave}>Saqlaş</button>}
        <div className="order-first w-full empty:hidden sm:order-none sm:w-auto sm:min-w-0 sm:flex-1"><Notice ok={msg.ok} text={msg.text} /></div>
        {onDelete && me.role === 'admin' && <button type="button" className="ml-auto min-h-11 px-2 font-medium text-[#a3231f] hover:underline" onClick={onDelete}>Öçiriş</button>}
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
export const Text4 = ({ label, optional, value, onChange }: { label: string; optional?: boolean; value: T4; onChange: (v: T4) => void }) => <fieldset><legend className="label">{label}</legend><div className="grid gap-3 sm:grid-cols-2">{LOCALES.map((x) => <Text key={x} label={LOCALE_NAME[x] + (x === 'uz' && !optional ? ' (majburiy)' : '')} value={value[x] ?? ''} maxLength={400} onChange={(v) => onChange({ ...value, [x]: v })} />)}</div></fieldset>;

/** Fayl tanlash yoki sudrab tashlash joyi */
export function Drop({ label, hint, accept, multiple, busy, onFiles }: { label: string; hint?: string; accept: string; multiple?: boolean; busy?: boolean; onFiles: (f: File[]) => void }) {
  const [over, setOver] = useState(false), take = (list: FileList | null) => { const f = [...(list ?? [])]; if (f.length && !busy) onFiles(multiple ? f : f.slice(0, 1)); };
  return (
    <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={`flex min-h-20 cursor-pointer items-center gap-3 rounded-md border border-dashed px-4 py-3 transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-link ${over ? 'border-link bg-tint' : 'border-[#8fa39c] hover:border-link hover:bg-tint'} ${busy ? 'opacity-60' : ''}`}>
      <Upload size={20} aria-hidden className="shrink-0 text-link" />
      <span className="min-w-0"><span className="block leading-snug font-medium">{busy ? 'Yuklanmoqda…' : label}</span>{hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}</span>
      <input type="file" className="sr-only" accept={accept} multiple={multiple} disabled={busy} onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
    </label>
  );
}

export function ImageField({ label, value, onChange, onError }: { label: string; value: string | null; onChange: (u: string | null) => void; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const add = async ([f]: File[]) => { setBusy(true); try { const m = await upload(f!); if (m.mime.startsWith('image/')) onChange(m.url); else onError('Rasm tanlang'); } catch (x) { onError(errorText(x)); } setBusy(false); };
  return (
    <fieldset><legend className="label">{label}</legend>
      {value && <img src={value} alt="" className="mb-2 max-h-64 w-full rounded-md bg-mist object-contain" />}
      <Drop label={value ? 'Boşqa rasm tanlaş' : 'Rasm tanlaş'} hint="yoki şu yerga taşlang" accept="image/*" busy={busy} onFiles={add} />
      {value && <button type="button" className="tlink mt-2 min-h-11 text-sm" onClick={() => onChange(null)}>Rasmni olib taşlaş</button>}
    </fieldset>
  );
}

/** Ro'yxatdagi qatorni surish va olib tashlash. Qatorning o'zida `data-row` turadi: tutqichdan sudrab joyi almashtiriladi, klaviaturada o'qlar ishlaydi */
export function RowTools<T>({ list, i, set, name }: { list: T[]; i: number; set: (l: T[]) => void; name: string }) {
  const now = useRef({ list, set });
  now.current = { list, set };
  const put = (from: number, to: number) => { const n = [...now.current.list]; n.splice(to, 0, ...n.splice(from, 1)); now.current.set(n); };
  const grab = (e: React.PointerEvent) => {
    const row = e.currentTarget.closest('[data-row]'), box = row?.parentElement;
    if (!box || e.button) return;
    e.preventDefault();
    const rows = () => [...box.children].filter((x) => x.matches('[data-row]')), mark = (at: number) => rows().forEach((x, j) => x.toggleAttribute('data-drag', j === at));
    let at = i;
    mark(at);
    const move = (m: PointerEvent) => {
      const to = rows().findIndex((x) => { const r = x.getBoundingClientRect(); return m.clientY >= r.top && m.clientY <= r.bottom && m.clientX >= r.left && m.clientX <= r.right; });
      if (to < 0 || to === at) return;
      put(at, to); at = to; requestAnimationFrame(() => mark(at));
    };
    const stop = () => { mark(-1); removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  };
  return (
    <span className="flex shrink-0">
      {list.length > 1 && <span aria-hidden title="Sudrab joyini almaştiring" onPointerDown={grab} className="icon-btn cursor-grab touch-none text-muted active:cursor-grabbing"><GripVertical size={18} /></span>}
      <button type="button" className="icon-btn disabled:opacity-30" aria-label={`${name}: yuqoriga`} disabled={i === 0} onClick={() => put(i, i - 1)}><ArrowUp size={18} /></button><button type="button" className="icon-btn disabled:opacity-30" aria-label={`${name}: pastga`} disabled={i === list.length - 1} onClick={() => put(i, i + 1)}><ArrowDown size={18} /></button>
      <button type="button" className="icon-btn text-[#a3231f]" aria-label={`${name}: olib taşlaş`} onClick={() => set(list.filter((_, j) => j !== i))}><Trash2 size={18} /></button>
    </span>
  );
}

/** Ro'yxatdagi kichik surat, bo'lmasa bo'sh joy */
export const Thumb = ({ src }: { src: string | null }) => (src ? <img src={src.replace(/^(\/uploads\/.+)\.webp$/, '$1-640.webp')} alt="" loading="lazy" className="h-12 w-18 shrink-0 rounded bg-mist object-cover" /> : <span aria-hidden className="h-12 w-18 shrink-0 rounded bg-mist" />);
export const Draft = () => <span className="rounded bg-[#fff1cc] px-2 py-0.5 text-sm font-normal text-[#5c4300]">qoralama</span>;

export const Rows = ({ items, none }: { items: { key: string | number; to: string; main: ReactNode; cells?: ReactNode[] }[]; none: string }) => items.length
  ? <ul className="divide-y divide-line overflow-hidden rounded-lg bg-paper">{items.map((x) => <li key={x.key}><Link href={x.to} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3.5 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press"><span className="flex min-w-0 flex-[1_1_16rem] items-center gap-3 font-medium">{x.main}</span>{x.cells?.map((c, i) => <span key={i} className="min-w-0 text-muted sm:w-44">{c}</span>)}</Link></li>)}</ul>
  : <p className="text-muted">{none}</p>;
export const Search = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <input type="search" aria-label="Qidiruv" placeholder="Qidiruv" className="field max-w-sm" value={value} onChange={(e) => onChange(e.target.value)} />;

export const StaffList = ({ staff, add }: { staff: { id: number; name: string; position: string }[]; add: string }) => (
  <section><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Xodimlar ({staff.length})</h2><Link href={add} className="btn-line">Xodim qöşiş</Link></div>
    {staff.length ? <ul className="divide-y divide-line border-y border-line">{staff.map((s) => <li key={s.id}><Link href={`/admin/xodimlar/${s.id}`} className="row-link min-h-11 py-2"><span className="font-medium">{s.name}</span><span className="text-sm text-muted">{s.position}</span></Link></li>)}</ul> : <p className="text-muted">Hozirça xodim biriktirilmagan. Mavjud xodimni öz sahifasida biriktirasiz.</p>}
  </section>
);
