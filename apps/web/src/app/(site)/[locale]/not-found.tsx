'use client';
import { useParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Lost } from '@/components/lost';
import { useLive } from '@/components/look';
import { Often } from '@/components/often';
import { href } from '@/lib/i18n';
import { place } from '@/lib/look';

export default function NotFound() {
  const { l } = place(String(useParams().locale)) ?? { l: 'uz' as const }, { d, look } = useLive();
  return (
    <>
      <Lost look={look} title={d.notFound} text={d.notFoundText}>
        <form action={href(l, '/qidiruv', look)} role="search" className="mt-8 flex max-w-2xl saroy:gap-2 ovoz:gap-2">
          <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} className="field min-h-14 min-w-0 flex-1" maxLength={100} /><button className="btn-mint min-h-14 shrink-0 max-sm:px-5"><Search size={19} aria-hidden /><span className="max-sm:sr-only">{d.find}</span></button>
        </form>
      </Lost>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} view={look} /></div>
    </>
  );
}
