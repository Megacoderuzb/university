import type { ReactNode } from 'react';
import type { Look } from '@/lib/look';
import { Arcade } from './heads';
import { Letter, LetterTile, StarTile } from './koshin';

const MARKS = ['?', '¿', '？', '؟'] as const;
type P = { title: string; text: string; marks?: readonly string[]; children: ReactNode };

function LostKoshin({ title, text, marks = MARKS, children }: P) {
  return (
    <section className="mosaic">
      <div className="say on-dark col-span-full bg-pine text-white md:col-span-5 md:row-span-3"><h1 className="h-page">{title}</h1><p className="mt-5 max-w-[46ch] text-lg text-white/85">{text}</p>{children}</div>
      {marks.map((c, i) => <LetterTile key={i} c={c} tone={(['mint', 'sand', 'sky', 'leaf'] as const)[i]!} className={i ? '' : 'md:col-span-2 md:row-span-2'} />)}
      <StarTile id="yoq" className="col-span-2 max-md:hidden" />
    </section>
  );
}
function LostSaroy({ title, text, marks = MARKS, children }: P) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-linear-to-br from-pine-deep via-pine to-link text-white">
      <Arcade id="yoq" className="-z-10 text-mint/14" />
      <div className="wrap grid min-h-[min(80svh,46rem)] items-end gap-x-16 gap-y-12 pt-[calc(var(--bar)+3rem)] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="self-center lg:pb-16"><h1 className="h-page">{title}</h1><p className="mt-5 max-w-[46ch] text-lg text-white/85 lg:text-xl">{text}</p>{children}</div>
        <div aria-hidden className="grid grid-cols-4 items-end gap-2.5 lg:gap-3.5">{marks.map((c, i) => <span key={i} className={`arch grid w-full place-items-center bg-white/10 text-mint [container-type:size] ${['h-40 lg:h-72', 'h-32 lg:h-56', 'h-36 lg:h-64', 'h-28 lg:h-48'][i]}`}><Letter c={c} /></span>)}</div>
      </div>
    </section>
  );
}
function LostOvoz({ title, text, marks = MARKS, children }: P) {
  return (
    <section className="head-light overflow-clip rounded-b-[2rem] bg-leaf text-ink lg:rounded-b-[3rem]">
      <div className="wrap grid items-center gap-x-14 gap-y-10 pt-[calc(var(--bar)+2rem)] pb-12 lg:min-h-[34rem] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:pb-16">
        <div><h1 className="h-page">{title}</h1><p className="mt-5 max-w-[46ch] text-lg text-onsoft lg:text-xl">{text}</p>{children}</div>
        <div aria-hidden className="grid grid-cols-4 gap-2 lg:grid-cols-2 lg:gap-3">{marks.map((c, i) => <span key={i} className={`grid aspect-square place-items-center rounded-full [container-type:size] ${['bg-mint', 'bg-sand', 'bg-sky', 'bg-paper'][i]}`}><Letter c={c} /></span>)}</div>
      </div>
    </section>
  );
}
/** Topilmagan sahifa va xato sahifasining boshi */
export function Lost({ look, ...x }: P & { look: Look }) {
  const View = { koshin: LostKoshin, saroy: LostSaroy, ovoz: LostOvoz }[look];
  return <View {...x} />;
}
