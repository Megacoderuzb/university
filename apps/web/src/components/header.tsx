'use client';
import { ChevronDown, ExternalLink, Eye, Menu, Phone, Search, Send, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent as RPointer } from 'react';
import type { MenuGroup, MenuItem, Site } from '@/lib/api';
import { href, LOCALE_NAME, LOCALES, HTML_LANG, RECTOR_BOT, type Dict, type Locale } from '@/lib/i18n';
import { AccessPanel } from './access';
import { keepSelection } from './reader';
import { Goal } from './goal';
import { Star } from './koshin';
import { Logo } from './logo';

type Text = ComponentProps<typeof AccessPanel>['d'] & Pick<Dict, 'uni' | 'short' | 'menu' | 'close' | 'search' | 'searchPh' | 'find' | 'news' | 'appeal' | 'appealNav' | 'bot' | 'hotline'>;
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
      className="row-link min-h-11 justify-start gap-2 py-2 leading-snug font-medium aria-[current]:bg-leaf aria-[current]:font-bold">
      {s.key === 'sdg' ? <Goal title={i.title} /> : <span className="min-w-0">{i.title}</span>}
      {i.url && /^https?:/.test(i.url) && <ExternalLink size={15} aria-hidden className="shrink-0 text-muted" />}
    </Link>
  );
  const eye = (cls: string) => (
    <button type="button" onMouseDown={keepSelection} onClick={toggleAccess} aria-expanded={access} aria-controls="access" aria-label={d.a11y} title={d.a11y} className={`icon-btn aria-expanded:bg-mint aria-expanded:text-ink ${cls}`}><Eye size={22} aria-hidden /></button>
  );

  // Ruscha va inglizcha nomlar uzunroq: kichik kompyuterda oralig'i torayadi
  const top = `nav-top ${l === 'ru' ? '@max-[96rem]:px-2.5' : l === 'en' ? '@max-[88rem]:px-3' : ''}`;
  const langs = (cls: string, own: string, rest: string) => LOCALES.map((x) => (
    <li key={x} className="contents"><Link href={href(x, bare)} hrefLang={HTML_LANG[x]} lang={HTML_LANG[x]} title={LOCALE_NAME[x]} aria-label={x === 'cn' ? LOCALE_NAME[x] : `${x.toUpperCase()}, ${LOCALE_NAME[x]}`} aria-current={x === l ? 'true' : undefined} prefetch={false}
      className={`grid place-items-center font-semibold uppercase transition-colors duration-150 ${cls} ${x === l ? own : rest}`}>{x === 'cn' ? '中文' : x}</Link></li>
  ));

  return (
    <>
    <div className="scrim fixed inset-0 z-30 bg-pine-deep/60" data-open={open ? '' : undefined} aria-hidden />
    {/* contents: telefondagi tillar qatori sahifa bilan ketadi, asosiy qator esa sahifa bo'ylab joyida qoladi */}
    <header ref={root} onPointerOver={over} onPointerLeave={leave} className="contents">
      <div className="@container"><div className="on-dark grid grid-cols-5 bg-pine text-white @min-[80rem]:hidden">
        <ul className="contents">{langs('min-h-11 text-[0.9375rem]', 'bg-mint text-ink', 'hover:bg-white/12')}</ul>
        {eye('h-full w-full')}
      </div></div>
      <div className="@container sticky top-0 z-40 border-b border-line bg-paper">
      <div className="relative flex min-h-16 items-stretch justify-between gap-2 pl-[var(--gut)] @min-[80rem]:min-h-18">
        <Link href={href(l, '/')} className="flex min-w-0 items-center gap-3 py-2">
          <Logo className="size-11 shrink-0 @min-[80rem]:size-12" />
          {/* To'liq nom sig'magan joyda qisqasi ko'rinadi: juda tor telefon, ruscha kompyuter menyusi */}
          <span className="max-w-[16.5rem] text-[0.875rem] leading-[1.18] font-bold tracking-[-0.015em] text-pretty @min-[34rem]:text-[0.9375rem]">
            <span className={l === 'ru' ? '@max-[27rem]:sr-only @min-[80rem]:@max-[108rem]:sr-only' : '@max-[21rem]:sr-only @min-[80rem]:@max-[88rem]:sr-only'}>{d.uni}</span>
            <span aria-hidden className={`hidden text-xl font-extrabold tracking-[-0.03em] ${l === 'ru' ? '@max-[27rem]:inline @min-[80rem]:@max-[108rem]:inline' : '@max-[21rem]:inline @min-[80rem]:@max-[88rem]:inline'} @max-[18rem]:hidden`}>{d.short}</span>
          </span>
        </Link>
        <nav aria-label={d.menu} className="ml-auto hidden @min-[80rem]:block">
          <ul className="flex h-full">
            {sections.map((s) => (
              <li key={s.key} data-zone={s.key} className="flex">
                <button type="button" aria-expanded={open === s.key} aria-controls={`menu-${s.key}`} aria-current={current === s.key ? 'true' : undefined} onClick={() => toggle(s.key)} className={top}
                  onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); pinned.current = true; setOpen(s.key); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(`#menu-${s.key} a`)?.focus())); } }}>
                  {s.title}<ChevronDown size={17} strokeWidth={2.4} aria-hidden className={`transition-transform duration-200 ${open === s.key ? 'rotate-180' : ''}`} />
                </button>
                <div id={`menu-${s.key}`} data-open={open === s.key ? '' : undefined} className="mega absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain bg-paper text-ink">
                  <div className="grid grid-cols-[minmax(15rem,25%)_1fr]">
                    <div className="on-dark relative overflow-hidden bg-pine py-9 pr-6 pl-[var(--gut)] text-white"><Star id={`m-${s.key}`} size={110} width={1.4} className="text-link/60" /><p className="relative text-[clamp(1.75rem,2.5vw,2.75rem)] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance">{s.title}</p></div>
                    <div className="grid grid-cols-3 gap-x-6 gap-y-8 py-9 pr-[var(--gut)] pl-7">
                      {columns(s).map((g) => (
                        <div key={g.key} className={s.groups.length ? '' : 'col-span-3'}>
                          {g.title && <p id={`g-${g.key}`} className="mx-3 mb-2 border-b-[3px] border-ink pb-2 text-lg leading-tight font-bold tracking-[-0.015em]">{g.title}</p>}
                          <ul aria-labelledby={g.title ? `g-${g.key}` : undefined} className={s.groups.length ? '' : 'columns-3 gap-6'}>{g.items.map((i) => <li key={i.slug} className="break-inside-avoid">{item(s, i)}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            ))}
            <li className="flex"><Link href={news.to} aria-current={news.on} className={top}>{d.news}</Link></li>
          </ul>
        </nav>
        <div className="flex shrink-0 items-stretch">
          <ul className="hidden items-center pr-1 @min-[80rem]:flex">{langs('min-h-11 min-w-9 text-[0.9375rem] @min-[88rem]:min-w-10', 'bg-pine text-white', 'hover:bg-mint')}</ul>
          <div className="flex items-center">
            {eye('hidden @min-[80rem]:grid')}
            <Link href={href(l, '/qidiruv')} aria-label={d.search} title={d.search} className="icon-btn @max-[80rem]:mr-1"><Search size={22} aria-hidden /></Link>
          </div>
          <Link href={href(l, '/murojaat')} className="hidden items-center bg-mint px-6 font-bold whitespace-nowrap transition-colors duration-150 hover:bg-ink hover:text-white active:bg-ink active:text-white @min-[48rem]:flex @min-[80rem]:ml-2">{d.appealNav}</Link>
          <button type="button" data-menu-button aria-haspopup="dialog" aria-label={d.menu} onClick={() => { setFold(current ?? null); setAccess(false); sheet.current?.showModal(); }} className="grid w-16 place-items-center bg-pine text-white transition-colors duration-150 hover:bg-ink active:bg-ink @min-[80rem]:hidden"><Menu size={26} aria-hidden /></button>
        </div>
        {access && <AccessPanel d={d} />}
      </div>
      </div>
    </header>

    <dialog ref={sheet} aria-label={d.menu} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="sheet fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink sm:w-[28rem]">
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center gap-2 py-2.5 pr-2.5 pl-4">
          {/* Birinchi turgani uchun fokus shu tugmaga tushadi: qidiruvga tushsa, telefonda klaviatura ochilib ketardi */}
          <button type="button" aria-label={d.close} onClick={() => sheet.current?.close()} className="icon-btn order-last"><X aria-hidden /></button>
          <form action={href(l, '/qidiruv')} role="search" className="relative min-w-0 flex-1">
            <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} maxLength={100} required className="field pr-12" />
            <button aria-label={d.find} className="icon-btn absolute inset-y-0.5 right-0.5"><Search size={20} aria-hidden /></button>
          </form>
        </div>
        <nav aria-label={d.menu} className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t-[3px] border-ink">
          {sections.map((s) => (
            <div key={s.key} className="border-b border-line">
              <button type="button" aria-expanded={fold === s.key} aria-controls={`fold-${s.key}`} onClick={() => setFold(fold === s.key ? null : s.key)} className="row-link min-h-15 w-full px-4 text-left text-[1.375rem] leading-tight font-bold tracking-[-0.025em] aria-expanded:bg-pine aria-expanded:text-white">
                {s.title}<ChevronDown size={24} strokeWidth={2.2} aria-hidden className={`shrink-0 transition-transform duration-200 ${fold === s.key ? 'rotate-180' : ''}`} />
              </button>
              <div id={`fold-${s.key}`} className="fold" data-open={fold === s.key ? '' : undefined}>
                <div className="bg-mist"><div className="space-y-3 px-1 py-3">
                  {columns(s).map((g) => (
                    <div key={g.key}>
                      {g.title && <p id={`f-${g.key}`} className="px-3 pt-1.5 pb-1 text-[0.9375rem] font-bold text-link">{g.title}</p>}
                      <ul aria-labelledby={g.title ? `f-${g.key}` : undefined}>{g.items.map((i) => <li key={i.slug}>{item(s, i)}</li>)}</ul>
                    </div>
                  ))}
                </div></div>
              </div>
            </div>
          ))}
          <Link href={news.to} onClick={() => sheet.current?.close()} aria-current={news.on} className="row-link min-h-15 border-b border-line px-4 text-[1.375rem] font-bold tracking-[-0.025em] aria-[current]:bg-leaf">{d.news}</Link>
          <button type="button" onClick={() => { sheet.current?.close(); setAccess(true); }} className="row-link min-h-14 w-full justify-start px-4 text-left font-medium"><Eye size={22} aria-hidden className="shrink-0" />{d.a11y}</button>
        </nav>
        <div className="grid shrink-0 bg-mist pb-[max(0rem,env(safe-area-inset-bottom))] landscape:grid-cols-2">
          <Link href={href(l, '/murojaat')} onClick={() => sheet.current?.close()} className="btn-mint min-h-15 text-lg">{d.appeal}</Link>
          <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn min-h-14 bg-pine text-white hover:bg-ink active:bg-ink"><Send size={18} aria-hidden />{d.bot}</a>
          <p className="py-1.5 text-center text-sm landscape:col-span-2">{d.hotline}: <a href={tel} className="inline-block py-2 font-medium whitespace-nowrap text-link">{hotline.phone}</a></p>
        </div>
      </div>
    </dialog>
    </>
  );
}
