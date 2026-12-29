'use client';
import { ChevronDown, ExternalLink, Eye, Menu, Phone, Search, Send, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent as RPointer } from 'react';
import type { MenuGroup, MenuItem, Site } from '@/lib/api';
import { bare, href, LOCALE_NAME, LOCALES, HTML_LANG, type Dict, type Locale } from '@/lib/i18n';
import { AccessPanel } from './access';
import { keepSelection } from './reader';
import { Goal } from './goal';
import { useLive } from './live';
import { Logo } from './logo';

type Text = ComponentProps<typeof AccessPanel>['d'] & Pick<Dict, 'uni' | 'short' | 'menu' | 'close' | 'search' | 'searchPh' | 'find' | 'news' | 'appeal' | 'appealNav' | 'bot' | 'hotline'>;
type Section = Site['menu'][number];

/** Guruhga ajratilmagan sahifalar sarlavhasiz birinchi ustun bo'ladi */
const columns = (s: Section): MenuGroup[] => [{ key: s.key, title: '', items: s.items }, ...s.groups].filter((g) => g.items.length);
/** Menyuda yo'q ichki sahifalar qaysi menyu bandiga tegishli */
const HOME_OF: [RegExp, string][] = [[/^\/news\//, '/yangiliklar'], [/^\/(faculty|chair)\//, '/fakultetlar-va-kafedralar'], [/^\/teacher\//, '/staff']];

/** Ochilgan menyuning chap tomonidagi salomlashuv */
const HELLO: Record<string, string> = { applicants: 'Hello', education: 'Bonjour', activity: '你好', students: '¡Hola!', university: 'Salom' };

export function Header({ l, d, menu, hotline }: { l: Locale; d: Text; menu: Site['menu']; hotline: Site['settings']['hotline'] }) {
  const path = usePathname(), { links } = useLive();
  const [open, setOpen] = useState<string | null>(null);
  const [fold, setFold] = useState<string | null>(null);
  const [access, setAccess] = useState(false);
  const root = useRef<HTMLElement>(null), bar = useRef<HTMLDivElement>(null);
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
    // Menyu sahifa boshida shaffof, surilganda fon oladi
    const moved = () => bar.current?.toggleAttribute('data-moved', scrollY > 24);
    moved(); addEventListener('scroll', moved, { passive: true });
    addEventListener('keydown', key); addEventListener('pointerdown', out); addEventListener('resize', wide);
    return () => { clearTimeout(timer.current); removeEventListener('scroll', moved); removeEventListener('keydown', key); removeEventListener('pointerdown', out); removeEventListener('resize', wide); };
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
  const own = bare(path), at = HOME_OF.find(([re]) => re.test(own))?.[1] ?? own;
  const here = (i: MenuItem) => at === (i.url ?? `/${i.slug}`);
  const sections = menu.filter((s) => !s.hidden && columns(s).length);
  const current = sections.find((s) => columns(s).some((g) => g.items.some(here)))?.key;
  const news = { to: href(l, '/yangiliklar'), on: at === '/yangiliklar' ? ('page' as const) : undefined };
  const tel = `tel:${hotline.phone.replace(/\s/g, '')}`;
  const item = (s: Section, i: MenuItem) => (
    <Link href={href(l, i.url ?? `/${i.slug}`)} prefetch={false} aria-current={here(i) ? 'page' : undefined} onClick={() => { close(); sheet.current?.close(); }}
      className="row-link min-h-11 justify-start gap-2 py-2 leading-snug font-medium aria-[current]:font-bold rounded-full aria-[current]:bg-leaf">
      {s.key === 'sdg' ? <Goal title={i.title} /> : <span className="min-w-0">{i.title}</span>}
      {i.url && /^https?:/.test(i.url) && <ExternalLink size={15} aria-hidden className="shrink-0 text-muted" />}
    </Link>
  );
  const eye = (cls: string) => (
    <button type="button" onMouseDown={keepSelection} onClick={toggleAccess} aria-expanded={access} aria-controls="access" aria-label={d.a11y} title={d.a11y} className={`icon-btn aria-expanded:bg-mint aria-expanded:text-ink hover:bg-paper/70 in-data-moved:hover:bg-leaf ${cls}`}><Eye size={22} aria-hidden /></button>
  );

  // Ruscha va inglizcha nomlar uzunroq: kichik kompyuterda oralig'i torayadi
  const top = `flex h-11 items-center gap-1 rounded-full px-4 font-bold whitespace-nowrap transition-colors duration-150 hover:bg-paper/70 in-data-moved:hover:bg-leaf aria-expanded:bg-pine! aria-expanded:text-white aria-[current]:bg-pine aria-[current]:text-white ${l === 'ru' ? '@max-[96rem]:px-2.5' : l === 'en' ? '@max-[88rem]:px-3' : ''}`;
  const langs = (cls: string, on: string, off: string) => LOCALES.map((x) => (
    <li key={x} className="contents"><Link href={href(x, own)} hrefLang={HTML_LANG[x]} lang={HTML_LANG[x]} title={LOCALE_NAME[x]} aria-label={x === 'cn' ? LOCALE_NAME[x] : `${x.toUpperCase()}, ${LOCALE_NAME[x]}`} aria-current={x === l ? 'true' : undefined} prefetch={false}
      className={`grid place-items-center font-semibold uppercase transition-colors duration-150 ${cls} ${x === l ? on : off}`}>{x === 'cn' ? '中文' : x}</Link></li>
  ));

  return (
    <>
    <div className="scrim fixed inset-0 z-30 bg-pine-deep/60" data-open={open ? '' : undefined} aria-hidden />
    {/* contents: telefondagi tillar qatori sahifa bilan ketadi, asosiy qator esa sahifa bo'ylab joyida qoladi */}
    <header ref={root} onPointerOver={over} onPointerLeave={leave} className="contents">
      <div className="@container"><div className="on-dark grid grid-cols-5 text-white @min-[80rem]:hidden bg-pine">
        <ul className="contents">{langs('min-h-11 text-[0.9375rem]', 'bg-mint text-ink', 'hover:bg-white/12')}</ul>
        {eye('h-full w-full rounded-none!')}
      </div></div>
      <div ref={bar} className="@container sticky top-0 z-40 -mb-[var(--bar)] rounded-b-[1.75rem] text-ink transition-colors duration-300 data-[moved]:bg-paper data-[moved]:shadow-[0_1rem_2.5rem_-1.5rem_rgb(7_43_38/0.4)]">
      <div className="relative flex justify-between h-[var(--bar)] items-center gap-3 px-[var(--gut)]">
        <Link href={href(l, '/')} className="flex min-w-0 items-center gap-3 py-2">
          <Logo className="shrink-0 size-12 rounded-full bg-pine @min-[80rem]:size-13" />
          {/* To'liq nom sig'magan joyda qisqasi ko'rinadi: juda tor telefon, ruscha kompyuter menyusi */}
          <span className="max-w-[16.5rem] text-[0.875rem] leading-[1.18] tracking-[-0.015em] text-pretty @min-[34rem]:text-[0.9375rem] font-extrabold">
            <span className={l === 'ru' ? '@max-[27rem]:sr-only @min-[80rem]:@max-[108rem]:sr-only' : '@max-[21rem]:sr-only @min-[80rem]:@max-[88rem]:sr-only'}>{d.uni}</span>
            <span aria-hidden className={`hidden text-xl disp ${l === 'ru' ? '@max-[27rem]:inline @min-[80rem]:@max-[108rem]:inline' : '@max-[21rem]:inline @min-[80rem]:@max-[88rem]:inline'} @max-[18rem]:hidden`}>{d.short}</span>
          </span>
        </Link>
        <nav aria-label={d.menu} className="ml-auto hidden @min-[80rem]:block">
          <ul className="flex">
            {sections.map((s) => (
              <li key={s.key} data-zone={s.key} className="flex">
                <button type="button" aria-expanded={open === s.key} aria-controls={`menu-${s.key}`} aria-current={current === s.key ? 'true' : undefined} onClick={() => toggle(s.key)} className={top}
                  onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); pinned.current = true; setOpen(s.key); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(`#menu-${s.key} a`)?.focus())); } }}>
                  {s.title}<ChevronDown size={17} strokeWidth={2.4} aria-hidden className={`transition-transform duration-200 opacity-60 @max-[96rem]:hidden ${open === s.key ? 'rotate-180' : ''}`} />
                </button>
                <div id={`menu-${s.key}`} data-open={open === s.key ? '' : undefined} className="mega absolute overflow-y-auto overscroll-contain text-ink inset-x-[var(--gut)] top-[calc(100%+0.25rem)] max-h-[calc(100dvh-6.75rem)] rounded-[2.25rem] bg-paper p-3 shadow-[0_2rem_4rem_-1.5rem_rgb(7_43_38/0.45)]">
                  <div className="grid grid-cols-[minmax(15rem,25%)_1fr]">
                    <div className="relative isolate overflow-hidden flex min-h-72 flex-col justify-end rounded-[1.75rem] bg-mint p-7"><span aria-hidden className="disp absolute top-6 left-7 -z-10 text-[clamp(2.75rem,4.3vw,4.25rem)] leading-none whitespace-nowrap text-pine/26">{HELLO[s.key] ?? 'Salom'}</span><p className="disp relative text-balance text-[clamp(1.5rem,2vw,2.125rem)] leading-[1.12]">{s.title}</p></div>
                    <div className="grid grid-cols-3 content-start gap-x-6 gap-y-8 px-6 py-5">
                      {columns(s).map((g) => (
                        <div key={g.key} className={s.groups.length ? '' : 'col-span-3'}>
                          {g.title && <p id={`g-${g.key}`} className="title mx-4 mb-1.5 pb-1 text-lg leading-tight">{g.title}</p>}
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
        <div className="flex shrink-0 items-center">
          <ul className="hidden items-center pr-1 @min-[80rem]:flex">{langs(`text-[0.9375rem] size-10 rounded-full`, 'bg-pine text-white', 'hover:bg-paper/70 in-data-moved:hover:bg-leaf')}</ul>
          <div className="flex items-center">
            {eye('hidden @min-[80rem]:grid')}
            <Link href={href(l, '/qidiruv')} aria-label={d.search} title={d.search} className="icon-btn @max-[80rem]:mr-1 hover:bg-paper/70 in-data-moved:hover:bg-leaf"><Search size={22} aria-hidden /></Link>
          </div>
          <Link href={href(l, '/murojaat')} className="hidden items-center font-bold whitespace-nowrap transition-colors duration-150 @min-[48rem]:flex ml-1 h-12 rounded-full bg-paper px-6 @max-[80rem]:mr-2 in-data-moved:bg-mint hover:bg-pine hover:text-white active:bg-pine active:text-white">{d.appealNav}</Link>
          <button type="button" data-menu-button aria-haspopup="dialog" aria-label={d.menu} onClick={() => { setFold(current ?? null); setAccess(false); sheet.current?.showModal(); }} className="grid place-items-center transition-colors duration-150 @min-[80rem]:hidden size-12 rounded-full bg-pine text-white hover:bg-pine-deep active:bg-pine-deep"><Menu size={26} aria-hidden /></button>
        </div>
        {access && <AccessPanel d={d} />}
      </div>
      </div>
    </header>

    <dialog ref={sheet} aria-label={d.menu} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="sheet fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none sm:w-[28rem] bg-leaf text-ink">
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center gap-2 py-2.5 pr-2.5 pl-4">
          {/* Birinchi turgani uchun fokus shu tugmaga tushadi: qidiruvga tushsa, telefonda klaviatura ochilib ketardi */}
          <button type="button" aria-label={d.close} onClick={() => sheet.current?.close()} className="icon-btn order-last"><X aria-hidden /></button>
          <form action={href(l, '/qidiruv')} role="search" className="relative min-w-0 flex-1">
            <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} maxLength={100} required className="field pr-12" />
            <button aria-label={d.find} className="icon-btn absolute inset-y-0.5 right-0.5 text-ink"><Search size={20} aria-hidden /></button>
          </form>
        </div>
        <nav aria-label={d.menu} className="min-h-0 flex-1 overflow-y-auto overscroll-contain space-y-2 px-3">
          {sections.map((s) => (
            <div key={s.key} className="overflow-clip rounded-[1.75rem] bg-paper">
              <button type="button" aria-expanded={fold === s.key} aria-controls={`fold-${s.key}`} onClick={() => setFold(fold === s.key ? null : s.key)} className="row-link w-full text-left leading-tight min-h-16 px-5 text-lg disp aria-expanded:bg-pine aria-expanded:text-white">
                {s.title}<ChevronDown size={24} strokeWidth={2.2} aria-hidden className={`shrink-0 transition-transform duration-200 ${fold === s.key ? 'rotate-180' : ''}`} />
              </button>
              <div id={`fold-${s.key}`} className="fold" data-open={fold === s.key ? '' : undefined}>
                <div className=""><div className="space-y-3 px-1 py-3">
                  {columns(s).map((g) => (
                    <div key={g.key}>
                      {g.title && <p id={`f-${g.key}`} className="px-3 pt-1.5 pb-1 text-[0.9375rem] font-extrabold text-link">{g.title}</p>}
                      <ul aria-labelledby={g.title ? `f-${g.key}` : undefined}>{g.items.map((i) => <li key={i.slug}>{item(s, i)}</li>)}</ul>
                    </div>
                  ))}
                </div></div>
              </div>
            </div>
          ))}
          <Link href={news.to} onClick={() => sheet.current?.close()} aria-current={news.on} className="row-link min-h-16 rounded-[1.75rem] bg-paper px-5 text-lg disp aria-[current]:bg-pine aria-[current]:text-white">{d.news}</Link>
          <button type="button" onClick={() => { sheet.current?.close(); setAccess(true); }} className="row-link min-h-14 w-full justify-start px-4 text-left font-medium"><Eye size={22} aria-hidden className="shrink-0" />{d.a11y}</button>
        </nav>
        <div className="grid shrink-0 landscape:grid-cols-2 gap-2 p-3" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
          <Link href={href(l, '/murojaat')} onClick={() => sheet.current?.close()} className="btn min-h-14 bg-pine text-lg text-white hover:bg-pine-deep active:bg-pine-deep">{d.appeal}</Link>
          <a href={links.rectorBot} target="_blank" rel="noopener noreferrer" className="btn min-h-14 bg-mint hover:bg-paper active:bg-paper"><Send size={18} aria-hidden />{d.bot}</a>
          <p className="py-1.5 text-center text-sm landscape:col-span-2">{d.hotline}: <a href={tel} className="inline-block py-2 font-semibold whitespace-nowrap underline decoration-current/40 underline-offset-4">{hotline.phone}</a></p>
        </div>
      </div>
    </dialog>
    </>
  );
}
