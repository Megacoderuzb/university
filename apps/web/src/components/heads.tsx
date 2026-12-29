import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { live } from '@/lib/live';
import { picture, thrifty, type Shot, type Still as StillName } from '@/lib/shots';
import type { Tongue } from '@/lib/tongues';
import { fit, Letter, lettersFor } from './letters';
import { Face, Img } from './ui';

export type HeadProps = {
  l: Locale; d: Dict; crumbs?: { name: string; to?: string }[]; title: string; lead?: ReactNode; shot?: Shot; src?: string;
  /** Bo'limning asosiy sahifasi: surati kattaroq */ big?: boolean;
  /** Suratsiz va past: qidiruv, xarita, yangiliklar */ plain?: boolean;
  /** Odam sahifasi */ portrait?: { src: string | null; name: string };
  /** Surat o'rnidagi boshqa bo'lak */ art?: ReactNode;
  /** Yangilik surati */ cover?: string;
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

/** Saytning tayyor surati. Admin paneldagi «Suratlar»da almashtirilgan bo'lsa, o'sha chiqadi */
export const Picture = ({ name, eager, sizes, className }: { name: Shot | StillName; eager?: boolean; sizes: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img {...picture(name, live().shots)} sizes={thrifty(sizes)} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={className} />
);
export const Shoot = ({ shot, className = 'object-[50%_35%]', ...x }: { shot: Shot; eager?: boolean; sizes: string; className?: string }) => <Picture name={shot} className={className} {...x} />;

/** Sarlavha kattaligi: uzunligiga qarab, eng uzun so'zi ustuniga sig'adigan qilib */
const size = (title: string, l: Locale, k = 1) => { const n = title.length * (l === 'cn' ? 2.2 : 1), [top, cap] = n > 110 ? [2.1, 2.25] : n > 62 ? [2.9, 3.1] : n > 30 ? [4, 4.25] : [5.4, 5.75]; return { ...fit(title), '--top': `${top * k}vw`, '--cap': `${cap * k}rem` }; };

/** Har bir ichki sahifaning boshi: och yalpiz maydonda yirik sarlavha, yonida cho'zinchoq surat va tilning harfi yozilgan doira */
export function PageHead({ l, d, crumbs = [], title, lead, shot, src, big, plain, portrait, art, cover, tongues, children }: HeadProps) {
  const [a, b] = lettersFor(title, tongues), photo = cover || src, pic = !plain && !portrait && !art && (photo || shot);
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
        ) : portrait ? <Face src={portrait.src} name={portrait.name} sizes="256px" eager className="size-40 rounded-full max-sm:order-first sm:size-52 lg:size-64" />
          : art ? <div className="relative size-40 overflow-hidden rounded-full max-sm:order-first [container-type:size] sm:size-52 lg:size-64">{art}</div>
          : <div aria-hidden className="flex -space-x-4 max-sm:hidden">{([[a, 'bg-mint'], [b, 'bg-paper']] as const).map(([c, tone], i) => <span key={i} className={`grid size-24 place-items-center rounded-full [container-type:size] lg:size-32 ${tone}`}><Letter c={c} /></span>)}</div>}
      </div>
    </div>
  );
}
