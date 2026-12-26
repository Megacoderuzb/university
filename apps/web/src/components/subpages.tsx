import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import type { Page } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { iconOf, type Kind } from '@/lib/icons';
import type { Step } from '@/lib/routes';
import { Filter } from './filter';

export type Row = { title: string; to: string; inside?: string; kind?: Kind };
/** Sahifa ichida nima borligi: "7 ta hujjat" */
export const childRow = (c: Page['children'][number], l: Locale, d: Dict): Row => {
  const has = (['docs', 'pages', 'people'] as const).filter((k) => c[k] > 0);
  return { title: c.title, to: href(l, c.url ?? `/${c.slug}`), kind: has[0], inside: has.slice(0, 2).map((k) => `${c[k]} ${plural(l, c[k], d.inside[k])}`).join(', ') };
};

const TINT: Record<Kind, string> = { docs: 'bg-sand text-[#6b4a10]', pages: 'bg-leaf text-pine', people: 'bg-sky text-[#0b4a63]' };
/** Belgining foni ichida nima borligini bildiradi: hujjat, sahifa yoki odam */
export function Badge({ to, kind, className = 'size-12' }: { to: string; kind?: Kind; className?: string }) {
  const Icon = iconOf(to, kind);
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-xl ${TINT[kind ?? 'pages']} ${className}`}><Icon size={22} strokeWidth={1.75} /></span>;
}
const outside = (to: string) => /^https?:/.test(to);
const blank = (to: string) => (outside(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

function Tile({ r }: { r: Row }) {
  const Go = outside(r.to) ? ArrowUpRight : ArrowRight;
  return (
    <Link href={r.to} {...blank(r.to)} className="card-link group relative flex h-full items-center gap-4 rounded-2xl p-3.5 pr-4 sm:flex-col sm:items-start sm:gap-6 sm:p-6">
      <Badge to={r.to} kind={r.kind} />
      <span className="min-w-0 flex-1 leading-snug"><span className="block font-semibold text-pretty wrap-anywhere sm:text-lg sm:leading-snug">{r.title}</span>{r.inside && <span className="mt-0.5 block text-sm text-muted sm:mt-1.5">{r.inside}</span>}</span>
      <Go size={20} aria-hidden className="go sm:absolute sm:top-7 sm:right-6" />
    </Link>
  );
}
function Line({ r }: { r: Row }) {
  return (
    <Link href={r.to} {...blank(r.to)} className="card-link group flex h-full items-center gap-4 rounded-xl p-3.5 pr-4">
      <Badge to={r.to} kind={r.kind} className="size-11" />
      <span className="min-w-0 flex-1 leading-snug"><span className="font-medium text-pretty wrap-anywhere hyphens-auto">{r.title}</span>{r.inside && <span className="mt-0.5 block text-sm text-muted">{r.inside}</span>}</span>
      <ArrowRight size={18} aria-hidden className="go" />
    </Link>
  );
}

/** Ichki sahifalar: telefonda ixcham qatorlar, kengroq ekranda kami katta kartalar, ko'pi ixcham kartalar, juda ko'pi qidiruv bilan */
export function Subpages({ list, d, title, compact }: { list: Row[]; d: Dict; title?: string; compact?: boolean }) {
  if (!list.length) return null;
  const big = list.length <= 9 && !compact, body = (
    <ul className={`@container grid gap-3.5 ${big ? 'grid-cols-[repeat(auto-fill,minmax(min(100%,15.5rem),1fr))] sm:gap-5' : 'grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))]'}`}>
      {list.map((r) => <li key={r.to}>{big ? <Tile r={r} /> : <Line r={r} />}</li>)}
    </ul>
  );
  return (
    <nav aria-label={title ?? d.subpages}>
      {title && <h2 className="h-sec mb-6">{title}</h2>}
      {list.length > 16 ? <Filter label={d.findPage} none={d.nothing}>{body}</Filter> : body}
    </nav>
  );
}

/** Raqamlangan bosqichlar: nima qilinadi, qaysi sahifalar kerak bo'ladi. Raqamlar bitta chiziqqa terilgan yo'l */
export function Steps({ list, d }: { list: (Step & { rows: Row[] })[]; d: Dict }) {
  return (
    <ol className="@container">
      {list.map((s, i) => {
        const [title, hint] = d.steps[s.key] as [string, string?];
        return (
          <li key={s.key} className="group/step relative grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 pb-12 sm:gap-x-5 last:pb-0 @min-[44rem]:grid-cols-[4rem_minmax(0,1fr)] @min-[44rem]:gap-x-8">
            <span aria-hidden className="absolute top-12 bottom-0 left-6 w-px bg-line group-last/step:hidden @min-[44rem]:top-16 @min-[44rem]:left-8" />
            <span aria-hidden className="grid size-12 place-items-center rounded-full bg-pine font-display text-2xl text-mint @min-[44rem]:size-16 @min-[44rem]:text-3xl">{i + 1}</span>
            <div className="min-w-0">
              <h2 className="text-[1.75rem] leading-[1.15] @min-[44rem]:pt-2.5">{title}</h2>
              {hint && <p className="mt-2 max-w-[58ch] text-muted">{hint}</p>}
              <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">{s.rows.map((r) => <li key={r.to}><Line r={r} /></li>)}</ul>
              {s.site && <a href={s.site.url} target="_blank" rel="noopener noreferrer" className="btn-main mt-5 h-auto text-center">{d.registerAt.replace('{site}', s.site.name)}<ExternalLink size={16} aria-hidden className="shrink-0" /></a>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
