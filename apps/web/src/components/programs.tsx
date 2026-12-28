import { ArrowUpRight } from 'lucide-react';
import type { Dict } from '@/lib/i18n';
import type { Course, Tongue } from '@/lib/tongues';
import { cut } from '@/lib/tracks';
import { HUE, Letter, letterOf, Star, TONE } from './koshin';

/** Ta'lim dasturlari: har birida tilining harfi, nomi, shakllari, kodi va hujjatlari */
export function Courses({ list, d }: { list: Course[]; d: Dict }) {
  return (
    <ul className="wall grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))]">
      {list.map((c) => {
        const lang = c.language && c.language in d.tongue ? c.language as Tongue : null, { field, part } = cut(c.name);
        const files = ([[d.standardDoc, c.standard], [d.planDoc, c.plan]] as const).filter(([, url]) => url);
        return (
          <li key={c.code + c.name} className="flex bg-mist saroy:border saroy:border-pine/18 saroy:bg-paper">
            <span className={`tile w-20 shrink-0 self-stretch saroy:arch saroy:ml-5 saroy:h-24 saroy:w-18 saroy:self-end ovoz:mt-4 ovoz:ml-4 ovoz:size-20 ovoz:self-start ovoz:rounded-full koshin:sm:w-24 ${TONE[(lang && HUE[lang]) || 'pine']}`}>{lang ? <Letter c={letterOf(lang)} /> : <Star id={`d${c.code}`} size={72} width={2} className="text-mint" />}</span>
            <div className="flex min-w-0 flex-1 flex-col p-4 pb-2 sm:p-5 sm:pb-2.5">
              <p className="text-xl leading-tight title text-pretty first-letter:uppercase">{part || field}</p>
              {part && <p className="mt-1 leading-snug">{field}</p>}
              <p className="mt-2 flex flex-wrap gap-x-4 text-[0.9375rem] text-muted"><span>{c.forms.map((f) => d[f]).join(', ')}</span><span className="tabular-nums">{c.code}</span></p>
              {files.length > 0 && <p className="mt-auto flex flex-wrap gap-x-5 pt-1.5">{files.map(([name, url]) => <a key={name} href={url!} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${c.name}`} className="tlink inline-flex min-h-11 items-center gap-1 text-[0.9375rem]">{name}<ArrowUpRight size={16} aria-hidden className="shrink-0" /></a>)}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
