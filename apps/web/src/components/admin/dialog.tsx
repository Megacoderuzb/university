'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';

type Ask = { title: string; text?: string; yes: string; danger?: boolean; input?: { label: string; value: string } };
let show: (q: Ask) => Promise<string | null> = async () => null;

/** Tasdiq so'raydi: `yes` tugmadagi amal nomi ("Öçiriş") */
export const sure = async (title: string, yes: string, text?: string, danger = true) => (await show({ title, yes, text, danger })) !== null;
/** Bitta qator matn so'raydi. Bekor qilinsa null */
export const askText = (title: string, yes: string, label: string, value = '') => show({ title, yes, input: { label, value } });

/** Panelda bitta turadi, `sure` va `askText` shu oynani ochadi */
export function DialogHost() {
  const box = useRef<HTMLDialogElement>(null), done = useRef<(v: string | null) => void>(() => {}), [q, setQ] = useState<Ask | null>(null);
  useEffect(() => {
    show = (x) => new Promise((resolve) => { done.current(null); done.current = resolve; setQ(x); });
    return () => { show = async () => null; };
  }, []);
  useEffect(() => { if (q) box.current?.showModal(); }, [q]);
  const end = (v: string | null) => { done.current(v); done.current = () => {}; box.current?.close(); };
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); end(String(new FormData(e.currentTarget).get('value') ?? '').trim()); };
  return (
    <dialog ref={box} aria-labelledby="ask-title" onClose={() => { end(null); setQ(null); }} onClick={(e) => e.target === e.currentTarget && end(null)} className="one-pane m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-paper p-0 text-ink shadow-2xl backdrop:bg-pine-deep/60">
      {q && (
        <form onSubmit={submit} className="space-y-4 p-6">
          <h2 id="ask-title" className="font-sans text-xl leading-snug font-semibold wrap-anywhere">{q.title}</h2>
          {q.text && <p className="text-muted">{q.text}</p>}
          {q.input && <div><label className="label" htmlFor="ask-value">{q.input.label}</label><input id="ask-value" name="value" className="field" defaultValue={q.input.value} autoFocus /></div>}
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button type="button" className="btn-line" autoFocus={!q.input} onClick={() => end(null)}>Bekor qiliş</button>
            <button className={q.danger ? 'btn-main bg-[#a3231f] hover:bg-[#7f1a17]' : 'btn-main'}>{q.yes}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
