import { ArrowUpRight, Download } from 'lucide-react';
import type { Dict } from '@/lib/i18n';
import { Filter } from './filter';

const TYPES: Record<string, string> = { docx: 'DOC', xlsx: 'XLS', pptx: 'PPT', jpeg: 'JPG', webp: 'JPG', png: 'JPG' };
const type = (url: string) => { const e = /\.([a-z]{3,4})(?:[?#]|$)/i.exec(url)?.[1]?.toLowerCase(); return e ? TYPES[e] ?? e.toUpperCase() : 'WEB'; };

export function DocList({ docs, d }: { docs: { title: string; url: string }[]; d: Dict }) {
  if (!docs.length) return null;
  const list = (
    <ul className="max-w-[70ch] divide-y divide-line border-y border-line">
      {docs.map((x, i) => {
        const Icon = x.url.startsWith('/uploads/') ? Download : ArrowUpRight;
        return (
          <li key={i}>
            <a href={x.url} target="_blank" rel="noopener noreferrer" className="row-link group -mx-3 min-h-13 py-3">
              <span className="w-11 shrink-0 rounded-sm bg-mist py-0.5 text-center text-xs font-semibold tracking-wide text-muted transition-colors group-hover:bg-paper group-hover:text-link">{type(x.url)}</span>
              <span className="min-w-0 flex-1 leading-snug">{x.title}</span>
              <Icon size={17} aria-hidden className="shrink-0 text-link" />
            </a>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="mt-12 first:mt-0">
      <h2 className="h-sec mb-5">{d.documents}</h2>
      {docs.length > 12 ? <Filter label={d.findDoc} none={d.nothing}>{list}</Filter> : list}
    </section>
  );
}
