import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Member, Post } from '@/lib/api';
import type { Shot } from '@/lib/shots';
import { date, dayTime, dict, href, position, type Dict, type Locale } from '@/lib/i18n';
import { Logo } from './logo';

export function Img({ src, alt, className, sizes = '100vw', eager }: { src: string; alt: string; className?: string; sizes?: string; eager?: boolean }) {
  const local = /^\/uploads\/.+\.webp$/.test(src);
  return (
    // Rasmlar API'da allaqachon webp qilib siqilgan: next/image kerak emas.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"
      {...(local ? { srcSet: `${src.replace(/\.webp$/, '-640.webp')} 640w, ${src} 1920w`, sizes } : {})} />
  );
}

export function Crumbs({ l, d, items }: { l: Locale; d: Dict; items: { name: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-white/75">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {[{ name: d.home, to: '/' }, ...items].map((c, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2 wrap-anywhere">
            {i > 0 && <ChevronRight size={14} aria-hidden className="shrink-0" />}
            {c.to ? <Link href={href(l, c.to)} className="qlink hover:text-mint">{c.name}</Link> : <span>{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Peştoq ravog'i ichidagi surat: pastki yozuvdagi naqshning o'zi. Surat bezak, mazmuni sarlavhada */
export function Arch({ shot, src, eager, className = '' }: { shot?: Shot; src?: string; eager?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden viewBox="0 0 380 260" preserveAspectRatio="none" className="absolute inset-0 size-full translate-x-3 -translate-y-3 text-mint/45 sm:translate-x-4 sm:-translate-y-4"><path d="M0 260V150C0 78 96 52 190 1c94 51 190 77 190 149v110" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
      <div className="arch aspect-[380/260] bg-pine-deep">
        {src ? <Img src={src} alt="" eager={eager} sizes="(min-width: 1024px) 576px, 100vw" className="size-full object-cover" />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={`/surat/${shot}-1400.webp`} srcSet={`/surat/${shot}-700.webp 700w, /surat/${shot}-1400.webp 1400w`} sizes="(min-width: 1024px) 576px, 100vw" alt="" fetchPriority={eager ? 'high' : undefined} decoding="async" className="size-full object-cover" />}
      </div>
    </div>
  );
}

/**
 * Har bir ichki sahifaning boshi: to'q yashil fon, sarlavha va ravoq ichidagi surat.
 * `big`: bo'limning asosiy sahifasi, surati telefonda ham chiqadi. `art`: surat o'rnidagi boshqa bezak. `portrait`: odam sahifasi, ravoqda uning surati. `plain`: pastida shu fonda davom etadigan qator bor (bo'lim tugmalari).
 */
export function PageHead({ l, d, crumbs = [], title, lead, shot, src, big, plain, portrait, art, children }: { l: Locale; d: Dict; crumbs?: { name: string; to?: string }[]; title: string; lead?: ReactNode; shot?: Shot; src?: string; big?: boolean; plain?: boolean; portrait?: { src: string | null; name: string }; art?: ReactNode; children?: ReactNode }) {
  const photo = !!(shot || src || art);
  if (portrait) {
    return (
      <div className="on-dark relative isolate overflow-hidden border-t border-white/12 bg-pine text-white">
        <div className="wrap pt-7 sm:pt-9">
          <Crumbs l={l} d={d} items={crumbs} />
          <div className="grid items-end gap-x-14 gap-y-8 md:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="self-center pb-10 max-md:order-last sm:pb-14"><h1 className="h-page max-w-[18ch] text-pretty">{title}</h1>{children}</div>
            <Face src={portrait.src} name={portrait.name} sizes="272px" className="arch aspect-[4/5] w-44 max-md:mt-1 max-md:rounded-xl md:w-full" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="on-dark relative isolate overflow-hidden border-t border-white/12 bg-pine text-white">
      {!photo && <svg aria-hidden viewBox="0 0 1200 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-40 w-full text-pine-deep/35 lg:h-52">{[-40, 390, 820].map((x) => <path key={x} transform={`translate(${x} 0)`} fill="currentColor" d="M0 260V150C0 78 96 52 190 6c94 46 190 72 190 144v110Z" />)}</svg>}
      <div className={`wrap grid gap-x-14 ${photo ? (big ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)]' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]') : ''}`}>
        <div className={`pt-7 sm:pt-9 lg:self-center ${plain ? 'pb-7 sm:pb-9' : photo && big ? 'pb-6 lg:pb-12' : 'pb-10 sm:pb-14'}`}>
          <Crumbs l={l} d={d} items={crumbs} />
          <h1 className={`max-w-[26ch] break-words ${title.length > 70 ? 'text-[clamp(1.6rem,2.6vw,2.5rem)] leading-[1.15]' : 'h-page'}`}>{title}</h1>
          {lead && <div className="mt-4 max-w-[56ch] text-lg text-pretty text-white/85">{lead}</div>}
          {children}
        </div>
        {art ? <div className="mt-10 self-end max-lg:hidden">{art}</div> : photo && <Arch shot={shot} src={src} eager className={`self-end ${big ? 'mt-4 lg:mt-12' : 'mt-10 max-lg:hidden'}`} />}
      </div>
    </div>
  );
}

/** Sarlavha ostidagi raqamlar */
export function Facts({ list }: { list: [n: string, name: string][] }) {
  return <dl className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(min(100%,5.75rem),1fr))] gap-x-5 gap-y-5 sm:flex sm:flex-wrap sm:gap-x-10">{list.map(([n, t]) => <div key={t} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-[0.9375rem] leading-snug text-white/80">{t}</dt><dd className="font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-none text-mint tabular-nums">{n}</dd></div>)}</dl>;
}

/** Nomi chapda, mazmuni o'ngda turadigan qism: qidiruv, ochiq ma'lumotlar, maxfiylik */
export function Band({ id, name, n, children }: { id: string; name: string; n?: number; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-12 gap-y-4 border-t border-line pt-7 first:border-t-0 first:pt-0 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <h2 id={id} className="scroll-mt-28 self-start text-2xl leading-tight lg:sticky lg:top-28">{name}{n !== undefined && <span className="ml-2 font-sans text-base text-muted tabular-nums">{n}</span>}</h2>
      <div className="min-w-0 max-w-[52rem]">{children}</div>
    </section>
  );
}

/** Suratli xabar. `big`: ro'yxatdagi eng yangisi, ikki ustun va ikki qatorni egallaydi */
export function PostCard({ p, l, big }: { p: Post; l: Locale; big?: boolean }) {
  return (
    <article className={`group relative flex flex-col ${big ? 'sm:col-span-2 lg:row-span-2' : ''}`}>
      <div className={`overflow-hidden rounded-xl bg-pine ${big ? 'aspect-[3/2] lg:aspect-auto lg:min-h-0 lg:flex-1 lg:basis-96' : 'aspect-[3/2]'}`}>
        {p.cover ? <Img src={p.cover} alt="" eager={big} sizes={big ? '(min-width: 1024px) 800px, 100vw' : '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw'} className="size-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
          : <div className="grid size-full place-items-center" aria-hidden><Logo className="size-20 opacity-80" /></div>}
      </div>
      <time dateTime={p.publishedAt} className="mt-4 text-sm text-muted">{date(l, p.publishedAt)}</time>
      <h2 className={`mt-1.5 text-pretty break-words ${big ? 'text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.15]' : 'font-sans text-lg leading-snug font-semibold'}`}>
        <Link href={href(l, `/news/${p.slug}`)} className="line-clamp-4 underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-150 group-hover:decoration-current after:absolute after:inset-0">{p.title}</Link>
      </h2>
      {p.excerpt && <p className={`mt-2 text-muted ${big ? 'line-clamp-3 max-w-[65ch] sm:text-lg' : 'line-clamp-2 text-[0.9375rem]'}`}>{p.excerpt}</p>}
    </article>
  );
}

/** E'lon va tadbir: kuni va soati chapda. Afishasi matnni takrorlaydi, shuning uchun ro'yxatda chiqmaydi */
export function PostRow({ p, l, d }: { p: Post; l: Locale; d: Dict }) {
  const at = p.eventAt ?? p.publishedAt, { day, month, time } = dayTime(l, at), soon = !!p.eventAt && +new Date(p.eventAt) > Date.now();
  return (
    <li className="group relative grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 border-b border-line py-6 transition-colors duration-150 hover:bg-tint sm:grid-cols-[7rem_minmax(0,1fr)_1.5rem] sm:gap-x-8">
      <time dateTime={at} title={date(l, at)} className={`flex flex-col items-center justify-center self-start rounded-lg py-3 text-center leading-tight ${soon ? 'bg-pine text-white' : 'bg-mist'}`}>
        <span className="font-display text-4xl leading-none tabular-nums">{day}</span><span className="mt-1.5 text-sm">{month}</span>{p.eventAt && <span className={`mt-0.5 text-sm font-semibold tabular-nums ${soon ? 'text-mint' : ''}`}>{time}</span>}
      </time>
      <div className="min-w-0 self-center">
        {soon && <p className="mb-1 text-sm font-semibold text-link">{d.soon}</p>}
        <h2 className="font-sans text-lg leading-snug font-semibold text-pretty break-words sm:text-xl"><Link href={href(l, `/news/${p.slug}`)} className="qlink after:absolute after:inset-0 group-hover:decoration-current">{p.title}</Link></h2>
        {p.excerpt && <p className="mt-1.5 line-clamp-2 max-w-[75ch] text-[0.9375rem] text-muted">{p.excerpt}</p>}
      </div>
      <ChevronRight size={20} aria-hidden className="self-center text-link transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" />
    </li>
  );
}

/** Surati yo'q odamning ismidan ikki harf: "Azizova Nodira" → "AN" */
const initials = (name: string) => name.split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
/** Odam surati. Surati yo'qda ismining bosh harflari */
export function Face({ src, name, sizes = '96px', className }: { src: string | null; name: string; sizes?: string; className: string }) {
  return src ? <Img src={src} alt="" sizes={sizes} className={`${className} shrink-0 rounded-xl bg-mist object-cover object-top`} />
    : <span aria-hidden className={`${className} @container grid shrink-0 place-items-center rounded-xl bg-leaf`}><span className="font-display text-[max(1.125rem,34cqw)] leading-none text-pine/75">{initials(name)}</span></span>;
}

/** Xodim kartasi: surati, ismi, lavozimi. Butun karta uning sahifasini ochadi, email alohida bosiladi */
export function PersonCard({ m, l }: { m: Member & { unit?: string }; l: Locale }) {
  const post = m.position && position(dict(l), m.position);
  return (
    <li className="card-link group relative flex items-center gap-4 rounded-2xl p-3 leading-snug">
      <Face src={m.photo} name={m.name} sizes="88px" className="size-22" />
      <div className="min-w-0 flex-1 pr-1">
        <Link href={href(l, `/teacher/${m.id}`)} className="block font-semibold text-pretty after:absolute after:inset-0 after:rounded-2xl">{m.name}</Link>
        {post && <p className="mt-1 text-sm text-muted">{post}</p>}
        {m.unit && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{m.unit}</p>}
        {m.email && <a href={`mailto:${m.email}`} className="qlink relative mt-0.5 block py-0.5 text-sm leading-snug text-link wrap-anywhere"><Email>{m.email}</Email></a>}
      </div>
    </li>
  );
}
export const PEOPLE = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3.5';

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

/** Uzun manzil sig'masa, harf o'rtasidan emas, @ oldidan bo'linadi */
export const Email = ({ children }: { children: string }) => { const at = children.indexOf('@'); return at < 1 ? children : <>{children.slice(0, at)}<wbr />{children.slice(at)}</>; };
