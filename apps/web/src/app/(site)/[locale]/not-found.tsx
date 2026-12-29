'use client';
import { useParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Lost } from '@/components/lost';
import { useLive } from '@/components/live';
import { Often } from '@/components/often';
import { href, isLocale } from '@/lib/i18n';

export default function NotFound() {
  const at = String(useParams().locale), l = isLocale(at) ? at : 'uz', { d } = useLive();
  return (
    <>
      <Lost title={d.notFound} text={d.notFoundText}>
        <form action={href(l, '/qidiruv')} role="search" className="mt-8 flex max-w-2xl gap-2">
          <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} className="field min-h-14 min-w-0 flex-1" maxLength={100} /><button className="btn-mint min-h-14 shrink-0 max-sm:px-5"><Search size={19} aria-hidden /><span className="max-sm:sr-only">{d.find}</span></button>
        </form>
      </Lost>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} /></div>
    </>
  );
}
