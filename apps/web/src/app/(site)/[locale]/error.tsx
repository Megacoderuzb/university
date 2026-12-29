'use client';
import { useParams } from 'next/navigation';
import { Lost } from '@/components/lost';
import { useLive } from '@/components/look';
import { Often } from '@/components/often';
import { place } from '@/lib/look';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const { l } = place(String(useParams().locale)) ?? { l: 'uz' as const }, { d, look } = useLive();
  return (
    <>
      <Lost look={look} title={d.error} text={d.errorText} marks={['!', '¡', '！', '…']}><button type="button" onClick={reset} className="btn-mint mt-8 w-fit">{d.retry}</button></Lost>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} view={look} /></div>
    </>
  );
}
