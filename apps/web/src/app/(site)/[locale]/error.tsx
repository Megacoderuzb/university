'use client';
import { useParams } from 'next/navigation';
import { Often } from '@/components/often';
import { dict, isLocale } from '@/lib/i18n';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const p = String(useParams().locale ?? 'uz'), l = isLocale(p) ? p : 'uz', d = dict(l);
  return (
    <>
      <div className="on-dark bg-pine text-white"><div className="wrap py-14 lg:py-20"><h1 className="h-page">{d.error}</h1><p className="mt-4 text-lg text-white/85">{d.errorText}</p><button type="button" onClick={reset} className="btn-mint mt-8">{d.retry}</button></div></div>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} /></div>
    </>
  );
}
