'use client';
import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Check, errorText, Head, Search, Select, slugify } from '@/components/admin/form';
import { SAVED, type Settings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import { call, useData, type T4 } from '@/lib/admin';
import { APPEAL_TEXTS } from '@/lib/appeal-text';
import { DICTS, LOCALE_NAME, LOCALES, type Locale } from '@/lib/i18n';
import { postKey } from '@/lib/live';
import { PAGE_TEXTS } from '@/lib/page-text';
import { PRIVACY } from '@/lib/privacy';

/** `base`: koddagi asl matn. Uchtilda bor, biri bo'sh yozuv ham bo'ladi: son shakllari har tilda har xil */
type Entry = { key: string; part: string; base: T4; name?: string };
const PARTS: (readonly [string, string])[] = [['site', 'Umumiy yozuvlar: menyu, boş sahifa, tugmalar'], ['page', 'Içki sahifalar: dasturlar, qabul, tuzilma'], ['appeal', 'Murojaat şakli'], ['privacy', 'Maxfiylik siyosati'], ['post', 'Xodimlar lavozimining tarjimasi']];
const SIZE = 40;

/** Lug'atlar yoyiladi: { finder: { title } } → «page.finder.title» */
function flat(group: string, texts: Record<Locale, unknown>): Entry[] {
  const all = new Map<string, Entry>();
  const walk = (x: unknown, key: string, l: Locale) => {
    if (key === 'site.post') return;
    if (typeof x === 'string') { const e = all.get(key) ?? { key, part: group, base: {} }; e.base[l] = x; all.set(key, e); } else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) walk(y, `${key}.${k}`, l);
  };
  for (const l of LOCALES) walk(texts[l], group, l);
  return [...all.values()];
}
const TEXTS = [...flat('site', DICTS), ...flat('page', PAGE_TEXTS), ...flat('appeal', APPEAL_TEXTS), ...flat('privacy', PRIVACY)];
const marks = (s = '') => [...new Set(s.match(/\{\w+\}/g) ?? [])];
/** Har qanday yozuvga qo'ysa bo'ladigan sonlar: Sayt sozlamalaridan olinadi */
const SHARED = ['{founded}', '{age}', '{partners}', '{countries}', '{students}', '{staff}', '{season}'];

function Row({ e, own, done }: { e: Entry; own?: T4; done: (key: string, v: T4 | null) => void }) {
  const [open, setOpen] = useState(false), [v, setV] = useState<T4 | null>(null), [msg, setMsg] = useState({ ok: false, text: '' }), [busy, setBusy] = useState(false);
  const now = (l: Locale) => own?.[l] ?? e.base[l] ?? '', langs = LOCALES.filter((l) => (e.part === 'post' ? l !== 'uz' : e.base[l] !== undefined)), title = e.name ?? now(langs[0]!), used = marks(Object.values(e.base).join(' '));
  const save = async () => {
    const next: T4 = {};
    for (const l of langs) {
      const s = (v?.[l] ?? now(l)).trim(), odd = marks(s).find((m) => !used.includes(m) && !SHARED.includes(m)), lost = marks(e.base[l]).find((m) => !s.includes(m) && !SHARED.includes(m));
      if (odd) return setMsg({ ok: false, text: `${LOCALE_NAME[l]}: ${odd} degan belgi yöq, olib taşlang.` });
      if (s && lost) return setMsg({ ok: false, text: `${LOCALE_NAME[l]}: ${lost} belgisi qolsin, uning örniga sayt kerakli sonni yoki sözni qöyadi.` });
      if (s && s !== e.base[l]) next[l] = s;
    }
    await run(Object.keys(next).length ? next : null, SAVED);
  };
  const run = async (value: T4 | null, text: string) => { setBusy(true); try { await call('PUT', '/admin/texts', { key: e.key, value }); done(e.key, value); setV(null); setMsg({ ok: true, text }); } catch (x) { setMsg({ ok: false, text: errorText(x) }); } setBusy(false); };
  return (
    <li>
      <button type="button" aria-expanded={open} className="flex min-h-14 w-full items-center gap-4 px-5 py-3 text-left hover:bg-tint hover:text-link" onClick={() => setOpen(!open)}>
        <span className="min-w-0 flex-1"><span className="line-clamp-2 leading-snug font-medium wrap-anywhere">{title}{own && <span className="ml-2 rounded bg-leaf px-2 py-0.5 text-sm font-normal whitespace-nowrap text-ink">özgartirilgan</span>}</span><span className="mt-0.5 line-clamp-1 text-sm text-muted">{langs.filter((l) => l !== 'uz').map(now).filter(Boolean).join('  ·  ') || 'tarjimasi yozilmagan'}</span></span>
        <ChevronDown size={18} aria-hidden className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line bg-mist p-5">
          <div className="grid gap-4 lg:grid-cols-2">{langs.map((l) => { const s = v?.[l] ?? now(l), id = `${e.key}-${l}`; return <div key={l} className="min-w-0"><label className="label" htmlFor={id}>{LOCALE_NAME[l]}</label><textarea id={id} rows={Math.min(8, Math.max(1, Math.ceil(s.length / 60)))} className="field field-sizing-content" value={s} onChange={(x) => { setV({ ...v, [l]: x.target.value }); setMsg({ ok: false, text: '' }); }} />{own?.[l] && e.base[l] && <p className="mt-1 text-sm text-muted">Asli: {e.base[l]}</p>}</div>; })}</div>
          {used.length > 0 && <p className="text-sm text-muted">{used.join(', ')} örniga sayt özi kerakli son yoki sözni qöyadi, matnda şunday qoldiring.</p>}
          <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn-main" disabled={busy || !v} onClick={save}>Saqlaş</button>{own && <button type="button" className="btn-line" disabled={busy} onClick={() => run(null, 'Asl matni qaytarildi. Saytda bir daqiqa içida körinadi.')}>Aslini qaytariş</button>}<Notice ok={msg.ok} text={msg.text} /></div>
        </div>
      )}
    </li>
  );
}

export default function TextsPage() {
  const { data, error } = useData<Settings>('/admin/settings'), positions = useData<string[]>('/admin/positions').data, [mine, setMine] = useState<Record<string, T4 | null>>({});
  const [q, setQ] = useState(''), [part, setPart] = useState(''), [only, setOnly] = useState(false), [size, setSize] = useState(SIZE);
  const all = useMemo(() => {
    const names = [...new Set([...(positions ?? []), ...Object.keys(DICTS.ru.post)])];
    return [...TEXTS, ...names.map((name): Entry => ({ key: postKey(name), part: 'post', name, base: Object.fromEntries(LOCALES.map((l) => [l, DICTS[l].post[name]]).filter(([, v]) => v)) }))];
  }, [positions]);
  if (!data) return <Notice text={error} />;
  const texts = { ...data.texts, ...mine } as Record<string, T4 | null>, find = q.trim().toLowerCase(), latin = slugify(q);
  const list = all.filter((e) => (!part || e.part === part) && (!only || texts[e.key]) && (!find || [e.name, ...Object.values(e.base), ...Object.values(texts[e.key] ?? {})].some((s) => s && (s.toLowerCase().includes(find) || (latin.length > 1 && slugify(s).includes(latin))))));
  const reset = <T,>(f: (v: T) => void) => (v: T) => { f(v); setSize(SIZE); };
  return (
    <div className="max-w-5xl">
      <Head title="Sayt yozuvlari" view="/" />
      <p className="mb-6 max-w-[72ch] text-muted">Saytdagi hamma tugma, sarlavha va izoh şu yerda. Saytda körgan sözingizni qidiruvga yozing, bosing va özgartiring. Yangilik va sahifalarning öz matni “Yangiliklar” va “Sahifalar”da turadi.</p>
      <div className="mb-3 grid items-end gap-x-4 gap-y-3 sm:grid-cols-2"><Search value={q} onChange={reset(setQ)} /><Select label="Qaysi qismi" empty="Hammasi" value={part} options={PARTS} onChange={reset(setPart)} /></div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><Check label="Faqat özgartirilganlari" value={only} onChange={reset(setOnly)} /><p role="status" className="text-muted">{list.length} ta yozuv</p></div>
      {list.length ? <ul className="divide-y divide-line overflow-hidden rounded-lg bg-paper">{list.slice(0, size).map((e) => <Row key={e.key} e={e} own={texts[e.key] ?? undefined} done={(k, v) => setMine((m) => ({ ...m, [k]: v }))} />)}</ul> : <p className="text-muted">Bunday yozuv topilmadi. Sözni qisqartirib köring.</p>}
      {list.length > size && <button type="button" className="btn-line mt-5" onClick={() => setSize(size + SIZE)}>Yana körsatiş</button>}
    </div>
  );
}
