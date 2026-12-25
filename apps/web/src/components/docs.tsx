import { ArrowUpRight, Download } from 'lucide-react';
import type { Dict } from '@/lib/i18n';
import { Filter } from './filter';

const TYPES: Record<string, string> = { pdf: 'PDF', doc: 'DOC', docx: 'DOC', xls: 'XLS', xlsx: 'XLS', ppt: 'PPT', pptx: 'PPT', jpg: 'JPG', jpeg: 'JPG', webp: 'JPG', png: 'JPG', mp4: 'MP4', mp3: 'MP3', zip: 'ZIP', rar: 'RAR' };
const type = (url: string) => TYPES[/\.([a-z0-9]{3,4})(?:[?#]|$)/i.exec(url)?.[1]?.toLowerCase() ?? ''] ?? 'WEB';

/** Bir xil nomli hujjatlar raqamlanadi: "Video (MP4) 1", "Video (MP4) 2" */
const numbered = (docs: { title: string; url: string }[]) => docs.map((x, i) => { const same = docs.filter((y) => y.title === x.title); return same.length > 1 ? { ...x, title: `${x.title} ${docs.slice(0, i + 1).filter((y) => y.title === x.title).length}` } : x; });

export function DocList({ docs: all, d }: { docs: { title: string; url: string }[]; d: Dict }) {
  if (!all.length) return null;
  const docs = numbered(all);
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
      <h2 className="h-sec mb-5">{docs.every((x) => type(x.url) === 'WEB') ? d.links : d.documents}</h2>
      {docs.length > 12 ? <Filter label={d.findDoc} none={d.nothing}>{list}</Filter> : list}
    </section>
  );
}
