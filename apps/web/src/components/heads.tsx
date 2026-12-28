import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { href, type Dict, type Locale } from '@/lib/i18n';
import type { Shot } from '@/lib/shots';
import type { Tongue } from '@/lib/tongues';
import { fit, Letter, lettersFor } from './koshin';
import { Face, Img } from './ui';

export type HeadProps = {
  l: Locale; d: Dict; crumbs?: { name: string; to?: string }[]; title: string; lead?: ReactNode; shot?: Shot; src?: string;
  /** Bo'limning asosiy sahifasi: surati kattaroq */ big?: boolean;
  /** Suratsiz va past: qidiruv, xarita, yangiliklar */ plain?: boolean;
  /** Odam sahifasi */ portrait?: { src: string | null; name: string };
  /** Surat o'rnidagi boshqa bo'lak */ art?: ReactNode;
  /** Yangilik surati */ cover?: string;
  tone?: 'pine' | 'link' | 'deep';
  /** Sahifa shu tillarga tegishli */ tongues?: Tongue[];
  children?: ReactNode;
};

export function Crumbs({ l, d, items, className = '' }: { l: Locale; d: Dict; items: { name: string; to?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[0.9375rem] font-medium text-onsoft ${className}`}>
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {[{ name: d.home, to: '/' }, ...items].map((c, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2 wrap-anywhere">
            {i > 0 && <ChevronRight size={14} aria-hidden className="shrink-0" />}
            {c.to ? <Link href={href(l, c.to)} className="qlink hover:text-onhi">{c.name}</Link> : <span>{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Saytning o'z suratlari: public/surat */
export const Shoot = ({ shot, eager, sizes, className = 'object-[50%_35%]' }: { shot: Shot; eager?: boolean; sizes: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/surat/${shot}-1400.webp`} srcSet={`/surat/${shot}-700.webp 700w, /surat/${shot}-1400.webp 1400w`} sizes={sizes} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={className} />
);

/** Universitet binosining katta suratlari: public/campus, public/bino */
export const Still = ({ name, sizes, eager, className }: { name: 'campus' | 'bino'; sizes: string; eager?: boolean; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/${name}-1200.webp`} srcSet={`/${name}-640.webp 640w, /${name}-1200.webp 1200w, /${name}-2400.webp 2400w`} sizes={sizes} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={className} />
);

/** Ravoqlar qatori: Saroyning suratsiz joylaridagi naqshi */
export const Arcade = ({ id, size = 120, className = '' }: { id: string; size?: number; className?: string }) => (
  <svg aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`}>
    <defs><pattern id={`r-${id}`} width={size} height={size * 1.4} patternUnits="userSpaceOnUse" viewBox="0 0 100 140"><path d="M8 140V50a42 42 0 0 1 84 0v90M22 140V52a28 28 0 0 1 56 0v88M36 140V54a14 14 0 0 1 28 0v86M0 140h100" fill="none" stroke="currentColor" strokeWidth="1.1" /></pattern></defs>
    <rect width="100%" height="100%" fill={`url(#r-${id})`} />
  </svg>
);

/** Sarlavha kattaligi: uzunligiga qarab, eng uzun so'zi ustuniga sig'adigan qilib */
const size = (title: string, l: Locale, k = 1) => { const n = title.length * (l === 'cn' ? 2.2 : 1), [top, cap] = n > 110 ? [2.1, 2.25] : n > 62 ? [2.9, 3.1] : n > 30 ? [4, 4.25] : [5.4, 5.75]; return { ...fit(title), '--top': `${top * k}vw`, '--cap': `${cap * k}rem` }; };

/** Saroy: surat butun kenglikda, sarlavha uning pastki chetida. Odam va maqsad sahifasida yonida ravoq. «Talaba fest» suratidagi yirik yozuv sarlavha bilan aralashadi, o'rnida boshqa surat */
export function HeadSaroy({ l, d, crumbs = [], title, lead, shot, src, big, plain, portrait, art, cover, tongues, children }: HeadProps) {
  const photo = cover || src, pic = !plain && (photo || shot), side = portrait || art, [a, b] = lettersFor(title, tongues).letters;
  return (
    <div className="on-dark relative isolate overflow-hidden bg-pine text-white">
      {pic ? (
        <div className="absolute inset-0 -z-10 [&>img]:size-full [&>img]:object-cover">
          {photo ? <Img src={photo} alt="" eager sizes="100vw" className="object-[50%_30%]" /> : <Shoot shot={shot === 'talaba' ? 'sayohat' : shot!} eager sizes="100vw" />}
          <span aria-hidden className="absolute inset-0 bg-linear-to-b from-pine-deep/72 via-pine-deep/8 via-34% to-pine-deep/20" /><span aria-hidden className="absolute inset-0 bg-linear-to-r from-pine-deep/55 to-transparent to-62%" />
        </div>
      ) : <><span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-pine-deep via-pine to-link" /><Arcade id="bosh" className="-z-10 text-mint/16" /></>}
      <div className={`wrap flex flex-col justify-end ${plain ? 'pt-[calc(var(--bar)+2rem)] pb-10 lg:pb-14' : `pt-[calc(var(--bar)+3rem)] pb-10 lg:pb-16 ${cover ? 'min-h-[clamp(30rem,76svh,48rem)]' : big ? 'min-h-[clamp(28rem,70svh,43rem)]' : side ? '' : 'min-h-[clamp(23rem,54svh,33rem)]'}`}`}>
        <div className={side ? 'grid items-end gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_auto]' : pic ? 'veil-wide relative' : ''}>
          <div className="min-w-0 @container">
            <Crumbs l={l} d={d} items={crumbs} className="mb-5" />
            <h1 className="h-fit max-w-[22ch] break-words" style={size(title, l)}>{title}</h1>
            {lead && <div className="mt-5 max-w-[56ch] text-lg text-pretty text-onsoft lg:text-xl">{lead}</div>}
            {children}
          </div>
          {side && <div className="arch relative -mb-10 w-44 bg-leaf max-md:order-first max-md:mb-0 sm:w-56 lg:-mb-16 lg:w-72">{portrait ? <Face src={portrait.src} name={portrait.name} sizes="288px" className="aspect-[4/5] w-full" /> : <div className="relative aspect-[4/5] w-full [container-type:size]">{art}</div>}</div>}
          {!side && !pic && !!tongues?.length && <div aria-hidden className="absolute right-[var(--gut)] bottom-0 flex items-end gap-3 max-lg:hidden">{[a, b].map((c, i) => <span key={i} className={`arch grid w-36 place-items-center bg-white/10 [container-type:size] ${i ? 'h-44' : 'h-56'}`}><Letter c={c} className="text-mint" /></span>)}</div>}
        </div>
      </div>
    </div>
  );
}

/** Ovoz: och yalpiz maydonda yirik sarlavha, yonida cho'zinchoq surat va tilning harfi yozilgan doira */
export function HeadOvoz({ l, d, crumbs = [], title, lead, shot, src, big, plain, portrait, art, cover, tongues, children }: HeadProps) {
  const { letters: [a, b] } = lettersFor(title, tongues), photo = cover || src, pic = !plain && !portrait && !art && (photo || shot);
  const bubble = 'absolute grid place-items-center rounded-full [container-type:size]';
  return (
    <div className="head-light relative isolate overflow-clip rounded-b-[2rem] bg-leaf text-ink lg:rounded-b-[3rem]">
      <div className={`wrap grid items-center gap-x-14 gap-y-9 pt-[calc(var(--bar)+1.5rem)] pb-10 lg:pt-[calc(var(--bar)+2rem)] lg:pb-14 ${pic ? (cover ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]' : big ? 'md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]' : 'md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]') : 'sm:grid-cols-[minmax(0,1fr)_auto]'}`}>
        <div className="min-w-0 @container">
          <Crumbs l={l} d={d} items={crumbs} className="mb-5 lg:mb-7" />
          <h1 className="h-fit max-w-[20ch] break-words" style={size(title, l, 0.88)}>{title}</h1>
          {lead && <div className="mt-5 max-w-[52ch] text-lg text-pretty text-onsoft lg:text-xl">{lead}</div>}
          {children}
        </div>
        {pic ? (
          <div className="relative">
            <div className={`relative overflow-hidden bg-mint [&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover ${cover ? 'aspect-[3/2] rounded-[2rem] lg:rounded-[3rem]' : `rounded-full ${big ? 'aspect-[13/10]' : 'aspect-[16/10]'}`}`}>
              {photo ? <Img src={photo} alt="" eager sizes="(min-width: 768px) 50vw, 100vw" className={cover ? 'object-[50%_30%]' : ''} /> : <Shoot shot={shot!} eager sizes="(min-width: 768px) 50vw, 100vw" />}
            </div>
            {!cover && <><span aria-hidden className={`${bubble} -bottom-3 left-0 bg-mint ${big ? 'size-24 lg:size-32' : 'size-20 lg:size-24'}`}><Letter c={a} /></span>{big && <span aria-hidden className={`${bubble} top-0 right-1 size-16 bg-sand lg:size-20`}><Letter c={b} /></span>}</>}
          </div>
        ) : portrait ? <Face src={portrait.src} name={portrait.name} sizes="256px" className="size-40 rounded-full max-sm:order-first sm:size-52 lg:size-64" />
          : art ? <div className="relative size-40 overflow-hidden rounded-full max-sm:order-first [container-type:size] sm:size-52 lg:size-64">{art}</div>
          : <div aria-hidden className="flex -space-x-4 max-sm:hidden">{([[a, 'bg-mint'], [b, 'bg-paper']] as const).map(([c, tone], i) => <span key={i} className={`grid size-24 place-items-center rounded-full [container-type:size] lg:size-32 ${tone}`}><Letter c={c} /></span>)}</div>}
      </div>
    </div>
  );
}
