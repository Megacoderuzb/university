'use client';
import { Pause, Play, Square } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import type { Dict } from '@/lib/i18n';
import { chunks, pickVoice, speakable } from '@/lib/speech';

type Text = Pick<Dict, 'readAloud' | 'start' | 'pause' | 'resume' | 'stop' | 'speed' | 'slow' | 'normal' | 'fast' | 'reading' | 'paused' | 'stopped' | 'finished' | 'noVoice' | 'voiceError'>;
type Note = 'reading' | 'paused' | 'stopped' | 'finished' | 'noVoice' | 'voiceError';
type State = { status: 'idle' | 'playing' | 'paused'; rate: number; note: Note | null };
type Part = { el: Element; text: string; lang: string };

// O'qish panel yopilganda ham davom etadi, shuning uchun holat komponentdan tashqarida
const IDLE: State = { status: 'idle', rate: 1, note: null };
let state = IDLE, parts: Part[] = [], at = 0, turn = 0;
let voices: SpeechSynthesisVoice[] = [];
let now: SpeechSynthesisUtterance | null = null; // Chrome havolasi yo'q utterance'ni yo'qotib, onend'ni chaqirmaydi
const subs = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; subs.forEach((f) => f()); };
const useReader = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state, () => IDLE);

const mark = (el: Element | null) => {
  document.querySelectorAll('[data-reading]').forEach((x) => { if (x !== el) x.removeAttribute('data-reading'); });
  el?.setAttribute('data-reading', '');
};

const BLOCK = 'h1,h2,h3,h4,h5,h6,p,li,td,th,dt,dd,blockquote,figcaption,div,section,article,main';
const SKIP = 'nav,form,button,select,script,style,noscript,svg,iframe,.no-print,.sr-only,[aria-hidden="true"]';
/** Belgilangan matn, u bo'lmasa sarlavha va asosiy matn */
function collect(): Part[] {
  const main = document.querySelector('main'), sel = getSelection();
  if (!main) return [];
  const range = sel && !sel.isCollapsed && sel.toString().trim() && main.contains(sel.anchorNode) && main.contains(sel.focusNode) ? sel.getRangeAt(0) : null;
  const h1 = main.querySelector('h1'), prose = [...main.querySelectorAll('.prose')].filter((x) => x.textContent?.trim());
  const roots = range || !prose.length ? [main] : [...(h1 ? [h1] : []), ...prose];
  const blocks: { el: Element; text: string }[] = [];
  for (const root of roots) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const box = n.parentElement!;
      if ((range && !range.intersectsNode(n)) || box.closest(SKIP) || !box.checkVisibility()) continue;
      const v = n.nodeValue ?? '', t = range ? v.slice(n === range.startContainer ? range.startOffset : 0, n === range.endContainer ? range.endOffset : undefined) : v;
      const el = box.closest(BLOCK)!, last = blocks.at(-1), gap = n.previousSibling?.nodeName === 'BR' ? ' ' : '';
      if (last?.el === el) last.text += gap + t; else blocks.push({ el, text: t });
    }
  }
  return blocks.flatMap(({ el, text }) => { const lang = el.closest('[lang]')?.getAttribute('lang') || 'uz'; return chunks(text, lang).map((x) => ({ el, text: x, lang })); });
}

const loadVoices = () => new Promise<void>((done) => {
  const s = speechSynthesis, end = () => { s.removeEventListener('voiceschanged', end); clearTimeout(t); voices = s.getVoices(); done(); };
  const t = setTimeout(end, 2000);
  if (s.getVoices().length) end(); else s.addEventListener('voiceschanged', end);
});

function halt(status: State['status'], note: Note | null) {
  turn++; now = null;
  window.speechSynthesis?.cancel();
  if (status === 'idle') { parts = []; at = 0; mark(null); }
  set({ status, note });
}
export const stop = () => { if (state.status !== 'idle') halt('idle', 'stopped'); };
/** Pauza joriy gapni to'xtatadi, davom ettirish uni boshidan o'qiydi: speechSynthesis.pause() Android va onlayn ovozlarda ishlamaydi */
const pause = () => halt('paused', 'paused');

function step() {
  const p = parts[at];
  if (!p) { halt('idle', 'finished'); return; }
  if (!p.el.isConnected) { halt('idle', 'stopped'); return; }
  const voice = pickVoice(voices, p.lang);
  if (!voice) { halt('idle', 'noVoice'); return; }
  const mine = ++turn, u = new SpeechSynthesisUtterance(speakable(p.text, p.lang, voice.lang));
  u.voice = voice; u.lang = voice.lang; u.rate = state.rate;
  u.onend = () => { if (mine === turn) { at++; step(); } };
  u.onerror = () => { if (mine === turn) halt('idle', 'voiceError'); };
  now = u; mark(p.el); speechSynthesis.speak(now);
}
async function play() {
  if (!window.speechSynthesis) { set({ note: 'noVoice' }); return; }
  if (state.status !== 'paused') { parts = collect(); at = 0; }
  if (!parts.length) return;
  set({ status: 'playing', note: 'reading' });
  const mine = ++turn;
  await loadVoices();
  if (mine === turn) step(); // kutish paytida to'xtatilgan bo'lishi mumkin
}
const setRate = (rate: number) => { set({ rate }); if (state.status === 'playing') { turn++; speechSynthesis.cancel(); step(); } };

/** Belgilangan matn tugma bosilganda yo'qolib qolmasin */
export const keepSelection = (e: { preventDefault(): void }) => e.preventDefault();
const toggle = () => (state.status === 'playing' ? pause() : void play());

export function ReadControls({ d }: { d: Text }) {
  const s = useReader(), busy = s.status !== 'idle', Icon = s.status === 'playing' ? Pause : Play;
  const bad = s.note === 'noVoice' || s.note === 'voiceError' ? s.note : null;
  return (
    <>
      <p id="access-read" className="mt-5 mb-2 font-semibold">{d.readAloud}</p>
      <div role="group" aria-labelledby="access-read" className="space-y-2">
        <div className="flex gap-2">
          <button type="button" onMouseDown={keepSelection} onClick={toggle} className="btn-main flex-1 px-4"><Icon size={17} aria-hidden />{s.status === 'playing' ? d.pause : s.status === 'paused' ? d.resume : d.start}</button>
          {busy && <button type="button" onClick={stop} className="btn-line px-4"><Square size={15} aria-hidden />{d.stop}</button>}
        </div>
        <div role="group" aria-label={d.speed} className="grid grid-cols-3 gap-2">
          {([[0.75, d.slow], [1, d.normal], [1.35, d.fast]] as const).map(([rate, name]) => <button key={rate} type="button" aria-pressed={s.rate === rate} onMouseDown={keepSelection} onClick={() => setRate(rate)} className="pick">{name}</button>)}
        </div>
        {bad && <p className="text-sm font-medium">{d[bad]}</p>}
      </div>
    </>
  );
}

/** Panel yopilganda ham ko'rinadigan boshqaruv, holat e'loni va sahifa almashganda to'xtatish */
export function Reader({ d }: { d: Text }) {
  const s = useReader(), path = usePathname(), playing = s.status === 'playing', Icon = playing ? Pause : Play;
  useEffect(() => stop, [path]);
  useEffect(() => { addEventListener('pagehide', stop); return () => removeEventListener('pagehide', stop); }, []);
  const btn = 'grid size-13 place-items-center transition-colors duration-150 hover:bg-hover hover:text-onhover active:bg-hover active:text-onhover';
  return (
    <>
      <p role="status" className="sr-only">{s.note && d[s.note]}</p>
      {s.status !== 'idle' && (
        <div role="group" aria-label={d.readAloud} className="on-dark no-print fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex items-center overflow-clip r-btn bg-pine text-white outline-4 outline-paper">
          <button type="button" onClick={toggle} aria-label={playing ? d.pause : d.resume} title={playing ? d.pause : d.resume} className={btn}><Icon size={20} aria-hidden /></button>
          <button type="button" onClick={stop} aria-label={d.stop} title={d.stop} className={btn}><Square size={18} aria-hidden /></button>
        </div>
      )}
    </>
  );
}
