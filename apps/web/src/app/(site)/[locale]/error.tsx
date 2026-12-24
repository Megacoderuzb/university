'use client';
import { useParams } from 'next/navigation';
import { dict, isLocale } from '@/lib/i18n';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const p = String(useParams().locale ?? 'uz'), d = dict(isLocale(p) ? p : 'uz');
  return <div className="wrap py-20 lg:py-28"><h1 className="h-page">{d.error}</h1><p className="mt-4 text-muted">{d.errorText}</p><button type="button" onClick={reset} className="btn-main mt-8">{d.retry}</button></div>;
}
