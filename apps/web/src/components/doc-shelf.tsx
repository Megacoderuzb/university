'use client';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Eye, X } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';

export type Doc = { title: string; url: string; type: string };
type T = { view: string; download: string; newTab: string; loading: string; open: string; close: string; prev: string; next: string };

const TONE: Record<string, string> = { PDF: 'bg-sand', DOC: 'bg-sky', XLS: 'bg-leaf', PPT: 'bg-mint', WEB: 'bg-line' };
/** Fayl turi yozilgan rangli bo'lak */
const Sheet = ({ type, big }: { type: string; big?: boolean }) => <span aria-hidden className={`grid shrink-0 place-items-center disp text-ink ${TONE[type] ?? 'bg-leaf'} ${big ? 'size-24 text-2xl sm:size-30 sm:text-3xl' : 'w-19 text-lg'}`}>{type}</span>;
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
      <div className="r-card overflow-clip bg-mist">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pr-5">
          <Sheet type={only.type} big />
          <p className="min-w-[10rem] flex-1 text-xl leading-snug title text-pretty">{only.title}</p>
          <a href={only.url} target="_blank" rel="noopener noreferrer" className={show && readable(only) ? 'btn-line' : 'btn-main max-sm:mb-5 max-sm:ml-5 max-sm:w-full'}>{show && readable(only) ? t.newTab : only.type === 'PDF' || only.type === 'WEB' ? t.open : t.download}<ArrowUpRight size={18} aria-hidden /></a>
        </div>
        {show && readable(only) && <Frame doc={only} t={t} className="h-[min(80vh,60rem)] border-t border-line" />}
      </div>
    );
  }
  return (
    <>
      {/* Nomi uzun hujjatlar kengroq kartada: tor joyda besh-olti qatorga bo'linib ketadi */}
      <ul className={`wall ${docs.some((x) => x.title.length > 60) ? 'grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))]'}`}>
        {docs.map((x, i) => {
          const Icon = readable(x) ? Eye : x.type === 'WEB' || !own(x.url) ? ArrowUpRight : Download;
          return (
            <li key={i}>
              <a href={x.url} target="_blank" rel="noopener noreferrer" onClick={(e) => open(e, x)} className="card-link group flex h-full min-h-19 items-stretch">
                <Sheet type={x.type} />
                <span className="min-w-0 flex-1 self-center px-4 py-3 leading-snug font-semibold text-pretty wrap-anywhere">{x.title}</span>
                <Icon size={20} aria-hidden className="mr-4 shrink-0 self-center" />
              </a>
            </li>
          );
        })}
      </ul>
      <dialog ref={box} aria-label={now?.title} onClose={() => setAt(-1)} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="reader-box one-pane m-auto h-[92dvh] max-h-none w-[min(72rem,94vw)] max-w-none overflow-hidden bg-paper p-0 text-ink">
        {now && (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 py-2.5 pr-3 pl-5">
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
