import { ExternalLink } from 'lucide-react';
import type { Dict } from '@/lib/i18n';
import type { Course } from '@/lib/tongues';

/** Malaka talabi va o'quv reja havolalari */
function Files({ c, d }: { c: Course; d: Dict }) {
  const list = ([[d.standardDoc, c.standard], [d.planDoc, c.plan]] as const).filter(([, url]) => url);
  return list.length > 0 && <p className="flex flex-wrap gap-x-6">{list.map(([name, url]) => <a key={name} href={url!} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${c.name}`} className="tlink inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem]">{name}<ExternalLink size={15} aria-hidden className="shrink-0" /></a>)}</p>;
}

/** Ta'lim dasturlari: nomi, shakllari, kodi va hujjatlari */
export function Courses({ list, d }: { list: Course[]; d: Dict }) {
  return (
    <ul className="divide-y divide-line">
      {list.map((c) => (
        <li key={c.code + c.name} className="@container py-3.5">
          <div className="grid gap-x-8 gap-y-1 @min-[40rem]:grid-cols-[minmax(0,1fr)_auto] @min-[40rem]:items-center">
            <div>
              <p className="text-lg leading-snug font-medium text-pretty">{c.name}</p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-[0.9375rem] text-muted"><span>{c.forms.map((f) => d[f]).join(', ')}</span><span className="tabular-nums">{c.code}</span></p>
            </div>
            <Files c={c} d={d} />
          </div>
        </li>
      ))}
    </ul>
  );
}
