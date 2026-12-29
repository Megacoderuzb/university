'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { call, useData } from '@/lib/admin';
import type { Site } from '@/lib/api';
import type { Live } from '@/lib/live';
import { sure } from './dialog';
import { errorText } from './form';
import { Notice } from './shell';

/** `GET /admin/settings`: hamma sozlama, `own` esa admin panelda o'zgartirilganlari */
export type Settings = Site['settings'] & Pick<Live, 'intake' | 'partners' | 'ranks' | 'links' | 'addressees' | 'org' | 'shots' | 'texts'> & { hints: { words: string; pages: string[] }[]; own: string[] };
export type Key = Exclude<keyof Settings, 'own'>;
export const SAVED = 'Saqlandi. Saytda bir daqiqa içida körinadi.';

/** Sozlamalarni o'qiydi va tahrirlaydi. Saqlanmagan o'zgarish bo'lsa, sahifadan chiqishda ogohlantiradi */
export function useSettings() {
  const { data, error, reload } = useData<Settings>('/admin/settings'), [s, setS] = useState<Settings | null>(null), dirty = useRef(new Set<Key>());
  useEffect(() => { if (data) setS((old) => (old ? { ...data, ...Object.fromEntries([...dirty.current].map((k) => [k, old[k]])) } : data)); }, [data]);
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => { if (dirty.current.size) e.preventDefault(); };
    addEventListener('beforeunload', f);
    return () => removeEventListener('beforeunload', f);
  }, []);
  return {
    s, error, own: s?.own ?? [],
    set: <K extends Key>(k: K, v: Settings[K]) => { dirty.current.add(k); setS((o) => ({ ...o!, [k]: v })); },
    put: async (k: Key, value: unknown) => { await call('PUT', `/admin/settings/${k}`, { value }); dirty.current.delete(k); reload(); },
    reset: async (k: Key) => { await call('DELETE', `/admin/settings/${k}`); dirty.current.delete(k); reload(); },
  };
}
export type Store = ReturnType<typeof useSettings>;
export const at = <T,>(list: T[], i: number, x: Partial<T>) => list.map((y, j) => (j === i ? { ...y, ...x } : y));

/** Bitta bo'lim va uning saqlash tugmasi. `k` boshlang'ich qiymati bor sozlama bo'lsa va o'zgartirilgan bo'lsa, asliga qaytarish ham chiqadi */
export function Card({ store, k, title, hint, value, bar, children }: { store: Store; k: Key; title?: string; hint?: ReactNode; /** Boshqa ko'rinishda saqlanadigan qiymat */ value?: unknown; /** Uzun sahifada tugma ekran pastida turadi */ bar?: boolean; children: ReactNode }) {
  const [msg, setMsg] = useState({ ok: false, text: '' }), [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<unknown>, text: string) => { setBusy(true); setMsg({ ok: false, text: '' }); try { await f(); setMsg({ ok: true, text }); } catch (e) { setMsg({ ok: false, text: errorText(e) }); } setBusy(false); };
  const reset = async () => { if (await sure('Boşlanğiç holatiga qaytarilsinmi?', 'Qaytariş', 'Şu bölimda kiritgan özgarişlaringiz öçadi.')) await run(() => store.reset(k), 'Boşlanğiç holati qaytarildi. Saytda bir daqiqa içida körinadi.'); };
  return (
    <section className={bar ? '' : 'space-y-5 rounded-lg bg-paper p-5 sm:p-6'}>
      {(title || hint) && <div className={bar ? 'mb-6 max-w-3xl' : ''}>{title && <h2 className="text-xl font-semibold">{title}</h2>}{hint && <p className={title ? 'mt-1 text-muted' : 'text-muted'}>{hint}</p>}</div>}
      {bar ? <div className="max-w-6xl">{children}</div> : children}
      <div className={bar ? 'sticky bottom-0 z-10 -mx-5 mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line bg-paper px-5 py-3 sm:-mx-8 sm:px-8' : 'flex flex-wrap items-center gap-x-3 gap-y-3 border-t border-line pt-5'}>
        <button type="button" className="btn-main" disabled={busy} onClick={() => run(() => store.put(k, value ?? store.s![k]), SAVED)}>Saqlaş</button>
        <div className="order-first w-full empty:hidden sm:order-none sm:w-auto sm:min-w-0 sm:flex-1"><Notice ok={msg.ok} text={msg.text} /></div>
        {store.own.includes(k) && <button type="button" className="ml-auto min-h-11 px-2 font-medium text-link hover:underline" disabled={busy} onClick={reset}>Boşlanğiç holatiga qaytariş</button>}
      </div>
    </section>
  );
}
