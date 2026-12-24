'use client';
import { useEffect, useState, type ComponentProps } from 'react';
import type { Dict } from '@/lib/i18n';
import { ReadControls } from './reader';

type Prefs = { scale: number; contrast: boolean; noimg: boolean };
const DEFAULTS: Prefs = { scale: 1, contrast: false, noimg: false };
const KEY = 'a11y';

export function readPrefs(): Prefs {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return DEFAULTS; }
}
export function applyPrefs(p: Prefs) {
  const e = document.documentElement;
  e.style.setProperty('--text-scale', String(p.scale));
  e.toggleAttribute('data-contrast', p.contrast);
  e.toggleAttribute('data-noimg', p.noimg);
}
/** Saqlangan sozlamani har sahifada tiklaydi */
export function AccessRestore() { useEffect(() => applyPrefs(readPrefs()), []); return null; }

export function AccessPanel({ d }: { d: Pick<Dict, 'textSize' | 'contrast' | 'noImages' | 'reset'> & ComponentProps<typeof ReadControls>['d'] }) {
  const [p, setP] = useState(DEFAULTS);
  useEffect(() => setP(readPrefs()), []);
  const save = (n: Prefs) => { setP(n); applyPrefs(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* maxfiy rejim */ } };
  const b = 'min-h-11 rounded-md border px-4 transition-colors duration-150';
  const on = 'border-pine bg-pine text-white', off = 'border-line bg-paper hover:border-link hover:text-link active:bg-press';
  return (
    <div className="border-b border-line bg-mist">
      <div className="wrap flex flex-wrap items-center gap-2 py-3">
        <span className="mr-1">{d.textSize}</span>
        {[1, 1.15, 1.3, 1.5].map((s, i) => <button key={s} type="button" aria-pressed={p.scale === s} aria-label={`${d.textSize} ${Math.round(s * 100)}%`} onClick={() => save({ ...p, scale: s })} className={`${b} ${p.scale === s ? on : off}`} style={{ fontSize: 14 + i * 3 }}>A</button>)}
        <button type="button" aria-pressed={p.contrast} onClick={() => save({ ...p, contrast: !p.contrast })} className={`${b} ${p.contrast ? on : off}`}>{d.contrast}</button>
        <button type="button" aria-pressed={p.noimg} onClick={() => save({ ...p, noimg: !p.noimg })} className={`${b} ${p.noimg ? on : off}`}>{d.noImages}</button>
        <ReadControls d={d} b={b} on={on} off={off} />
        <button type="button" onClick={() => save(DEFAULTS)} className="tlink min-h-11 px-3">{d.reset}</button>
      </div>
    </div>
  );
}
