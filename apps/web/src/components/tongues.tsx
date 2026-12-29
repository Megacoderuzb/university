import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { brief, NATIVE, type TONGUES } from '@/lib/tongues';
import type { taughtLangs } from '@/lib/tracks';

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Fakultet yoki kafedrada o'qitiladigan tillar: sarlavha ostidagi tugmalar, har biri o'z dasturlarini ochadi */
export function TongueLinks({ list, l, d }: { list: typeof TONGUES; l: Locale; d: Dict }) {
  if (!list.length) return null;
  return (
    <ul aria-label={d.programs} className="mt-8 flex flex-wrap gap-2">
      {list.map((t) => <li key={t.code}><Link href={href(l, `/dasturlar?language=${t.code}`)} className="btn-mint">{up(d.tongue[t.code])}<ArrowRight size={17} aria-hidden /></Link></li>)}
    </ul>
  );
}
