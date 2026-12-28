'use client';
import { useParams } from 'next/navigation';
import { LetterTile, StarTile } from '@/components/koshin';
import { Often } from '@/components/often';
import { dict } from '@/lib/i18n';
import { place } from '@/lib/look';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const { l, look } = place(String(useParams().locale)) ?? { l: 'uz', look: 'koshin' }, d = dict(l);
  return (
    <>
      <section className="mosaic">
        <div className="say on-dark col-span-full bg-pine text-white md:col-span-6 md:row-span-2"><h1 className="h-page">{d.error}</h1><p className="mt-4 text-lg text-white/85">{d.errorText}</p><button type="button" onClick={reset} className="btn-mint mt-8 w-fit">{d.retry}</button></div>
        <LetterTile c="!" tone="mint" className="row-span-2" /><StarTile id="xato" className="col-span-3 row-span-2 md:col-span-1" />
      </section>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} view={look} /></div>
    </>
  );
}
