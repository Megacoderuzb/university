'use client';
import { useState } from 'react';
import type { T4 } from '@/lib/admin';
import { LOCALE_NAME, LOCALES, type Locale } from '@/lib/i18n';
import { RichText } from './editor';

export function LangFields({ title, body, onTitle, onBody, onError }: { title: T4; body: T4; onTitle: (t: T4) => void; onBody: (t: T4) => void; onError: (m: string) => void }) {
  const [l, setL] = useState<Locale>('uz');
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">{LOCALES.map((x) => <button key={x} type="button" aria-pressed={x === l} onClick={() => setL(x)} className={x === l ? 'btn-main' : 'btn-line'}>{LOCALE_NAME[x]}{!title[x] && <span className="text-sm font-normal opacity-75">böş</span>}</button>)}</div>
      <div><label className="label" htmlFor="title">Sarlavha</label><input id="title" className="field text-lg" value={title[l] ?? ''} maxLength={400} onChange={(e) => onTitle({ ...title, [l]: e.target.value })} /></div>
      <div><span className="label">Matn</span><RichText key={l} label={`Matn, ${LOCALE_NAME[l]}`} value={body[l] ?? ''} onChange={(h) => onBody({ ...body, [l]: h })} onError={onError} /></div>
    </div>
  );
}
