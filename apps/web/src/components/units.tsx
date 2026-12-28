import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Faculty, FacultyFull } from '@/lib/api';
import { href, plural, position, type Dict, type Locale } from '@/lib/i18n';
import { look } from '@/lib/look';
import { Face } from './ui';

/** Fakultetning kafedralari: nomi, mudiri va xodimlari soni */
export function ChairCards({ list, l, d }: { list: FacultyFull['chairs']; l: Locale; d: Dict }) {
  const v = look(), people = (n: number) => n > 0 && `${n}${l === 'cn' ? '' : ' '}${plural(l, n, d.inside.people)}`;
  if (v === 'saroy') {
    return (
      <ul className="wall on-dark sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => (
          <li key={c.slug}>
            <Link href={href(l, `/chair/${c.slug}`)} className="group relative isolate flex h-full min-h-72 flex-col justify-between gap-10 bg-linear-to-br from-pine to-link p-7 text-white">
              <span aria-hidden className="absolute inset-0 -z-10 bg-link opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-active:opacity-100" />
              <span className="disp text-[1.7rem] leading-[1.14] text-pretty wrap-anywhere hyphens-auto">{c.name}</span>
              <span className="flex items-end gap-4 leading-snug">
                {c.head && <Face src={c.head.photo} name={c.head.name} sizes="72px" className="arch h-21 w-18" />}
                <span className="min-w-0 flex-1 self-center wrap-anywhere">{c.head && <span className="block font-medium">{c.head.name}</span>}<span className="block text-[0.9375rem] text-white/80">{people(c.people)}</span></span>
                <ArrowRight size={22} aria-hidden className="mb-1 shrink-0 text-mint transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="wall hues sm:grid-cols-2 xl:grid-cols-3">
      {list.map((c) => (
        <li key={c.slug}>
          <Link href={href(l, `/chair/${c.slug}`)} className="card-link group flex h-full min-h-64 flex-col justify-between gap-8 ovoz:min-h-60 ovoz:gap-7 ovoz:p-7">
            <span className="title flex items-start justify-between gap-5 p-6 text-[1.6rem] leading-[1.08] text-pretty wrap-anywhere hyphens-auto lg:p-7 ovoz:p-0! ovoz:text-[1.45rem] ovoz:leading-[1.18]">{c.name}<ArrowRight size={24} aria-hidden className="go mt-1 text-ink!" /></span>
            <span className="flex items-stretch leading-snug ovoz:items-center">
              {c.head && <Face src={c.head.photo} name={c.head.name} sizes="112px" className="size-24 ovoz:size-18 ovoz:rounded-full" />}
              <span className="min-w-0 self-end px-5 pb-4 wrap-anywhere ovoz:self-center ovoz:px-4 ovoz:pb-0">{c.head && <span className="block font-bold">{c.head.name}</span>}<span className="block text-[0.9375rem] text-ink/75">{people(c.people)}</span></span>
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
    <ul className="koshin:rule-t saroy:space-y-5 ovoz:space-y-3">
      {list.map((f) => (
        <li key={f.slug} className="grid gap-x-10 koshin:rule-b saroy:overflow-clip saroy:rounded-[1.25rem] saroy:border saroy:border-line ovoz:overflow-clip ovoz:rounded-[2.5rem] ovoz:bg-mist lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] saroy:lg:gap-x-4 ovoz:lg:gap-x-4">
          <Link href={href(l, `/faculty/${f.slug}`)} className="group flex min-h-40 items-stretch justify-between gap-5 transition-colors duration-200 koshin:bg-leaf koshin:hover:bg-hover koshin:active:bg-hover saroy:items-end saroy:bg-linear-to-br saroy:from-pine saroy:to-link saroy:text-white saroy:hover:from-link ovoz:rounded-[2.5rem] ovoz:bg-leaf ovoz:hover:bg-hover ovoz:active:bg-hover sm:min-h-52 saroy:sm:min-h-64">
            <span className="flex min-w-0 flex-1 flex-col justify-between gap-6 self-stretch p-5 sm:p-7 ovoz:sm:p-9">
              <h2 className="text-[clamp(1.6rem,2.7vw,2.75rem)] leading-[1.04] text-pretty ovoz:text-[clamp(1.35rem,2.1vw,2.125rem)] ovoz:leading-[1.16]">{f.name}</h2>
              {f.dean ? <span className="leading-snug"><span className="block text-[0.9375rem] opacity-80">{position(d, 'Dekan')}</span><span className="font-bold saroy:font-medium">{f.dean.name}</span></span> : <ArrowRight size={26} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />}
            </span>
            {f.dean && <Face src={f.dean.photo} name={f.dean.name} sizes="208px" className="w-28 sm:w-48 saroy:arch saroy:mr-5 saroy:aspect-[4/5] saroy:sm:mr-8 saroy:sm:w-40 ovoz:mr-5 ovoz:size-24 ovoz:self-center ovoz:rounded-full ovoz:sm:mr-8 ovoz:sm:size-36" />}
          </Link>
          {f.chairs.length > 0 && <ul className="grid content-center py-3 saroy:px-3 ovoz:px-3 lg:py-4">{f.chairs.map((c) => <li key={c.slug} className="border-line koshin:not-last:border-b saroy:not-last:border-b"><Link href={href(l, `/chair/${c.slug}`)} className="row-link min-h-13 py-3 text-lg leading-snug font-semibold saroy:font-medium">{c.name}<ArrowRight size={20} aria-hidden className="go" /></Link></li>)}</ul>}
        </li>
      ))}
    </ul>
  );
}
