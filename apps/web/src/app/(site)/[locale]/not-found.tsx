'use client';
import { useParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Often } from '@/components/often';
import { LetterTile, StarTile } from '@/components/koshin';
import { dict, href } from '@/lib/i18n';
import { place } from '@/lib/look';

export default function NotFound() {
  const { l, look } = place(String(useParams().locale)) ?? { l: 'uz', look: 'koshin' }, d = dict(l);
  return (
    <>
      <div className="mosaic">
        <div className="say on-dark col-span-full bg-pine text-white md:col-span-5 md:row-span-3">
          <h1 className="h-page">{d.notFound}</h1><p className="mt-5 max-w-[46ch] text-lg text-white/85">{d.notFoundText}</p>
          <form action={href(l, '/qidiruv', look)} role="search" className="mt-8 flex max-w-2xl">
            <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} className="field min-h-14 min-w-0 flex-1" maxLength={100} /><button className="btn-mint min-h-14 shrink-0 max-sm:px-5"><Search size={19} aria-hidden /><span className="max-sm:sr-only">{d.find}</span></button>
          </form>
        </div>
        {(['?', '¿', '？', '؟'] as const).map((c, i) => <LetterTile key={c} c={c} tone={(['mint', 'sand', 'sky', 'leaf'] as const)[i]!} className={i ? '' : 'md:col-span-2 md:row-span-2'} />)}
        <StarTile id="yoq" className="col-span-2 max-md:hidden" />
      </div>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} view={look} /></div>
    </>
  );
}
