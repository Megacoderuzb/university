'use client';
import { ChevronDown, ExternalLink, Eye, Menu, Search, Send, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent as RPointer } from 'react';
import type { MenuGroup, MenuItem, Site } from '@/lib/api';
import { href, LOCALE_NAME, LOCALES, HTML_LANG, RECTOR_BOT, type Dict, type Locale } from '@/lib/i18n';
import { AccessPanel } from './access';
import { keepSelection } from './reader';
import { Flag } from './flag';
import { Goal } from './goal';
import { Logo } from './logo';

type Text = ComponentProps<typeof AccessPanel>['d'] & Pick<Dict, 'uni' | 'short' | 'menu' | 'close' | 'search' | 'searchPh' | 'find' | 'news' | 'appeal' | 'appealNav' | 'bot' | 'hotline' | 'official'>;
type Section = Site['menu'][number];

/** Guruhga ajratilmagan sahifalar sarlavhasiz birinchi ustun bo'ladi */
const columns = (s: Section): MenuGroup[] => [{ key: s.key, title: '', items: s.items }, ...s.groups].filter((g) => g.items.length);
/** Menyuda yo'q ichki sahifalar qaysi menyu bandiga tegishli */
const HOME_OF: [RegExp, string][] = [[/^\/news\//, '/yangiliklar'], [/^\/(faculty|chair)\//, '/fakultetlar-va-kafedralar'], [/^\/teacher\//, '/staff']];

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

  useEffect(() => { close(); setAccess(false); sheet.current?.close(); }, [path]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Ochiq oyna ichida turgan fokus uni ochgan tugmaga qaytadi
      const btn = [...root.current?.querySelectorAll<HTMLElement>('button[aria-expanded="true"]') ?? []].find((b) => b.checkVisibility() && document.getElementById(b.getAttribute('aria-controls') ?? '')?.contains(document.activeElement));
      btn?.focus();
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
  const toggleAccess = () => { close(); setAccess(!access); };

  // Joriy sahifaning o'zini boshqa tilda ochadi
  const bare = path.replace(/^\/(uz|ru|en|cn)(?=\/|$)/, '') || '/';
  const at = HOME_OF.find(([re]) => re.test(bare))?.[1] ?? bare;
  const here = (i: MenuItem) => at === (i.url ?? `/${i.slug}`);
  const sections = menu.filter((s) => !s.hidden && columns(s).length);
  const current = sections.find((s) => columns(s).some((g) => g.items.some(here)))?.key;
  const news = { to: href(l, '/yangiliklar'), on: at === '/yangiliklar' ? ('page' as const) : undefined };
  const tel = `tel:${hotline.phone.replace(/\s/g, '')}`;
  const item = (s: Section, i: MenuItem) => (
    <Link href={href(l, i.url ?? `/${i.slug}`)} prefetch={false} aria-current={here(i) ? 'page' : undefined} onClick={() => { close(); sheet.current?.close(); }}
      className="row-link min-h-11 justify-start gap-2 py-2 leading-snug aria-[current]:bg-tint aria-[current]:font-semibold aria-[current]:text-link">
      {s.key === 'sdg' ? <Goal title={i.title} l={l} /> : <span className="min-w-0">{i.title}</span>}
      {i.url && /^https?:/.test(i.url) && <ExternalLink size={15} aria-hidden className="shrink-0 text-muted" />}
    </Link>
  );
  const eye = (cls: string) => (
    <button type="button" onMouseDown={keepSelection} onClick={toggleAccess} aria-expanded={access} aria-controls="access" aria-label={d.a11y} title={d.a11y} className={`icon-btn hover:bg-white/10 hover:text-mint aria-expanded:text-mint ${cls}`}><Eye size={21} aria-hidden /></button>
  );

  return (
    <>
    <div className="scrim fixed inset-0 z-30 bg-pine-deep/45" data-open={open ? '' : undefined} aria-hidden />
    {/* contents: tepadagi yupqa qator sahifa bilan ketadi, asosiy qator esa sahifa bo'ylab joyida qoladi */}
    <header ref={root} onPointerOver={over} onPointerLeave={leave} className="contents">
      <div className="on-dark @container bg-pine-deep text-sm text-white">
        <div className="wrap flex min-h-11 items-center justify-between gap-2 sm:gap-4 lg:min-h-9">
          <div className="flex min-w-0 items-center gap-6">
            <span className="flex min-w-0 items-center gap-2 text-xs leading-tight sm:text-sm sm:@min-[30rem]:whitespace-nowrap"><Flag className="h-3.5 w-7 shrink-0 rounded-[2px]" /><span className="@max-[21rem]:sr-only">{d.official}</span></span>
            <a href={tel} className="hidden py-1 whitespace-nowrap transition-colors hover:text-mint @min-[48rem]:block">{d.hotline}: {hotline.phone}</a>
            <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 py-1 whitespace-nowrap transition-colors hover:text-mint @min-[64rem]:flex"><Send size={15} aria-hidden />{d.bot}</a>
          </div>
          <div className="flex shrink-0 items-center">
            {eye('@min-[48rem]:hidden')}
            <ul className="flex">
              {LOCALES.map((x) => (
                <li key={x}><Link href={href(x, bare)} hrefLang={HTML_LANG[x]} lang={HTML_LANG[x]} title={LOCALE_NAME[x]} aria-label={x === 'cn' ? LOCALE_NAME[x] : `${x.toUpperCase()}, ${LOCALE_NAME[x]}`} aria-current={x === l ? 'true' : undefined} prefetch={false}
                  className={`grid min-h-11 min-w-[min(2.25rem,11.25vw)] place-items-center uppercase sm:min-w-11 lg:min-h-9 lg:min-w-9 ${x === l ? 'font-semibold text-mint' : 'text-white/85 transition-colors hover:text-mint'}`}>{x === 'cn' ? '中文' : x}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="on-dark @container sticky top-0 z-40 bg-pine text-white">
      <div className="wrap relative flex min-h-15 items-stretch justify-between gap-2 @min-[74rem]:min-h-17 @min-[74rem]:gap-6">
        <Link href={href(l, '/')} className="flex min-w-0 items-center gap-2 py-1.5 sm:gap-2.5">
          <Logo className="size-10 shrink-0 @min-[74rem]:size-11" />
          {/* To'liq nom ikki-uch qatorga sig'magan joyda qisqasi ko'rinadi: juda tor telefon, ruscha kompyuter menyusi */}
          <span className={`max-w-[17rem] font-display leading-[1.14] font-medium text-pretty ${l === 'ru' ? 'text-[0.775rem] @min-[34rem]:text-[0.84rem]' : 'text-[0.9375rem]'}`}>
            <span className={l === 'ru' ? '@max-[21rem]:sr-only @min-[74rem]:@max-[78rem]:sr-only' : '@max-[19rem]:sr-only'}>{d.uni}</span>
            <span aria-hidden className={`hidden text-lg ${l === 'ru' ? '@max-[21rem]:inline @min-[74rem]:@max-[78rem]:inline' : '@max-[19rem]:inline'} @max-[14rem]:hidden`}>{d.short}</span>
          </span>
        </Link>
        <nav aria-label={d.menu} className="ml-auto hidden @min-[74rem]:block">
          <ul className="flex h-full">
            {sections.map((s) => (
              <li key={s.key} data-zone={s.key} className="flex">
                <button type="button" aria-expanded={open === s.key} aria-controls={`menu-${s.key}`} aria-current={current === s.key ? 'true' : undefined} onClick={() => toggle(s.key)} className="nav-top"
                  onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); pinned.current = true; setOpen(s.key); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(`#menu-${s.key} a`)?.focus())); } }}>
                  {s.title}<ChevronDown size={16} aria-hidden className={`transition-transform duration-200 ${open === s.key ? 'rotate-180' : ''}`} />
                </button>
                <div id={`menu-${s.key}`} data-open={open === s.key ? '' : undefined} className="mega absolute inset-x-[calc(50%-50cqw)] top-full max-h-[calc(100dvh-6.75rem)] overflow-y-auto overscroll-contain bg-paper text-ink shadow-[0_24px_48px_-24px_rgb(7_43_38/0.45)]">
                  <div className="wrap grid grid-cols-[11rem_1fr] gap-x-10 py-9">
                    <p className="font-display text-3xl leading-tight text-balance">{s.title}</p>
                    <div className="grid grid-cols-3 gap-x-6 gap-y-8 border-l border-line pl-6">
                      {columns(s).map((g) => (
                        <div key={g.key} className={s.groups.length ? '' : 'col-span-3'}>
                          {g.title && <p id={`g-${g.key}`} className="px-3 pb-2 text-sm font-semibold text-muted">{g.title}</p>}
                          <ul aria-labelledby={g.title ? `g-${g.key}` : undefined} className={s.groups.length ? '' : 'columns-3 gap-6'}>{g.items.map((i) => <li key={i.slug} className="break-inside-avoid">{item(s, i)}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            ))}
            <li className="flex"><Link href={news.to} aria-current={news.on} className="nav-top">{d.news}</Link></li>
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          {eye('hidden @min-[48rem]:grid')}
          <Link href={href(l, '/qidiruv')} aria-label={d.search} title={d.search} className="icon-btn hover:bg-white/10 hover:text-mint"><Search size={21} aria-hidden /></Link>
          <Link href={href(l, '/murojaat')} className="btn-mint ml-1.5 hidden min-h-10 py-1.5 whitespace-nowrap @min-[48rem]:inline-flex">{d.appealNav}</Link>
          <button type="button" data-menu-button aria-haspopup="dialog" aria-label={d.menu} onClick={() => { setFold(current ?? null); setAccess(false); sheet.current?.showModal(); }} className="icon-btn hover:bg-white/10 hover:text-mint @min-[74rem]:hidden"><Menu aria-hidden /></button>
        </div>
        {access && <AccessPanel d={d} />}
      </div>
      </div>
    </header>

    <dialog ref={sheet} aria-label={d.menu} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="sheet fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink sm:w-[26rem]">
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-line py-2.5 pr-3 pl-4">
          {/* Birinchi turgani uchun fokus shu tugmaga tushadi: qidiruvga tushsa, telefonda klaviatura ochilib ketardi */}
          <button type="button" aria-label={d.close} onClick={() => sheet.current?.close()} className="icon-btn order-last"><X aria-hidden /></button>
          <form action={href(l, '/qidiruv')} role="search" className="relative min-w-0 flex-1">
            <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} maxLength={100} required className="field pr-12" />
            <button aria-label={d.find} className="icon-btn absolute inset-y-0 right-0 text-link"><Search size={20} aria-hidden /></button>
          </form>
        </div>
        <nav aria-label={d.menu} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3">
          {sections.map((s) => (
            <div key={s.key}>
              <button type="button" aria-expanded={fold === s.key} aria-controls={`fold-${s.key}`} onClick={() => setFold(fold === s.key ? null : s.key)} className="row-link min-h-13 w-full text-left text-lg font-medium aria-expanded:text-link">
                {s.title}<ChevronDown size={20} aria-hidden className={`shrink-0 transition-transform duration-200 ${fold === s.key ? 'rotate-180' : ''}`} />
              </button>
              <div id={`fold-${s.key}`} className="fold" data-open={fold === s.key ? '' : undefined}>
                <div className="ml-3 space-y-3 border-l border-line pb-3 pl-2">
                  {columns(s).map((g) => (
                    <div key={g.key}>
                      {g.title && <p id={`f-${g.key}`} className="px-3 pt-1.5 pb-1 text-sm font-semibold text-muted">{g.title}</p>}
                      <ul aria-labelledby={g.title ? `f-${g.key}` : undefined}>{g.items.map((i) => <li key={i.slug}>{item(s, i)}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          <Link href={news.to} onClick={() => sheet.current?.close()} aria-current={news.on} className="row-link min-h-13 text-lg font-medium aria-[current]:text-link">{d.news}</Link>
          <button type="button" onClick={() => { sheet.current?.close(); setAccess(true); }} className="row-link mt-2 min-h-13 w-full justify-start border-t border-line text-left"><Eye size={20} aria-hidden className="shrink-0 text-link" />{d.a11y}</button>
        </nav>
        <div className="grid shrink-0 gap-2 border-t border-line p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] landscape:grid-cols-2 landscape:p-3">
          <Link href={href(l, '/murojaat')} onClick={() => sheet.current?.close()} className="btn-main">{d.appeal}</Link>
          <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-line px-3"><Send size={17} aria-hidden />{d.bot}</a>
          <p className="text-center text-sm text-muted landscape:col-span-2">{d.hotline}: <a href={tel} className="inline-block py-2 font-medium whitespace-nowrap text-link">{hotline.phone}</a></p>
        </div>
      </div>
    </dialog>
    </>
  );
}
