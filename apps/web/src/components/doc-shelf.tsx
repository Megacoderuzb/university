'use client';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Eye, X } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';

export type Doc = { title: string; url: string; type: string };
type T = { view: string; download: string; newTab: string; loading: string; open: string; close: string; prev: string; next: string };

const TONE: Record<string, string> = { PDF: '#b3261e', DOC: '#1d5fae', XLS: '#1b7a43', PPT: '#b4540a', JPG: '#6b3fa0', MP4: '#6b3fa0', MP3: '#6b3fa0' };
/** Burchagi buklangan varaq, ustida fayl turi */
function Sheet({ type, big }: { type: string; big?: boolean }) {
  return (
    <span aria-hidden className={`relative grid shrink-0 place-items-center ${big ? 'h-24 w-19' : 'h-14 w-11'}`}>
      <svg viewBox="0 0 44 56" className="absolute inset-0 size-full"><path d="M4 1h25l14 14v36a4 4 0 0 1-4 4H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3Z" fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth="1.5" /><path d="M29 1v11a3 3 0 0 0 3 3h11" fill="none" stroke="var(--color-line)" strokeWidth="1.5" /></svg>
      <span className={`relative mt-[35%] rounded-[3px] px-1 font-semibold tracking-wide text-white ${big ? 'text-sm' : 'text-[0.625rem] leading-4'}`} style={{ background: TONE[type] ?? 'var(--color-link)' }}>{type}</span>
    </span>
  );
}
/** Brauzer PDF'ni sahifa ichida ko'rsata oladimi: telefon brauzerlarida bunday emas, ularda hujjat o'z oynasida ochiladi */
const canShow = () => navigator.pdfViewerEnabled && matchMedia('(min-width: 60rem) and (pointer: fine)').matches;
const own = (url: string) => url.startsWith('/uploads/') || url.startsWith('https://uzswlu.uz/');
const readable = (x: Doc) => x.type === 'PDF' && own(x.url);

function Frame({ doc, t, className }: { doc: Doc; t: T; className: string }) {
  return <div className={`relative bg-mist ${className}`}><p className="absolute inset-0 grid place-items-center text-muted">{t.loading}…</p><iframe key={doc.url} src={`${doc.url}#view=FitH`} title={doc.title} loading="lazy" className="absolute inset-0 size-full border-0" /></div>;
}

/** Hujjatlar javoni. PDF shu yerning o'zida, oynada o'qiladi; boshqa fayllar yuklab olinadi */
export function DocShelf({ docs, t, inline }: { docs: Doc[]; t: T; inline?: boolean }) {
  const [at, setAt] = useState(-1), [show, setShow] = useState(false), box = useRef<HTMLDialogElement>(null);
  useEffect(() => { setShow(canShow()); }, []);
  const list = docs.filter(readable), now = list[at];
  const open = (e: MouseEvent, x: Doc) => {
    if (!readable(x) || !canShow() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); setAt(list.indexOf(x)); box.current?.showModal();
  };
  const [only] = docs;
  if (inline && only) {
    return (
      <div className="overflow-hidden rounded-2xl border border-line">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 bg-mist p-4 sm:p-6">
          <Sheet type={only.type} big={!show} />
          <p className="min-w-[12rem] flex-1 text-lg leading-snug font-semibold text-pretty">{only.title}</p>
          <a href={only.url} target="_blank" rel="noopener noreferrer" className={show && readable(only) ? 'btn-line' : 'btn-main max-sm:w-full'}>{show && readable(only) ? t.newTab : only.type === 'PDF' || only.type === 'WEB' ? t.open : t.download}<ArrowUpRight size={18} aria-hidden /></a>
        </div>
        {show && readable(only) && <Frame doc={only} t={t} className="h-[min(80vh,60rem)] border-t border-line" />}
      </div>
    );
  }
  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3.5">
        {docs.map((x, i) => {
          const Icon = readable(x) ? Eye : x.type === 'WEB' || !own(x.url) ? ArrowUpRight : Download;
          return (
            <li key={i}>
              <a href={x.url} target="_blank" rel="noopener noreferrer" onClick={(e) => open(e, x)} className="card-link group flex h-full items-center gap-4 rounded-xl p-4">
                <Sheet type={x.type} />
                <span className="min-w-0 flex-1 leading-snug font-medium text-pretty wrap-anywhere">{x.title}</span>
                <Icon size={19} aria-hidden className="shrink-0 text-link" />
              </a>
            </li>
          );
        })}
      </ul>
      <dialog ref={box} aria-label={now?.title} onClose={() => setAt(-1)} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="reader-box m-auto h-[92dvh] max-h-none w-[min(72rem,94vw)] max-w-none overflow-hidden rounded-2xl bg-paper p-0 text-ink">
        {now && (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-line py-2.5 pr-3 pl-5">
              <p className="line-clamp-2 min-w-0 flex-1 leading-snug font-semibold">{now.title}</p>
              {list.length > 1 && <span className="flex items-center text-sm text-muted tabular-nums"><button type="button" aria-label={t.prev} disabled={at === 0} onClick={() => setAt(at - 1)} className="icon-btn disabled:opacity-30"><ChevronLeft aria-hidden /></button>{at + 1} / {list.length}<button type="button" aria-label={t.next} disabled={at === list.length - 1} onClick={() => setAt(at + 1)} className="icon-btn disabled:opacity-30"><ChevronRight aria-hidden /></button></span>}
              <a href={now.url} target="_blank" rel="noopener noreferrer" className="btn-line shrink-0">{t.newTab}<ArrowUpRight size={17} aria-hidden /></a>
              <button type="button" aria-label={t.close} onClick={() => box.current?.close()} className="icon-btn shrink-0"><X aria-hidden /></button>
            </div>
            <Frame doc={now} t={t} className="min-h-0 flex-1" />
          </div>
        )}
      </dialog>
    </>
  );
}
