'use client';
import { useEffect, useState, type ComponentProps } from 'react';
import type { Dict } from '@/lib/i18n';
import { keepSelection, ReadControls, stop } from './reader';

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

/** Yuqori qator ostida ochiladi: sahifa surilmaydi, matndagi belgilash yo'qolmaydi */
export function AccessPanel({ d }: { d: Pick<Dict, 'a11y' | 'textSize' | 'look' | 'contrast' | 'noImages' | 'reset'> & ComponentProps<typeof ReadControls>['d'] }) {
  const [p, setP] = useState(DEFAULTS);
  useEffect(() => setP(readPrefs()), []);
  const save = (n: Prefs) => { setP(n); applyPrefs(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* maxfiy rejim */ } };
  const flip = (key: 'contrast' | 'noimg', name: string) => (
    <button type="button" role="switch" aria-checked={p[key]} onMouseDown={keepSelection} onClick={() => save({ ...p, [key]: !p[key] })} className="row-link -mx-3 min-h-11 w-[calc(100%+1.5rem)] text-left">
      {name}
      <span aria-hidden className={`h-6 w-11 shrink-0 r-mark border-2 p-0.5 transition-colors ${p[key] ? 'border-link bg-link' : 'border-[#6b7f78]'}`}><span className={`block size-4 r-mark transition-transform ${p[key] ? 'translate-x-5 bg-paper' : 'bg-[#6b7f78]'}`} /></span>
    </button>
  );
  return (
    <div id="access" role="group" aria-label={d.a11y} className="off-dark absolute top-full right-4 left-4 z-10 mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain r-card border-[3px] border-ink bg-paper p-5 text-ink saroy:border saroy:border-line saroy:shadow-[0_1.5rem_4rem_-1rem_rgb(7_43_38/0.45)] ovoz:border-0 ovoz:shadow-[0_1.5rem_4rem_-1rem_rgb(7_43_38/0.45)] sm:left-auto sm:right-[var(--gut)] sm:w-[24rem]">
      <p id="access-size" className="mb-2 font-semibold">{d.textSize}</p>
      <div role="group" aria-labelledby="access-size" className="grid grid-cols-4 gap-1 ovoz:gap-2 saroy:gap-2">
        {[1, 1.15, 1.3, 1.5].map((s, i) => <button key={s} type="button" aria-pressed={p.scale === s} aria-label={`${Math.round(s * 100)}%`} onMouseDown={keepSelection} onClick={() => save({ ...p, scale: s })} className="pick" style={{ fontSize: 15 + i * 3 }}>A</button>)}
      </div>
      <p id="access-look" className="mt-5 mb-1 font-semibold">{d.look}</p>
      <div role="group" aria-labelledby="access-look">{flip('contrast', d.contrast)}{flip('noimg', d.noImages)}</div>
      <ReadControls d={d} />
      <button type="button" onClick={() => { save(DEFAULTS); stop(); }} className="tlink mt-4 min-h-11">{d.reset}</button>
    </div>
  );
}
