'use client';
import { ChevronDown, ExternalLink, Eye, Menu, Phone, Search, Send, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent as RPointer } from 'react';
import type { Site } from '@/lib/api';
import { href, LOCALE_NAME, LOCALES, HTML_LANG, RECTOR_BOT, type Dict, type Locale } from '@/lib/i18n';
import { AccessPanel } from './access';
import { keepSelection } from './reader';
import { Flag } from './flag';
import { Goal } from './goal';
import { Logo } from './logo';

type Text = ComponentProps<typeof AccessPanel>['d'] & Pick<Dict, 'uni' | 'short' | 'menu' | 'close' | 'search' | 'news' | 'contact' | 'appeal' | 'bot' | 'programs' | 'hotline' | 'a11y' | 'sdg' | 'official'>;

type Item = Site['menu'][number]['items'][number];

export function Header({ l, d, menu, hotline }: { l: Locale; d: Text; menu: Site['menu']; hotline: Site['settings']['hotline'] }) {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [fold, setFold] = useState<string | null>(null);
  const [access, setAccess] = useState(false);
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Bosib ochilgan menyu sichqoncha ketganda yopilmaydi */
  const pinned = useRef(false);
  const close = () => { clearTimeout(timer.current); pinned.current = false; setOpen(null); };

  useEffect(() => { close(); sheet.current?.close(); }, [path]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const btn = root.current?.querySelector<HTMLElement>('nav button[aria-expanded="true"]');
      if (btn?.parentElement?.contains(document.activeElement)) btn.focus();
      close(); setAccess(false);
    };
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { close(); setAccess(false); } };
    // Oyna kengaysa, yon menyu ortiqcha bo'lib qoladi
    const wide = () => { if (sheet.current?.open && !root.current?.querySelector<HTMLElement>('[data-menu-button]')?.offsetParent) sheet.current.close(); };
    addEventListener('keydown', key); addEventListener('pointerdown', out); addEventListener('resize', wide);
    return () => { clearTimeout(timer.current); removeEventListener('keydown', key); removeEventListener('pointerdown', out); removeEventListener('resize', wide); };
  }, []);

  // Sichqoncha uchun: tasodifiy o'tishda ochilmaydi, panelga yetib borguncha yopilmaydi
  const over = (e: RPointer) => {
    if (e.pointerType !== 'mouse') return;
    const zone = (e.target as Element).closest<HTMLElement>('[data-zone]')?.dataset.zone;
    clearTimeout(timer.current);
    if (zone === open && zone) return;
    if (zone) timer.current = setTimeout(() => { pinned.current = false; setAccess(false); setOpen(zone); }, open ? 60 : 130);
    else if (open && !pinned.current) timer.current = setTimeout(close, 240);
  };
  const leave = (e: RPointer) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    if (!pinned.current) timer.current = setTimeout(close, 240);
  };
  const toggle = (key: string) => {
    clearTimeout(timer.current); setAccess(false);
    if (open === key && pinned.current) close(); else { pinned.current = true; setOpen(key); }
  };

  // Joriy sahifaning o'zini boshqa tilda ochadi
  const bare = path.replace(/^\/(uz|ru|en|cn)(?=\/|$)/, '') || '/';
  const itemHref = (i: Item) => href(l, i.url ?? `/${i.slug}`);
  const here = (i: Item) => bare === (i.url ?? `/${i.slug}`);
  const direct = [{ to: '/dasturlar', name: l === 'ru' ? 'Программы' : d.programs }, { to: '/yangiliklar', name: d.news }, { to: '/aloqa', name: d.contact }];
  const tel = `tel:${hotline.phone.replace(/\s/g, '')}`;
  const item = (s: Site['menu'][number], i: Item, cls: string) => (
    <Link href={itemHref(i)} prefetch={false} aria-current={here(i) ? 'page' : undefined} onClick={() => { close(); sheet.current?.close(); }}
      className={`row-link leading-snug aria-[current]:bg-tint aria-[current]:font-semibold aria-[current]:text-link ${cls}`}>
      {s.key === 'sdg' ? <Goal title={i.title} l={l} /> : <span className="min-w-0">{i.title}</span>}
      {i.url && /^https?:/.test(i.url) && <ExternalLink size={15} aria-hidden className="shrink-0 text-muted" />}
    </Link>
  );

  return (
    <>
    <div className="scrim fixed inset-0 z-30 bg-pine-deep/45" data-open={open ? '' : undefined} aria-hidden />
    <header ref={root} onPointerOver={over} onPointerLeave={leave} className="@container sticky top-0 z-40">
      <div className="on-dark bg-pine-deep text-sm text-white">
        <div className="wrap flex min-h-11 items-center justify-between gap-2 sm:gap-4 lg:min-h-8">
          <div className="flex min-w-0 items-center gap-5">
          <span className="flex min-w-0 items-center gap-2 text-xs leading-tight sm:text-sm sm:@min-[30rem]:whitespace-nowrap"><Flag className="h-3.5 w-7 shrink-0 rounded-[2px]" /><span className={l === 'ru' ? '@max-[21rem]:sr-only' : '@max-[18rem]:sr-only'}>{d.official}</span></span>
          <a href={tel} className="hidden py-1 whitespace-nowrap transition-colors hover:text-mint lg:@min-[63rem]:block">{d.hotline}: {hotline.phone}</a>
          <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 py-1 whitespace-nowrap transition-colors hover:text-mint @min-[77rem]:flex"><Send size={15} aria-hidden />{d.bot}</a>
          </div>
          <div className="flex shrink-0 items-center">
            <button type="button" onMouseDown={keepSelection} onClick={() => { setAccess(!access); close(); }} aria-expanded={access} className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 transition-colors hover:text-mint sm:px-3 lg:min-h-8">
              <Eye size={17} aria-hidden /><span className="sr-only lg:not-sr-only lg:whitespace-nowrap">{d.a11y}</span>
            </button>
            <ul className="flex">
              {LOCALES.map((x) => (
                <li key={x}><Link href={href(x, bare)} hrefLang={HTML_LANG[x]} lang={HTML_LANG[x]} title={LOCALE_NAME[x]} aria-label={x === 'cn' ? LOCALE_NAME[x] : `${x.toUpperCase()}, ${LOCALE_NAME[x]}`} aria-current={x === l ? 'true' : undefined} prefetch={false}
                  className={`grid min-h-11 min-w-[min(2.25rem,11.25vw)] place-items-center uppercase sm:min-w-11 lg:min-h-8 lg:min-w-9 ${x === l ? 'font-semibold text-mint' : 'text-white/85 transition-colors hover:text-mint'}`}>{x === 'cn' ? '中文' : x}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {access && <AccessPanel d={d} />}
      <div className="on-dark bg-pine text-white">
      <div className="wrap flex min-h-15 items-stretch justify-between gap-4 @min-[77rem]:min-h-17 @min-[77rem]:gap-6">
        <Link href={href(l, '/')} className="flex min-w-0 items-center gap-2.5 py-1">
          <Logo className="size-10 shrink-0" />
          {/* To'liq nom ikki qatorga sig'magan joyda (telefon, ruscha kompyuter menyusi) qisqasi ko'rinadi */}
          <span className="max-w-[16rem] font-display text-[0.9375rem] leading-[1.15] font-medium">
            <span className={`sr-only @min-[34rem]:not-sr-only ${l === 'ru' ? '@min-[77rem]:sr-only' : ''}`}>{d.uni}</span>
            <span aria-hidden className={`text-lg @max-[17rem]:hidden @min-[34rem]:hidden ${l === 'ru' ? '@min-[77rem]:inline' : ''}`}>{d.short}</span>
          </span>
        </Link>
        <nav aria-label={d.menu} className="hidden @min-[77rem]:block">
          <ul className="flex h-full">
            {menu.map((s) => (
              <li key={s.key} data-zone={s.key} className="flex">
                <button type="button" aria-expanded={open === s.key} aria-controls={`menu-${s.key}`} onClick={() => toggle(s.key)} className="nav-top"
                  onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); pinned.current = true; setOpen(s.key); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(`#menu-${s.key} a`)?.focus())); } }}>
                  {s.title}<ChevronDown size={16} aria-hidden className={`transition-transform duration-200 ${open === s.key ? 'rotate-180' : ''}`} />
                </button>
                <div id={`menu-${s.key}`} data-open={open === s.key ? '' : undefined} className="mega absolute inset-x-0 top-full max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain bg-paper text-ink shadow-[0_24px_48px_-24px_rgb(7_43_38/0.45)]">
                  <div className="wrap grid grid-cols-[13rem_1fr] gap-x-8 py-8">
                    <p className="font-display text-3xl leading-tight text-balance">{s.key === 'sdg' ? d.sdg : s.title}</p>
                    <ul className="grid auto-cols-fr grid-flow-col gap-x-4 border-l border-line pl-5" style={{ gridTemplateRows: `repeat(${Math.ceil(s.items.length / 3)}, auto)` }}>
                      {s.items.map((i) => <li key={i.slug} className="grid">{item(s, i, 'min-h-11 py-2')}</li>)}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
            {direct.map((x) => <li key={x.to} className="flex"><Link href={href(l, x.to)} aria-current={bare === x.to ? 'page' : undefined} className="nav-top">{x.name}</Link></li>)}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <Link href={href(l, '/qidiruv')} aria-label={d.search} className="icon-btn hover:bg-white/10 hover:text-mint"><Search size={21} aria-hidden /></Link>
          <Link href={href(l, '/murojaat')} className="btn-mint ml-1 hidden min-h-10 py-1.5 whitespace-nowrap @min-[48rem]:inline-flex">{d.appeal}</Link>
          <button type="button" data-menu-button aria-haspopup="dialog" aria-label={d.menu} onClick={() => { setFold(null); setAccess(false); sheet.current?.showModal(); }} className="icon-btn hover:bg-white/10 hover:text-mint @min-[77rem]:hidden"><Menu aria-hidden /></button>
        </div>
      </div>
      </div>
    </header>

    <dialog ref={sheet} aria-label={d.menu} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="sheet fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink sm:w-[26rem]">
      <div className="flex h-full flex-col">
        <div className="flex min-h-16 shrink-0 items-center justify-between border-b border-line pr-3 pl-5">
          <p className="font-display text-2xl">{d.menu}</p>
          <button type="button" aria-label={d.close} onClick={() => sheet.current?.close()} className="icon-btn"><X aria-hidden /></button>
        </div>
        <nav aria-label={d.menu} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3">
          {menu.map((s) => (
            <div key={s.key}>
              <button type="button" aria-expanded={fold === s.key} aria-controls={`fold-${s.key}`} onClick={() => setFold(fold === s.key ? null : s.key)} className="row-link min-h-13 w-full text-left text-lg font-medium aria-expanded:text-link">
                {s.title}<ChevronDown size={20} aria-hidden className={`shrink-0 transition-transform duration-200 ${fold === s.key ? 'rotate-180' : ''}`} />
              </button>
              <div id={`fold-${s.key}`} className="fold" data-open={fold === s.key ? '' : undefined}>
                <ul className="ml-3 border-l border-line pl-2">{s.items.map((i) => <li key={i.slug}>{item(s, i, 'min-h-11 py-2')}</li>)}</ul>
              </div>
            </div>
          ))}
          {direct.map((x) => <Link key={x.to} href={href(l, x.to)} onClick={() => sheet.current?.close()} aria-current={bare === x.to ? 'page' : undefined} className="row-link min-h-13 text-lg font-medium aria-[current]:text-link">{x.name}</Link>)}
        </nav>
        <div className="grid shrink-0 gap-2 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] landscape:grid-cols-2 landscape:p-3">
          <Link href={href(l, '/murojaat')} onClick={() => sheet.current?.close()} className="btn-main">{d.appeal}</Link>
          <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-line px-3"><Send size={17} aria-hidden />{d.bot}</a>
          <a href={tel} className="btn-line px-3 whitespace-nowrap"><Phone size={17} aria-hidden />{hotline.phone}</a>
        </div>
      </div>
    </dialog>
    </>
  );
}
