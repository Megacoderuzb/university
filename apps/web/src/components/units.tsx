import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Faculty, FacultyFull } from '@/lib/api';
import { href, plural, position, type Dict, type Locale } from '@/lib/i18n';
import { Face } from './ui';

/** Fakultetning kafedralari: nomi, mudiri va xodimlari soni */
export function ChairCards({ list, l, d }: { list: FacultyFull['chairs']; l: Locale; d: Dict }) {
  const people = (n: number) => n > 0 && `${n}${l === 'cn' ? '' : ' '}${plural(l, n, d.inside.people)}`;
  return (
    <ul className="wall hues sm:grid-cols-2 xl:grid-cols-3">
      {list.map((c) => (
        <li key={c.slug}>
          <Link href={href(l, `/chair/${c.slug}`)} className="card-link group flex h-full flex-col justify-between min-h-60 gap-7 p-7">
            <span className="title flex items-start justify-between gap-5 text-pretty wrap-anywhere hyphens-auto p-0 text-[1.45rem] leading-[1.18]">{c.name}<ArrowRight size={24} aria-hidden className="go mt-1 text-ink!" /></span>
            <span className="flex leading-snug items-center">
              {c.head && <Face src={c.head.photo} name={c.head.name} sizes="112px" className="size-18 rounded-full" />}
              <span className="min-w-0 wrap-anywhere self-center px-4 pb-0">{c.head && <span className="block font-bold">{c.head.name}</span>}<span className="block text-[0.9375rem] text-ink/75">{people(c.people)}</span></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Hamma fakultet: dekani bilan yirik karta, yonida kafedralari */
export function FacultyRows({ list, l, d }: { list: Faculty[]; l: Locale; d: Dict }) {
  return (
    <ul className="space-y-3">
      {list.map((f) => (
        <li key={f.slug} className="grid gap-x-10 overflow-clip rounded-[2.5rem] bg-mist lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-4">
          <Link href={href(l, `/faculty/${f.slug}`)} className="group flex min-h-40 items-stretch justify-between gap-5 transition-colors duration-200 rounded-[2.5rem] bg-leaf hover:bg-hover active:bg-hover sm:min-h-52">
            <span className="flex min-w-0 flex-1 flex-col justify-between gap-6 self-stretch p-5 sm:p-9">
              <h2 className="text-pretty text-[clamp(1.35rem,2.1vw,2.125rem)] leading-[1.16]">{f.name}</h2>
              {f.dean ? <span className="leading-snug"><span className="block text-[0.9375rem] opacity-80">{position(d, 'Dekan')}</span><span className="font-bold">{f.dean.name}</span></span> : <ArrowRight size={26} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />}
            </span>
            {f.dean && <Face src={f.dean.photo} name={f.dean.name} sizes="208px" className="mr-5 size-24 self-center rounded-full sm:mr-8 sm:size-36" />}
          </Link>
          {f.chairs.length > 0 && <ul className="grid content-center py-3 px-3 lg:py-4">{f.chairs.map((c) => <li key={c.slug}><Link href={href(l, `/chair/${c.slug}`)} className="row-link min-h-13 py-3 text-lg leading-snug font-semibold">{c.name}<ArrowRight size={20} aria-hidden className="go" /></Link></li>)}</ul>}
        </li>
      ))}
    </ul>
  );
}
