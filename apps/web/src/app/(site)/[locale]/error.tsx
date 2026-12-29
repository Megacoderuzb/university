'use client';
import { useParams } from 'next/navigation';
import { Lost } from '@/components/lost';
import { useLive } from '@/components/live';
import { Often } from '@/components/often';
import { isLocale } from '@/lib/i18n';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const at = String(useParams().locale), l = isLocale(at) ? at : 'uz', { d } = useLive();
  return (
    <>
      <Lost title={d.error} text={d.errorText} marks={['!', '¡', '！', '…']}><button type="button" onClick={reset} className="btn-mint mt-8 w-fit">{d.retry}</button></Lost>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} /></div>
    </>
  );
}
