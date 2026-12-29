import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Member, Post } from '@/lib/api';
import { date, dayTime, href, position, type Dict, type Locale } from '@/lib/i18n';
import { sizes as widths, thrifty } from '@/lib/shots';
import { Logo } from './logo';

export function Img({ src, alt, className, sizes = '100vw', eager }: { src: string; alt: string; className?: string; sizes?: string; eager?: boolean }) {
  const local = /^\/uploads\/.+\.webp$/.test(src);
  return (
    // Rasmlar API'da allaqachon webp qilib siqilgan: next/image kerak emas.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"
      {...(local ? { srcSet: widths(src), sizes: thrifty(sizes) } : {})} />
  );
}

/** Sarlavha ostidagi raqamlar */
export function Facts({ list }: { list: [n: string, name: string][] }) {
  return <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">{list.map(([n, t]) => <div key={t} className="flex max-w-[12rem] flex-col-reverse justify-end"><dt className="mt-1.5 text-[0.9375rem] leading-snug text-onsoft">{t}</dt><dd className="font-display text-[clamp(1.9rem,3.2vw,3.25rem)] leading-none whitespace-nowrap text-onhi tabular-nums">{n}</dd></div>)}</dl>;
}

/** Uzun sahifa qismlariga o'tish: sarlavha ostidagi yorliqlar */
export function Tabs({ list, name }: { list: [id: string, name: string][]; name: string }) {
  if (list.length < 2) return null;
  return <nav aria-label={name} className="tabs no-print">{list.map(([id, n]) => <a key={id} href={`#${id}`} className="tab whitespace-nowrap">{n}</a>)}</nav>;
}

/** Nomi chapda, mazmuni o'ngda turadigan qism: qidiruv, ochiq ma'lumotlar, maxfiylik */
export function Band({ id, name, n, children }: { id: string; name: string; n?: number; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-12 gap-y-6 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <h2 id={id} className="h-sec scroll-mt-28 self-start lg:sticky lg:top-28">{name}{n !== undefined && <span className="ml-3 text-xl font-semibold tracking-normal text-muted tabular-nums">{n}</span>}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const zoom = 'transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100';
const Cover = ({ p, sizes, eager, className = '' }: { p: Post; sizes: string; eager?: boolean; className?: string }) => (p.cover ? <Img src={p.cover} alt="" eager={eager} sizes={sizes} className={`object-[50%_30%] ${zoom} ${className}`} /> : <Logo className="m-auto size-20 opacity-90" />);
const SIZES = (big?: boolean) => (big ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw');

/** Suratli xabar: yumaloq surat, sarlavhasi ostida, qutisiz. `big`: eng yangisi, butun qatorda, yalpiz kartada. `h`: sarlavha darajasi */
export function PostCard({ p, l, big, h: H = 'h2' }: { p: Post; l: Locale; big?: boolean; h?: 'h2' | 'h3' }) {
  return (
    <article className={`group relative flex ${big ? 'flex-col overflow-visible! bg-mint sm:col-span-full lg:flex-row lg:items-stretch' : 'flex-col overflow-visible! rounded-none!'}`} style={big ? { borderRadius: '2.5rem' } : undefined}>
      <div className={`relative flex overflow-clip bg-leaf transition-[border-radius] duration-300 [&>img:not(.m-auto)]:absolute [&>img:not(.m-auto)]:inset-0 [&>img:not(.m-auto)]:size-full [&>img:not(.m-auto)]:object-cover ${big ? 'aspect-[3/2] rounded-[2.5rem] lg:w-[56%]' : 'aspect-[3/2] rounded-[2rem] group-hover:rounded-[3.5rem]'}`}><Cover p={p} eager={big} sizes={SIZES(big)} /></div>
      <div className={big ? 'min-w-0 flex-1 self-center p-6 sm:p-9 lg:p-12' : 'px-2 pt-4 pb-5'}>
        <time dateTime={p.publishedAt} className={big ? 'font-bold' : 'text-[0.9375rem] font-semibold text-muted'}>{date(l, p.publishedAt)}</time>
        <H className={`mt-2 text-pretty break-words ${big ? 'disp text-[clamp(1.5rem,2.7vw,2.75rem)] leading-[1.14]' : 'title text-[1.3rem] leading-[1.24]'}`}>
          <Link href={href(l, `/news/${p.slug}`)} className="line-clamp-5 underline decoration-transparent decoration-3 underline-offset-[0.16em] transition-colors duration-200 group-hover:decoration-current after:absolute after:inset-0">{p.title}</Link>
        </H>
        {big && p.excerpt && <p className="mt-4 line-clamp-3 max-w-[56ch] text-lg">{p.excerpt}</p>}
      </div>
    </article>
  );
}
/** Tadbir va e'lon qatori: chapda yirik kun, o'ngda sarlavha */
export function PostRow({ p, l, d }: { p: Post; l: Locale; d: Dict }) {
  const at = p.eventAt ?? p.publishedAt, { day, month, time } = dayTime(l, at), soon = !!p.eventAt && +new Date(p.eventAt) > Date.now();
  return (
    <li className="group relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4 py-6 transition-colors duration-150 hover:bg-hover active:bg-hover mb-3 rounded-[2rem] bg-mist px-4 sm:gap-x-8 sm:grid-cols-[8rem_minmax(0,1fr)_2rem] sm:py-5 sm:pr-7 sm:pl-5">
      <time dateTime={at} title={date(l, at)} className="flex flex-col gap-x-3 leading-tight items-center justify-center self-center rounded-full bg-mint text-center group-hover:bg-paper max-sm:size-19 sm:size-32 sm:flex-col">
        <span className="disp tabular-nums text-[1.6rem] leading-none sm:text-[2.6rem]">{day}</span>
        <span className="font-semibold text-xs leading-tight sm:text-sm">{month}{p.eventAt && <span className="block tabular-nums">{time}</span>}</span>
      </time>
      <div className="min-w-0 self-center">
        {soon && <p className="r-btn mb-2 w-fit bg-mint px-2.5 py-1 text-sm leading-tight font-bold group-hover:bg-pine group-hover:text-white">{d.soon}</p>}
        <h2 className="title text-xl leading-[1.18] text-pretty break-words sm:text-2xl"><Link href={href(l, `/news/${p.slug}`)} className="after:absolute after:inset-0">{p.title}</Link></h2>
        {p.excerpt && <p className="mt-2 line-clamp-2 max-w-[80ch] text-muted group-hover:text-onhover">{p.excerpt}</p>}
      </div>
      <ArrowRight size={28} aria-hidden className="self-center transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" />
    </li>
  );
}

/** Surati yo'q odamning ismidan ikki harf: "Azizova Nodira" → "AN" */
export const initials = (name: string) => name.split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
/** Odam surati. Surati yo'qda ismining bosh harflari */
export function Face({ src, name, sizes = '96px', eager, className }: { src: string | null; name: string; sizes?: string; eager?: boolean; className: string }) {
  return src ? <Img src={src} alt="" sizes={sizes} eager={eager} className={`${className} shrink-0 bg-leaf object-cover object-top`} />
    : <span aria-hidden className={`${className} @container grid shrink-0 place-items-center bg-pine text-mint`}><span className="text-[max(1.125rem,36cqw)] leading-none disp">{initials(name)}</span></span>;
}

/** Xodim kartasi: surati, ismi, lavozimi. Butun karta uning sahifasini ochadi, email alohida bosiladi */
export function PersonCard({ m, l, d }: { m: Omit<Member, 'id'> & { id: number | null; unit?: string; href?: string }; l: Locale; d: Dict }) {
  const post = m.position && position(d, m.position);
  return (
    <li className="card-link group relative flex min-h-30 leading-snug items-center pl-4">
      <Face src={m.photo} name={m.name} sizes="120px" className="size-22 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
        <Link href={href(l, m.href ?? `/teacher/${m.id}`)} className="block text-[1.0625rem] leading-[1.2] title text-pretty after:absolute after:inset-0">{m.name}</Link>
        {post && <p className="mt-1.5 text-[0.9375rem] leading-snug text-muted">{post}</p>}
        {m.unit && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{m.unit}</p>}
        {m.email && <a href={`mailto:${m.email}`} className="qlink relative mt-1 block py-0.5 text-sm leading-snug text-link wrap-anywhere"><Email>{m.email}</Email></a>}
      </div>
    </li>
  );
}
export const PEOPLE = 'wall grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))]';

export function Pager({ page, total, size, d, make }: { page: number; total: number; size: number; d: Dict; make: (p: number) => string }) {
  const last = Math.max(1, Math.ceil(total / size));
  if (last === 1) return null;
  return (
    <nav aria-label={d.page} className="mt-12 flex items-center gap-4">
      {page > 1 ? <Link className="btn-line" href={make(page - 1)}><ChevronLeft size={18} aria-hidden />{d.prev}</Link> : null}
      <span className="text-muted">{page} / {last}</span>
      {page < last ? <Link className="btn-line" href={make(page + 1)}>{d.next}<ChevronRight size={18} aria-hidden /></Link> : null}
    </nav>
  );
}

/** "G9-A", "Zakovat-4" kabi raqamlar chiziqchasidan ikkiga bo'linmaydi */
export const whole = (text = '') => text.split(/(\S+-\S+)/).map((x, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{x}</span> : x));

/** Uzun manzil sig'masa, harf o'rtasidan emas, @ oldidan bo'linadi */
export const Email = ({ children }: { children: string }) => { const at = children.indexOf('@'); return at < 1 ? children : <>{children.slice(0, at)}<wbr />{children.slice(at)}</>; };
