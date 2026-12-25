import Link from 'next/link';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Member, Post } from '@/lib/api';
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
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {[{ name: d.home, to: '/' }, ...items].map((c, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2 wrap-anywhere">
            {i > 0 && <ChevronRight size={14} aria-hidden className="shrink-0" />}
            {c.to ? <Link href={href(l, c.to)} className="qlink hover:text-link">{c.name}</Link> : <span>{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** `plain`: pastida shu fonda davom etadigan qator bor (masalan, bo'lim tugmalari) */
export function PageHead({ l, d, crumbs = [], title, plain, children }: { l: Locale; d: Dict; crumbs?: { name: string; to?: string }[]; title: string; plain?: boolean; children?: ReactNode }) {
  return (
    <div className={`bg-mist ${plain ? '' : 'border-b border-line'}`}>
      <div className={`wrap pt-8 sm:pt-10 ${plain ? 'pb-8 sm:pb-10' : 'pb-10 sm:pb-16'}`}>
        <Crumbs l={l} d={d} items={crumbs} />
        <h1 className="h-page max-w-[24ch] break-words sm:max-w-[30ch]">{title}</h1>
        {children}
      </div>
    </div>
  );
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

export function PersonRow({ m, l }: { m: Member & { unit?: string }; l: Locale }) {
  const post = m.position && position(dict(l), m.position);
  return (
    <li className="relative -mx-3 grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-4 rounded-md px-3 py-2.5 leading-snug transition-colors duration-150 has-[a.who]:hover:bg-tint has-[a.who]:active:bg-press">
      <Photo src={m.photo} />
      <div className="pt-1">
        <Link href={href(l, `/teacher/${m.id}`)} className="who block font-medium transition-colors after:absolute after:inset-0 after:rounded-md hover:text-link">{m.name}</Link>
        {post && <p className="mt-0.5 text-sm text-muted">{post}</p>}
        {m.unit && <p className="mt-0.5 text-sm text-muted">{m.unit}</p>}
        {m.email && <a href={`mailto:${m.email}`} className="qlink relative inline-block py-1 text-sm text-muted wrap-anywhere hover:text-link">{m.email}</a>}
      </div>
    </li>
  );
}

export function Photo({ src, big }: { src: string | null; big?: boolean }) {
  const size = big ? 'size-36' : 'size-16';
  return src ? <Img src={src} alt="" sizes={big ? '144px' : '64px'} className={`${size} shrink-0 rounded-lg bg-mist object-cover object-top`} />
    : <span className={`${size} grid shrink-0 place-items-center rounded-lg bg-mist text-muted`} aria-hidden><User size={big ? 48 : 24} /></span>;
}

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
