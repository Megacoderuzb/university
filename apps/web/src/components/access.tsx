'use client';
import { useEffect, useState } from 'react';
import type { Dict } from '@/lib/i18n';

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

export function AccessPanel({ d, lang }: { d: Pick<Dict, 'textSize' | 'contrast' | 'noImages' | 'reset' | 'readAloud' | 'stop'>; lang: string }) {
  const [p, setP] = useState(DEFAULTS);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    setP(readPrefs());
    const s = window.speechSynthesis;
    if (!s) return;
    const find = () => setVoice(s.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2))) ?? null);
    find(); s.addEventListener('voiceschanged', find);
    return () => { s.removeEventListener('voiceschanged', find); s.cancel(); };
  }, [lang]);
  const save = (n: Prefs) => { setP(n); applyPrefs(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* maxfiy rejim */ } };
  const speak = () => {
    const s = window.speechSynthesis;
    if (talking) { s.cancel(); setTalking(false); return; }
    // Chrome uzun matnni o'rtasida uzib qo'yadi, shuning uchun gaplarga bo'linadi.
    const parts = (document.querySelector('main')?.innerText ?? '').match(/[^.!?。\n]+[.!?。]?/g) ?? [];
    parts.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = lang; if (i === parts.length - 1) u.onend = () => setTalking(false); s.speak(u); });
    setTalking(parts.length > 0);
  };
  const b = 'min-h-11 rounded-md border px-4 transition-colors duration-150';
  const on = 'border-pine bg-pine text-white', off = 'border-line bg-paper hover:border-link hover:text-link active:bg-press';
  return (
    <div className="border-b border-line bg-mist">
      <div className="wrap flex flex-wrap items-center gap-2 py-3">
        <span className="mr-1">{d.textSize}</span>
        {[1, 1.15, 1.3, 1.5].map((s, i) => <button key={s} type="button" aria-pressed={p.scale === s} aria-label={`${d.textSize} ${Math.round(s * 100)}%`} onClick={() => save({ ...p, scale: s })} className={`${b} ${p.scale === s ? on : off}`} style={{ fontSize: 14 + i * 3 }}>A</button>)}
        <button type="button" aria-pressed={p.contrast} onClick={() => save({ ...p, contrast: !p.contrast })} className={`${b} ${p.contrast ? on : off}`}>{d.contrast}</button>
        <button type="button" aria-pressed={p.noimg} onClick={() => save({ ...p, noimg: !p.noimg })} className={`${b} ${p.noimg ? on : off}`}>{d.noImages}</button>
        {voice && <button type="button" aria-pressed={talking} onClick={speak} className={`${b} ${talking ? on : off}`}>{talking ? d.stop : d.readAloud}</button>}
        <button type="button" onClick={() => save(DEFAULTS)} className="tlink min-h-11 px-3">{d.reset}</button>
      </div>
    </div>
  );
}
