import { BedDouble, Building2, MapPin, Phone, Trees } from 'lucide-react';
import type { Site } from '@/lib/api';
import { CAMPUS } from '@/lib/campus';
import { dial } from '@/lib/contacts';
import { plural, type Dict, type Locale } from '@/lib/i18n';
import { fill, pageText } from '@/lib/page-text';
import { Img, whole } from './ui';

type Building = Site['settings']['buildings'][number];
/** Google havolasida koordinata bo'lsa, xuddi shu joy Yandex xaritasida ham ochiladi */
export const yandex = (map: string) => { const m = /[?&]q(?:uery)?=(-?\d+\.\d+),(-?\d+\.\d+)/.exec(map); return m && `https://yandex.uz/maps/?ll=${m[2]}%2C${m[1]}&pt=${m[2]}%2C${m[1]}&z=17`; };
export const campusTotals = () => ({ area: CAMPUS.reduce((n, x) => n + x.area, 0), green: CAMPUS.reduce((n, x) => n + x.green, 0), study: CAMPUS.reduce((n, x) => n + x.study, 0), dorm: CAMPUS.reduce((n, x) => n + x.dorm, 0) });
export const ha = (m2: number, l: Locale) => { const s = (m2 / 10_000).toFixed(1); return l === 'en' || l === 'cn' ? s : s.replace('.', ','); };

/** Hududlar: surat, binolar soni, maydon va yashil qismi, xaritada ochish */
export function Campuses({ list, l, d }: { list: Building[]; l: Locale; d: Dict }) {
  const t = pageText(l).campus, gap = l === 'cn' ? '' : ' ';
  return (
    <ul className="space-y-1 saroy:space-y-6 ovoz:space-y-3">
      {list.map((b, i) => {
        const c = CAMPUS[i], name = b.name[l] ?? b.name.uz ?? '', share = c && Math.round((c.green / c.area) * 100);
        return (
          <li key={i} className={`grid r-panel md:grid-cols-2 ${['bg-leaf', 'bg-sky', 'bg-sand', 'bg-mist'][i % 4]}`}>
            <div className={`relative min-h-72 bg-pine lg:min-h-[32rem] ${i % 2 ? 'md:order-last' : ''}`}>{b.photo && <Img src={b.photo} alt={name} eager={!i} sizes="(min-width: 768px) 600px, 100vw" className="absolute inset-0 size-full object-cover" />}</div>
            <div className="self-center p-6 sm:p-10 lg:p-14">
              <h2 className="h-sec">{name}</h2>
              <address className="mt-3 space-y-1 text-lg not-italic"><p>{whole(b.address[l] ?? b.address.uz)}</p><p><a href={dial(b.phone.replace(/[^+\d]/g, ''))} className="tlink inline-flex min-h-11 items-center gap-2 font-medium"><Phone size={17} aria-hidden />{b.phone}</a></p></address>
              {c && (
                <>
                  <ul className="mt-4 flex flex-wrap gap-1 saroy:gap-2 ovoz:gap-2">
                    {([[Building2, c.study, t.study], [BedDouble, c.dorm, t.dorm]] as const).filter((x) => x[1]).map(([Icon, n, w]) => <li key={w[0]} className="flex items-center gap-2.5 r-mark bg-paper px-4 py-3 font-semibold"><Icon size={20} strokeWidth={1.75} aria-hidden />{n}{gap}{plural(l, n, w)}</li>)}
                  </ul>
                  <div className="mt-6"><p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2"><span className="font-display text-[clamp(2.5rem,4vw,4rem)] leading-none whitespace-nowrap tabular-nums">{ha(c.area, l)} {t.ha}</span><span className="flex items-center gap-1.5 font-medium"><Trees size={17} aria-hidden className="text-link" />{fill(t.greenShare, { n: share! })}</span></p><span aria-hidden className="mt-3 block h-4 overflow-clip r-mark bg-paper"><span className="block h-full r-mark bg-link" style={{ width: `${share}%` }} /></span></div>
                </>
              )}
              <p className="mt-6 flex flex-wrap gap-2">{([['Google Maps', b.map], ['Yandex Maps', yandex(b.map)]] as const).map(([n, url]) => url && <a key={n} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${n}: ${name}`} className="btn-line"><MapPin size={16} aria-hidden />{n}</a>)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
