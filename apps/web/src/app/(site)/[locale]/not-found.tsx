'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { dict, href, isLocale } from '@/lib/i18n';

export default function NotFound() {
  const p = String(useParams().locale ?? 'uz'), l = isLocale(p) ? p : 'uz', d = dict(l);
  return (
    <div className="wrap py-20 lg:py-28">
      <h1 className="h-page">{d.notFound}</h1><p className="mt-4 max-w-[60ch] text-muted">{d.notFoundText}</p>
      <form action={href(l, '/qidiruv')} role="search" className="mt-8 flex max-w-xl gap-2"><input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} className="field" /><button className="btn-main">{d.find}</button></form>
      <Link href={href(l, '/')} className="tlink mt-6 inline-block">{d.home}</Link>
    </div>
  );
}
