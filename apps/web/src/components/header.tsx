'use client';
import { ChevronDown, Eye, Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Site } from '@/lib/api';
import { href, LOCALE_NAME, LOCALES, HTML_LANG, type Dict, type Locale } from '@/lib/i18n';
import { AccessPanel } from './access';
import { Logo } from './logo';

type Text = Pick<Dict, 'uni' | 'short' | 'menu' | 'close' | 'search' | 'news' | 'contact' | 'appeal' | 'programs' | 'hotline' | 'ext' | 'a11y' | 'textSize' | 'contrast' | 'noImages' | 'reset' | 'readAloud' | 'stop'>;

export function Header({ l, d, menu, hotline }: { l: Locale; d: Text; menu: Site['menu']; hotline: Site['settings']['hotline'] }) {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [access, setAccess] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => { setOpen(null); setMobile(false); }, [path]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); setAccess(false); } };
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { setOpen(null); setAccess(false); } };
    addEventListener('keydown', key); addEventListener('pointerdown', out);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); };
  }, []);
  // Joriy sahifaning o'zini boshqa tilda ochadi
  const bare = path.replace(/^\/(uz|ru|en|cn)(?=\/|$)/, '') || '/';
  const itemHref = (i: Site['menu'][number]['items'][number]) => href(l, i.url ?? `/${i.slug}`);
  const direct = [{ to: '/dasturlar', name: d.programs }, { to: '/yangiliklar', name: d.news }, { to: '/aloqa', name: d.contact }];
  const active = menu.find((s) => s.key === open);

  return (
    <header ref={root} className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="on-dark bg-pine-deep text-sm text-white">
        <div className="wrap flex min-h-10 items-center justify-between gap-4">
          <a href={`tel:${hotline.phone.replace(/\s/g, '')}`} className="py-2 hover:text-mint">
            <span className="hidden sm:inline">{d.hotline}: </span>{hotline.phone}<span className="hidden text-white/70 md:inline"> ({d.ext} {hotline.ext})</span>
          </a>
          <div className="flex items-center">
            <button type="button" onClick={() => setAccess(!access)} aria-expanded={access} className="flex min-h-10 items-center gap-1.5 px-3 hover:text-mint">
              <Eye size={17} aria-hidden /><span className="sr-only lg:not-sr-only">{d.a11y}</span>
            </button>
            <ul className="flex">
              {LOCALES.map((x) => (
                <li key={x}><Link href={href(x, bare)} hrefLang={HTML_LANG[x]} lang={HTML_LANG[x]} title={LOCALE_NAME[x]} aria-label={LOCALE_NAME[x]} aria-current={x === l ? 'true' : undefined} prefetch={false}
                  className={`grid min-h-10 min-w-9 place-items-center uppercase ${x === l ? 'font-semibold text-mint' : 'text-white/85 hover:text-white'}`}>{x === 'cn' ? '中文' : x}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {access && <AccessPanel d={d} lang={HTML_LANG[l]} />}
      <div className="wrap flex min-h-18 items-center justify-between gap-6">
        <Link href={href(l, '/')} className="flex min-w-0 items-center gap-3 py-2">
          <Logo className="size-12 shrink-0" />
          <span className="max-w-[17rem] font-display text-[0.95rem] leading-tight font-semibold sm:text-base xl:text-[0.95rem]">{d.uni}</span>
        </Link>
        <nav aria-label={d.menu} className="hidden items-center xl:flex">
          {menu.map((s) => (
            <button key={s.key} type="button" aria-expanded={open === s.key} onClick={() => setOpen(open === s.key ? null : s.key)}
              className={`flex min-h-11 items-center gap-1 px-2.5 font-medium whitespace-nowrap hover:text-link ${open === s.key ? 'text-link' : ''}`}>
              {s.title}<ChevronDown size={16} aria-hidden className={`transition-transform ${open === s.key ? 'rotate-180' : ''}`} />
            </button>
          ))}
          {direct.map((x) => <Link key={x.to} href={href(l, x.to)} className="flex min-h-11 items-center px-2.5 font-medium whitespace-nowrap hover:text-link">{x.name}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <Link href={href(l, '/qidiruv')} aria-label={d.search} className="grid size-11 place-items-center rounded-md hover:bg-mist"><Search size={21} aria-hidden /></Link>
          <Link href={href(l, '/murojaat')} className="btn-main hidden whitespace-nowrap md:inline-flex">{d.appeal}</Link>
          <button type="button" onClick={() => setMobile(!mobile)} aria-expanded={mobile} aria-label={mobile ? d.close : d.menu} className="grid size-11 place-items-center rounded-md hover:bg-mist xl:hidden">
            {mobile ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {active && (
        <div className="absolute inset-x-0 top-full hidden max-h-[70vh] overflow-y-auto border-y border-line bg-paper shadow-lg xl:block">
          <ul className="wrap columns-3 gap-10 py-7">
            {active.items.map((i) => <li key={i.slug} className="break-inside-avoid"><Link href={itemHref(i)} className="block py-1.5 hover:text-link hover:underline">{i.title}</Link></li>)}
          </ul>
        </div>
      )}
      {mobile && (
        <nav aria-label={d.menu} className="absolute inset-x-0 top-full h-[calc(100dvh-7rem)] overflow-y-auto border-t border-line bg-paper xl:hidden">
          <div className="wrap py-4">
            {menu.map((s) => (
              <details key={s.key} className="group border-b border-line">
                <summary className="flex min-h-13 list-none items-center justify-between text-lg font-medium [&::-webkit-details-marker]:hidden">{s.title}<ChevronDown size={20} aria-hidden className="transition-transform group-open:rotate-180" /></summary>
                <ul className="pb-4">{s.items.map((i) => <li key={i.slug}><Link href={itemHref(i)} className="block py-2.5 pl-3">{i.title}</Link></li>)}</ul>
              </details>
            ))}
            {direct.map((x) => <Link key={x.to} href={href(l, x.to)} className="flex min-h-13 items-center border-b border-line text-lg font-medium">{x.name}</Link>)}
            <Link href={href(l, '/murojaat')} className="btn-main mt-6 w-full">{d.appeal}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
