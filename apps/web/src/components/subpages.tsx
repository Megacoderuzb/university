import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import type { Page } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { iconOf, type Kind } from '@/lib/icons';
import { live } from '@/lib/live';
import type { Step } from '@/lib/routes';
import { Filter } from './filter';

export type Row = { title: string; to: string; inside?: string; kind?: Kind };
/** Sahifa ichida nima borligi: "7 ta hujjat" */
export const childRow = (c: Page['children'][number], l: Locale, d: Dict): Row => {
  const has = (['docs', 'pages', 'people'] as const).filter((k) => c[k] > 0);
  return { title: c.title, to: href(l, c.url ?? `/${c.slug}`), kind: has[0], inside: has.slice(0, 2).map((k) => `${c[k]} ${plural(l, c[k], d.inside[k])}`).join(', ') };
};

/** Sahifa mavzusining belgisi: oq doirada */
export function Badge({ to, kind, className = 'size-12' }: { to: string; kind?: Kind; className?: string }) {
  const Icon = iconOf(to, kind);
  return <span aria-hidden className={`grid shrink-0 place-items-center bg-paper text-ink rounded-full ${className}`}><Icon size={24} strokeWidth={1.8} /></span>;
}
const outside = (to: string) => /^https?:/.test(to);
const blank = (to: string) => (outside(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

function Tile({ r }: { r: Row }) {
  const Go = outside(r.to) ? ArrowUpRight : ArrowRight, Icon = iconOf(r.to, r.kind);
  return (
    <Link href={r.to} {...blank(r.to)} className="card-link group flex h-full min-h-36 flex-col justify-between gap-8 p-5 sm:min-h-52 sm:p-7">
      <span className="flex items-start justify-between gap-4"><span aria-hidden className="shrink-0 grid size-15 place-items-center rounded-full bg-paper"><Icon size={32} strokeWidth={1.7} className="size-7" /></span><Go size={24} aria-hidden className="go text-ink!" /></span>
      <span className="min-w-0"><span className="block text-[1.3rem] leading-[1.14] title text-pretty wrap-anywhere sm:text-2xl sm:leading-[1.12]">{r.title}</span>{r.inside && <span className="mt-2 block text-[0.9375rem] text-ink/75">{r.inside}</span>}</span>
    </Link>
  );
}
function Line({ r }: { r: Row }) {
  return (
    <Link href={r.to} {...blank(r.to)} className="card-link group flex h-full min-h-18 items-stretch">
      <Badge to={r.to} kind={r.kind} className="my-3 ml-3 size-13" />
      <span className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3 leading-snug"><span className="font-semibold text-pretty wrap-anywhere hyphens-auto">{r.title}</span>{r.inside && <span className="mt-0.5 block text-sm text-muted">{r.inside}</span>}</span>
      <ArrowRight size={19} aria-hidden className="go mr-4 self-center" />
    </Link>
  );
}

/** Ichki sahifalar: telefonda ixcham qatorlar, kengroq ekranda kami katta kartalar, ko'pi ixcham kartalar, juda ko'pi qidiruv bilan */
export function Subpages({ list, d, title, compact }: { list: Row[]; d: Dict; title?: string; compact?: boolean }) {
  if (!list.length) return null;
  const big = list.length <= 9 && !compact, body = (
    <ul className={`@container wall ${big ? 'hues grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))]'}`}>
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
    <ol className="@container max-sm:[&_ul]:-ml-21">
      {list.map((s, i) => {
        const [title, hint] = d.steps[s.key] as [string, string?];
        return (
          <li key={s.key} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0 @min-[44rem]:grid-cols-[8.5rem_minmax(0,1fr)] @min-[44rem]:gap-x-10">
            <span aria-hidden className="disp grid size-16 place-items-center rounded-full bg-mint text-2xl @min-[44rem]:size-34 @min-[44rem]:text-5xl">{i + 1}</span>
            <div className="min-w-0 pt-4 @min-[44rem]:pt-6">
              <h2 className="h-sec">{title}</h2>
              {hint && <p className="mt-3 max-w-[58ch] text-lg text-muted">{hint}</p>}
              <ul className="wall mt-6 grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))]">{s.rows.map((r) => <li key={r.to}><Line r={r} /></li>)}</ul>
              {s.site && live().links[s.site] && <a href={live().links[s.site]} target="_blank" rel="noopener noreferrer" className="btn-main mt-5 h-auto text-center">{d.registerAt.replace('{site}', new URL(live().links[s.site]).host)}<ExternalLink size={16} aria-hidden className="shrink-0" /></a>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
