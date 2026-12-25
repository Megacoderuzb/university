import Link from 'next/link';
import { ChevronRight, ExternalLink } from 'lucide-react';
import type { Page } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import type { Step } from '@/lib/routes';

export type Row = { title: string; to: string; inside?: string };
/** Sahifa ichida nima borligi: "7 ta hujjat" */
export const childRow = (c: Page['children'][number], l: Locale, d: Dict): Row => ({
  title: c.title, to: href(l, c.url ?? `/${c.slug}`),
  inside: (['docs', 'pages', 'people'] as const).filter((k) => c[k] > 0).slice(0, 2).map((k) => `${c[k]} ${plural(l, c[k], d.inside[k])}`).join(', '),
});

function PageRow({ r }: { r: Row }) {
  const out = /^https?:/.test(r.to), Icon = out ? ExternalLink : ChevronRight;
  return (
    <Link href={r.to} {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="row-link -mx-3 h-full min-h-14 py-3">
      <span><span className="leading-snug font-medium">{r.title}</span>{r.inside && <span className="mt-0.5 block text-sm text-muted">{r.inside}</span>}</span>
      <Icon size={out ? 16 : 18} aria-hidden className="go" />
    </Link>
  );
}

/** `plain`: tepasida o'z chizig'i bor joyda, bitta ustun */
export function Subpages({ list, d, title, plain }: { list: Row[]; d: Dict; title?: string; plain?: boolean }) {
  if (!list.length) return null;
  return (
    <nav aria-label={title ?? d.subpages}>
      {title && <h2 className="h-sec mb-5">{title}</h2>}
      <ul className={plain ? 'divide-y divide-line' : `grid gap-x-10 border-t border-line ${list.length > 5 ? 'sm:cols-2' : 'max-w-[70ch]'}`}>{list.map((r) => <li key={r.to} className={plain ? '' : 'border-b border-line'}><PageRow r={r} /></li>)}</ul>
    </nav>
  );
}

/** Raqamlangan bosqichlar: nima qilinadi, qaysi sahifalar kerak bo'ladi */
export function Steps({ list, d }: { list: (Step & { rows: Row[] })[]; d: Dict }) {
  return (
    <ol className="@container">
      {list.map((s, i) => {
        const [title, hint] = d.steps[s.key] as [string, string?];
        return (
          <li key={s.key} className="grid gap-x-12 gap-y-5 border-t border-line py-9 last:pb-0 @min-[44rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] @min-[44rem]:py-11">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 @min-[44rem]:gap-x-6">
              <span aria-hidden className="min-w-[1ch] font-display text-[3.5rem] leading-[0.82] text-link">{i + 1}</span>
              <div><h2 className="text-2xl leading-[1.15]">{title}</h2>{hint && <p className="mt-2 max-w-[34ch] text-muted">{hint}</p>}</div>
            </div>
            <div>
              <ul className="divide-y divide-line @min-[44rem]:-mt-3">{s.rows.map((r) => <li key={r.to}><PageRow r={r} /></li>)}</ul>
              {s.site && <a href={s.site.url} target="_blank" rel="noopener noreferrer" className="btn-main mt-3 h-auto text-center">{d.registerAt.replace('{site}', s.site.name)}<ExternalLink size={16} aria-hidden className="shrink-0" /></a>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
