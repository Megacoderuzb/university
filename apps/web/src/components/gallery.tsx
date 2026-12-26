'use client';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Dict } from '@/lib/i18n';
import { Img } from './ui';

/** Suratlar: bosilsa butun ekranda ochiladi, strelka va Esc klaviaturada ham ishlaydi. `sheets`: buklet betlari, tik va kesilmagan */
export function Gallery({ shots, name, d, sheets }: { shots: string[]; name: string; sheets?: boolean; d: Pick<Dict, 'photos' | 'close' | 'prev' | 'next'> }) {
  const box = useRef<HTMLDialogElement>(null), [at, setAt] = useState(0), n = shots.length;
  const go = (step: number) => setAt((i) => (i + step + n) % n), alt = (i: number) => `${name}, ${i + 1}/${n}`;
  return (
    <section aria-label={d.photos} className={sheets ? '' : 'no-print mt-10'}>
      <ul className={`grid gap-3 sm:gap-4 ${sheets ? 'grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))]' : n === 1 ? '' : 'grid-cols-2'}`}>
        {shots.map((src, i) => (
          <li key={src} className={!sheets && n > 1 && n % 2 && !i ? 'col-span-2' : ''}>
            <button type="button" aria-label={alt(i)} onClick={() => { setAt(i); box.current?.showModal(); }} className={`group block w-full cursor-zoom-in overflow-hidden rounded-xl bg-mist ${sheets ? 'aspect-[3/4] border border-line' : n % 2 && !i ? 'aspect-video' : 'aspect-[3/2]'}`}>
              <Img src={src} alt="" sizes={sheets ? '(min-width: 640px) 240px, 50vw' : '(min-width: 1024px) 800px, 100vw'} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={box} aria-label={d.photos} onClick={(e) => e.target === e.currentTarget && box.current?.close()} onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }} className="on-dark m-0 size-full max-h-none max-w-none bg-pine-deep text-white backdrop:bg-pine-deep">
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-3 p-3 sm:p-5">
          <div className="flex items-center justify-between gap-4"><p aria-live="polite" className="pl-2 tabular-nums">{at + 1} / {n}</p>
            <div className="flex gap-1">
              {n > 1 && <><button type="button" aria-label={d.prev} onClick={() => go(-1)} className="icon-btn hover:bg-white/10 hover:text-mint"><ChevronLeft size={26} /></button><button type="button" aria-label={d.next} onClick={() => go(1)} className="icon-btn hover:bg-white/10 hover:text-mint"><ChevronRight size={26} /></button></>}
              <button type="button" aria-label={d.close} onClick={() => box.current?.close()} className="icon-btn hover:bg-white/10 hover:text-mint"><X size={24} /></button>
            </div>
          </div>
          <Img src={shots[at]!} alt={alt(at)} sizes="100vw" className="size-full object-contain" />
        </div>
      </dialog>
    </section>
  );
}
