import type { ReactNode } from 'react';
import { Letter } from './letters';

const MARKS = ['?', '¿', '？', '؟'] as const;
type P = { title: string; text: string; marks?: readonly string[]; children: ReactNode };

/** Topilmagan sahifa va xato sahifasining boshi */
export function Lost({ title, text, marks = MARKS, children }: P) {
  return (
    <section className="head-light overflow-clip rounded-b-[2rem] bg-leaf text-ink lg:rounded-b-[3rem]">
      <div className="wrap grid items-center gap-x-14 gap-y-10 pt-[calc(var(--bar)+2rem)] pb-12 lg:min-h-[34rem] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:pb-16">
        <div><h1 className="h-page">{title}</h1><p className="mt-5 max-w-[46ch] text-lg text-onsoft lg:text-xl">{text}</p>{children}</div>
        <div aria-hidden className="grid grid-cols-4 gap-2 lg:grid-cols-2 lg:gap-3">{marks.map((c, i) => <span key={i} className={`grid aspect-square place-items-center rounded-full [container-type:size] ${['bg-mint', 'bg-sand', 'bg-sky', 'bg-paper'][i]}`}><Letter c={c} /></span>)}</div>
      </div>
    </section>
  );
}
