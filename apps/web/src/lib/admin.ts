'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Locale } from './i18n';

export type T4 = Partial<Record<Locale, string>>;
export type Section = { key: string; parentKey: string | null; title: T4; order: number; hidden: boolean };
/** Bo'lim, keyin uning guruhlari: “Universitet”, “Universitet → Boşqaruv” */
export const sectionNames = (all: Section[]) => all.filter((s) => !s.parentKey).flatMap((s) => [s, ...all.filter((g) => g.parentKey === s.key)]
  .map((x) => [x.key, (x === s ? '' : `${s.title.uz} → `) + (x.title.uz ?? x.key)] as const));
export type Me = { id: string; email: string; fullName: string; role: 'admin' | 'editor' | 'reception'; totpEnabled: boolean; csrfToken: string };
let csrf = '';
export const setCsrf = (t: string) => { csrf = t; };

export class ApiError extends Error { constructor(public status: number, message: string, public fields: Record<string, string> = {}) { super(message); } }

export async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  const r = await fetch(`/api${path}`, { method, headers: { ...(csrf && { 'x-csrf-token': csrf }), ...(body && !form ? { 'content-type': 'application/json' } : {}) }, body: form ? body : body ? JSON.stringify(body) : undefined });
  if (r.status === 401 && !path.startsWith('/auth/')) location.href = '/admin/kirish';
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, data?.message ?? 'Serverda xatolik. Birozdan söng qayta urining.', data?.fields);
  return data as T;
}

export function useData<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null), [error, setError] = useState(''), [n, setN] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    setError('');
    call<T>('GET', path).then((d) => live && setData(d), (e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [path, n]);
  return { data, error, reload: useCallback(() => setN((x) => x + 1), []) };
}
