'use client';
import { useEffect, useRef } from 'react';

const HELLO = [['Salom', 'uz'], ['Hello', 'en'], ['你好', 'zh-CN'], ['Bonjour', 'fr'], ['안녕하세요', 'ko'], ['Hallo', 'de'], ['こんにちは', 'ja'], ['¡Hola!', 'es'], ['Здравствуйте', 'ru'], ['مرحبا', 'ar'], ['Ciao', 'it'], ['Merhaba', 'tr']] as const;
/** Shuncha piksel yurilganda salomlashuv keyingi tilga o'tadi: kursor jim tursa, hech narsa qimirlamaydi */
const STEP = 260;

/**
 * Bosh sahifadagi surat ([data-hello]) ustida kursor yonida turli tilda salomlashuv. Tizim kursori o'z joyida qoladi, bosishga xalaqit bermaydi.
 * Sensorli ekranda va harakatni kamaytirishni so'raganlarda ishlamaydi.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null), word = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current, text = word.current;
    if (!el || !text) return;
    const ok = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let x = 0, y = 0, cx = 0, cy = 0, frame = 0, last = 0, shown = false, way = 0, n = 0;

    const hide = () => { shown = false; el.dataset.state = 'off'; };
    const look = () => {
      const t = document.elementFromPoint(x, y);
      el.dataset.state = t?.closest('[data-hello]') && !t.closest('a, button, label, summary, dialog') ? 'hello' : 'off';
    };
    const tick = (now: number) => {
      const k = 1 - Math.exp(-(now - last) / 70); last = now;
      cx += (x - cx) * k; cy += (y - cy) * k;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !ok.matches) { if (shown) hide(); return; }
      way += Math.abs(e.clientX - x) + Math.abs(e.clientY - y);
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; cx = x; cy = y; way = 0; }
      look();
      if (way > STEP) { way = 0; n = (n + 1) % HELLO.length; const [w, lang] = HELLO[n]!; text.textContent = w; text.lang = lang; }
      if (!frame) { last = performance.now() - 16; frame = requestAnimationFrame(tick); }
    };
    let queued = false;
    const scroll = () => { if (!shown || queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (shown) look(); }); };
    addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', scroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide); ok.addEventListener('change', hide);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', move); removeEventListener('scroll', scroll);
      document.documentElement.removeEventListener('pointerleave', hide); ok.removeEventListener('change', hide);
    };
  }, []);
  return (
    <div ref={root} aria-hidden data-state="off" className="cursor no-print">
      <span ref={word} lang="uz" className="cursor-word">Salom</span>
    </div>
  );
}
