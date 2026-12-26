'use client';
import { useParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Often } from '@/components/often';
import { Arch } from '@/components/ui';
import { dict, href, isLocale } from '@/lib/i18n';

export default function NotFound() {
  const p = String(useParams().locale ?? 'uz'), l = isLocale(p) ? p : 'uz', d = dict(l);
  return (
    <>
      <div className="on-dark overflow-hidden bg-pine text-white">
        <div className="wrap grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:pt-12">
          <div className="self-center py-14 lg:py-20">
            <h1 className="h-page">{d.notFound}</h1><p className="mt-4 max-w-[46ch] text-lg text-white/85">{d.notFoundText}</p>
            <form action={href(l, '/qidiruv')} role="search" className="relative mt-8 max-w-xl">
              <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} className="field h-15 rounded-full pr-32 pl-6" maxLength={100} /><button className="btn-main absolute top-2 right-2"><Search size={18} aria-hidden />{d.find}</button>
            </form>
          </div>
          <Arch shot="doska" className="self-end max-lg:hidden" />
        </div>
      </div>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} /></div>
    </>
  );
}
