import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import type { Member, Post } from '@/lib/api';
import type { Shot } from '@/lib/shots';
import type { Tongue } from '@/lib/tongues';
import { date, dayTime, dict, href, position, type Dict, type Locale } from '@/lib/i18n';
import { fit, lettersFor, LetterTile, StarTile, TONE } from './koshin';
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
    <nav aria-label="Breadcrumb" className="mb-auto pb-8 text-[0.9375rem] font-medium text-white/80">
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

const Shoot = ({ shot, eager, sizes }: { shot: Shot; eager?: boolean; sizes: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/surat/${shot}-1400.webp`} srcSet={`/surat/${shot}-700.webp 700w, /surat/${shot}-1400.webp 1400w`} sizes={sizes} alt="" fetchPriority={eager ? 'high' : undefined} decoding="async" className="object-[50%_35%]" />
);

/** Uzun sarlavha kichikroq yoziladi */
const size = (title: string, l: Locale) => { const n = title.length * (l === 'cn' ? 2.2 : 1); return n > 110 ? { '--top': '2.2vw', '--cap': '2.25rem' } : n > 62 ? { '--top': '2.9vw', '--cap': '3rem' } : n > 30 ? { '--top': '3.8vw', '--cap': '4.1rem' } : {}; };

/**
 * Har bir ichki sahifaning boshi: koshin devor. Rangli bo'lakda sarlavha, yonida surat va tillarning harflari.
 * `big`: bo'limning asosiy sahifasi, surati kattaroq. `portrait`: odam sahifasi. `art`: surat o'rnidagi boshqa bo'lak. `cover`: yangilik surati, harflarsiz.
 * `plain`: suratsiz va past (qidiruv, xarita, yangiliklar). `tongues`: shu tillarning harflari chiqadi.
 */
export function PageHead({ l, d, crumbs = [], title, lead, shot, src, big, plain, portrait, art, cover, tone = 'pine', tongues, children }: { l: Locale; d: Dict; crumbs?: { name: string; to?: string }[]; title: string; lead?: ReactNode; shot?: Shot; src?: string; big?: boolean; plain?: boolean; portrait?: { src: string | null; name: string }; art?: ReactNode; cover?: string; tone?: 'pine' | 'link' | 'deep'; tongues?: Tongue[]; children?: ReactNode }) {
  const { letters: [a, b], tones: [x, y] } = lettersFor(title, tongues), tall = big || portrait || cover, wide = '(min-width: 768px) 50vw, 75vw';
  const pic = portrait ? <div className="tile bg-leaf max-md:col-span-2 max-md:row-span-2 md:col-span-2 md:row-span-3">{portrait.src ? <Img src={portrait.src} alt="" eager sizes="(min-width: 768px) 25vw, 50vw" className="object-top" /> : <span aria-hidden className="letter text-pine">{initials(portrait.name)}</span>}</div>
    : cover ? <div className="tile col-span-full row-span-2 bg-pine-deep md:col-span-4 md:row-span-3"><Img src={cover} alt="" eager sizes="(min-width: 768px) 50vw, 100vw" className="object-[50%_30%]" /></div>
    : shot || src || art ? <div className={`tile bg-pine-deep ${big ? 'col-span-3 row-span-2 md:row-span-3 md:max-lg:col-span-2' : 'col-span-2 md:row-span-2'}`}>{art ?? (src ? <Img src={src} alt="" eager sizes={wide} /> : <Shoot shot={shot!} eager sizes={wide} />)}</div> : null;
  return (
    <div className="mosaic">
      <div className={`say ${TONE[tone]} col-span-full ${plain ? 'md:col-span-6' : tall ? `md:row-span-3 ${portrait ? 'md:col-span-5' : cover ? 'md:col-span-4' : 'md:col-span-5 lg:col-span-4'}` : pic ? 'md:col-span-5 md:row-span-2' : 'md:col-span-6 md:row-span-2'}`}>
        <Crumbs l={l} d={d} items={crumbs} />
        <h1 className="h-fit max-w-[24ch] break-words" style={{ ...fit(title), ...size(title, l) } as CSSProperties}>{title}</h1>
        {lead && <div className="mt-4 max-w-[52ch] text-lg text-pretty text-white/85 lg:text-xl">{lead}</div>}
        {children}
      </div>
      {pic}
      {!cover && (plain ? <><LetterTile c={a} tone={x} className="max-md:hidden" /><StarTile id="bosh" className="max-md:hidden" /></>
        : pic ? <><LetterTile c={a} tone={x} />{tall && <LetterTile c={b} tone={y} className={big ? 'max-md:hidden' : ''} />}<StarTile id="bosh" />{portrait && <LetterTile c={lettersFor(b + title, tongues).letters[0]} tone="sky" className="md:hidden" />}</>
        : <><LetterTile c={a} tone={x} className="max-md:hidden" /><LetterTile c={b} tone={y} className="max-md:hidden" /><StarTile id="bosh" className="max-md:hidden" /><div className="bg-link max-md:hidden" /></>)}
    </div>
  );
}

/** Sarlavha ostidagi raqamlar */
export function Facts({ list }: { list: [n: string, name: string][] }) {
  return <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">{list.map(([n, t]) => <div key={t} className="flex max-w-[12rem] flex-col-reverse justify-end"><dt className="mt-1.5 text-[0.9375rem] leading-snug text-white/80">{t}</dt><dd className="font-display text-[clamp(1.9rem,3.2vw,3.25rem)] leading-none whitespace-nowrap text-mint tabular-nums">{n}</dd></div>)}</dl>;
}

/** Uzun sahifa qismlariga o'tish: sarlavha ostidagi yorliqlar */
export function Tabs({ list, name }: { list: [id: string, name: string][]; name: string }) {
  if (list.length < 2) return null;
  return <nav aria-label={name} className="tabs no-print">{list.map(([id, n]) => <a key={id} href={`#${id}`} className="tab whitespace-nowrap">{n}</a>)}</nav>;
}

/** Nomi chapda, mazmuni o'ngda turadigan qism: qidiruv, ochiq ma'lumotlar, maxfiylik */
export function Band({ id, name, n, children }: { id: string; name: string; n?: number; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-12 gap-y-6 border-t-[3px] border-ink pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <h2 id={id} className="h-sec scroll-mt-28 self-start lg:sticky lg:top-28">{name}{n !== undefined && <span className="ml-3 text-xl font-semibold tracking-normal text-muted tabular-nums">{n}</span>}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Suratli xabar: surat va ostida yozuvli bo'lak. `big`: ro'yxatdagi eng yangisi, ikki ustun va ikki qatorni egallaydi */
export function PostCard({ p, l, big }: { p: Post; l: Locale; big?: boolean }) {
  return (
    <article className={`group relative flex flex-col ${big ? 'on-dark sm:col-span-2 lg:row-span-2' : ''}`}>
      <div className={`tile bg-pine ${big ? 'aspect-[3/2] lg:aspect-auto lg:min-h-0 lg:flex-1 lg:basis-96' : 'aspect-[3/2]'}`}>
        {p.cover ? <Img src={p.cover} alt="" eager={big} sizes={big ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'} className="object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100" />
          : <Logo className="size-20 opacity-90" />}
      </div>
      <div className={`flex flex-col p-5 transition-colors duration-150 group-hover:bg-mint group-hover:text-ink group-active:bg-mint sm:p-6 ${big ? 'bg-pine text-white lg:p-9' : 'flex-1 bg-mist'}`}>
        <time dateTime={p.publishedAt} className={`text-[0.9375rem] font-semibold group-hover:text-ink ${big ? 'text-mint' : 'text-muted'}`}>{date(l, p.publishedAt)}</time>
        <h2 className={`mt-2 text-pretty break-words ${big ? 'text-[clamp(1.6rem,3vw,3rem)] leading-[1.06]' : 'text-xl leading-[1.2] font-bold! tracking-[-0.02em]!'}`}>
          <Link href={href(l, `/news/${p.slug}`)} className="line-clamp-4 after:absolute after:inset-0">{p.title}</Link>
        </h2>
        {p.excerpt && <p className={`mt-3 group-hover:text-ink ${big ? 'line-clamp-2 max-w-[70ch] text-white/85 lg:text-lg' : 'line-clamp-2 text-[0.9375rem] text-muted'}`}>{p.excerpt}</p>}
      </div>
    </article>
  );
}

/** E'lon va tadbir: kuni va soati chapda, yirik. Afishasi matnni takrorlaydi, shuning uchun ro'yxatda chiqmaydi */
export function PostRow({ p, l, d }: { p: Post; l: Locale; d: Dict }) {
  const at = p.eventAt ?? p.publishedAt, { day, month, time } = dayTime(l, at), soon = !!p.eventAt && +new Date(p.eventAt) > Date.now();
  return (
    <li className="group relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4 border-b-2 border-ink py-6 transition-colors duration-150 hover:bg-mint active:bg-mint sm:grid-cols-[12.5rem_minmax(0,1fr)_2rem] sm:gap-x-8 sm:py-7 sm:pr-4">
      <time dateTime={at} title={date(l, at)} className="flex flex-col gap-x-3 self-start leading-tight sm:flex-row sm:items-end">
        <span className="text-[clamp(2.75rem,5vw,5rem)] leading-[0.82] font-extrabold tracking-[-0.055em] tabular-nums">{day}</span>
        <span className="font-semibold max-sm:mt-2.5 max-sm:text-[0.9375rem]">{month}{p.eventAt && <span className="block tabular-nums">{time}</span>}</span>
      </time>
      <div className="min-w-0 self-center">
        {soon && <p className="mb-2 w-fit bg-mint px-2.5 py-1 text-sm leading-tight font-bold group-hover:bg-ink group-hover:text-white">{d.soon}</p>}
        <h2 className="text-xl leading-[1.18] font-bold! tracking-[-0.02em]! text-pretty break-words sm:text-2xl"><Link href={href(l, `/news/${p.slug}`)} className="after:absolute after:inset-0">{p.title}</Link></h2>
        {p.excerpt && <p className="mt-2 line-clamp-2 max-w-[80ch] text-muted group-hover:text-ink">{p.excerpt}</p>}
      </div>
      <ArrowRight size={28} aria-hidden className="self-center transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" />
    </li>
  );
}

/** Surati yo'q odamning ismidan ikki harf: "Azizova Nodira" → "AN" */
export const initials = (name: string) => name.split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
/** Odam surati. Surati yo'qda ismining bosh harflari */
export function Face({ src, name, sizes = '96px', className }: { src: string | null; name: string; sizes?: string; className: string }) {
  return src ? <Img src={src} alt="" sizes={sizes} className={`${className} shrink-0 bg-leaf object-cover object-top`} />
    : <span aria-hidden className={`${className} @container grid shrink-0 place-items-center bg-pine text-mint`}><span className="text-[max(1.125rem,36cqw)] leading-none font-extrabold tracking-[-0.04em]">{initials(name)}</span></span>;
}

/** Xodim kartasi: surati, ismi, lavozimi. Butun karta uning sahifasini ochadi, email alohida bosiladi */
export function PersonCard({ m, l }: { m: Member & { unit?: string }; l: Locale }) {
  const post = m.position && position(dict(l), m.position);
  return (
    <li className="card-link group relative flex min-h-30 items-stretch leading-snug">
      <Face src={m.photo} name={m.name} sizes="120px" className="w-26" />
      <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
        <Link href={href(l, `/teacher/${m.id}`)} className="block text-[1.0625rem] leading-[1.2] font-bold tracking-[-0.01em] text-pretty after:absolute after:inset-0">{m.name}</Link>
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
