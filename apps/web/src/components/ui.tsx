import Link from 'next/link';
import { ChevronLeft, ChevronRight, Download, ExternalLink, User } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Member, Post } from '@/lib/api';
import { date, href, type Dict, type Locale } from '@/lib/i18n';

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
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {c.to ? <Link href={href(l, c.to)} className="qlink hover:text-link">{c.name}</Link> : <span>{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHead({ l, d, crumbs = [], title, children }: { l: Locale; d: Dict; crumbs?: { name: string; to?: string }[]; title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-mist">
      <div className="wrap py-8 sm:py-12">
        <Crumbs l={l} d={d} items={crumbs} />
        <h1 className="h-page max-w-[24ch] break-words sm:max-w-[30ch]">{title}</h1>
        {children}
      </div>
    </div>
  );
}

/** Matn ichidagi tilsiz ichki havola ("/rektorat") o'quvchini joriy tilda qoldirsin */
const localize = (html: string, l: Locale) => (l === 'uz' ? html : html.replace(/(<a\b[^>]*?\shref=")(\/(?!\/|uploads\/|(?:uz|ru|en|cn)(?:[/"?#]))[^"]*)/g, (_, a: string, to: string) => a + href(l, to)));

export const Body = ({ html, l, d, untranslated }: { html: string; l: Locale; d: Dict; untranslated?: boolean }) => (
  <>
    {untranslated && html && <p className="mb-6 max-w-[70ch] rounded-md bg-mist px-4 py-3 text-sm">{d.untranslated}</p>}
    {/* HTML API tomonida oq ro'yxat bo'yicha tozalangan (common/text.ts → cleanHtml) */}
    <div className="prose" lang={untranslated ? 'uz' : undefined} dangerouslySetInnerHTML={{ __html: localize(html, l) }} />
  </>
);

export function PostCard({ p, l, lead }: { p: Post; l: Locale; lead?: boolean }) {
  return (
    <article className="group relative flex flex-col">
      <div className={`overflow-hidden rounded-lg bg-mist ${lead ? 'aspect-[16/10]' : 'aspect-[3/2]'}`}>
        {p.cover ? <Img src={p.cover} alt="" sizes={lead ? '(min-width: 1024px) 640px, 100vw' : '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw'} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
          : <div className="flex size-full items-end bg-pine p-5 font-display text-2xl font-semibold text-mint" aria-hidden>UzSWLU</div>}
      </div>
      <time dateTime={p.publishedAt} className="mt-4 text-sm text-muted">{date(l, p.publishedAt)}</time>
      <h3 className={`mt-1.5 font-semibold text-pretty break-words ${lead ? 'text-2xl leading-snug' : 'text-lg leading-snug'}`}>
        <Link href={href(l, `/news/${p.slug}`)} className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-150 group-hover:text-link group-hover:decoration-current after:absolute after:inset-0">{p.title}</Link>
      </h3>
      {lead && p.excerpt && <p className="mt-2 line-clamp-3 text-muted">{p.excerpt}</p>}
    </article>
  );
}

export function PersonRow({ m, l }: { m: Member & { unit?: string }; l: Locale }) {
  return (
    <li className="relative -mx-3 flex items-center gap-4 rounded-md px-3 py-2 transition-colors duration-150 has-[a]:hover:bg-tint has-[a]:active:bg-press">
      <Photo src={m.photo} />
      <div className="min-w-0">
        <Link href={href(l, `/teacher/${m.id}`)} className="font-medium transition-colors after:rounded-md hover:text-link after:absolute after:inset-0">{m.name}</Link>
        {(m.position || m.unit) && <p className="text-sm text-muted">{[m.position, m.unit].filter(Boolean).join(', ')}</p>}
      </div>
    </li>
  );
}

export function Photo({ src, big }: { src: string | null; big?: boolean }) {
  const size = big ? 'size-36' : 'size-16';
  return src ? <Img src={src} alt="" sizes={big ? '144px' : '64px'} className={`${size} shrink-0 rounded-lg bg-mist object-cover object-top`} />
    : <span className={`${size} grid shrink-0 place-items-center rounded-lg bg-mist text-muted`} aria-hidden><User size={big ? 48 : 24} /></span>;
}

export function DocList({ docs, d }: { docs: { title: string; url: string }[]; d: Dict }) {
  if (!docs.length) return null;
  return (
    <section className="mt-12">
      <h2 className="h-sec mb-4">{d.documents}</h2>
      <ul className="max-w-[70ch] divide-y divide-line border-y border-line">
        {docs.map((x, i) => {
          const local = x.url.startsWith('/uploads/');
          return (
            <li key={i}>
              <a href={x.url} target="_blank" rel="noopener noreferrer" className="row-link -mx-3 min-h-13 py-3">
                <span className="min-w-0">{x.title}</span>
                <span className="flex shrink-0 items-center gap-2 text-sm text-link">{local ? <><Download size={16} aria-hidden /> {d.download}</> : <><ExternalLink size={16} aria-hidden /> {d.open}</>}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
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
