import Link from 'next/link';
import type { Site } from '@/lib/api';
import { Send } from 'lucide-react';
import { href, RECTOR_BOT, type Dict, type Locale } from '@/lib/i18n';
import { Star } from './koshin';
import { Logo } from './logo';
import { whole } from './ui';

type Links = [name: string, url: string][];

/** `wide`: telefonda qatorni to'liq egallaydi */
function Column({ title, items, wide }: { title: string; items: Links; wide?: boolean }) {
  return (
    <div className={wide ? '@max-[40rem]:col-span-full' : ''}>
      <h2 className="mb-2 text-lg leading-tight font-bold tracking-[-0.015em]">{title}</h2>
      <ul className="text-white/85">{items.map(([n, u]) => <li key={u}><a href={u} rel="noopener noreferrer" className="qlink inline-block py-1.5 leading-snug hover:text-mint">{n}</a></li>)}</ul>
    </div>
  );
}

export function Footer({ l, d, s }: { l: Locale; d: Dict; s: Site['settings'] }) {
  const main = s.buildings[0]!;
  const names: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };
  const gov: Links = [[d.govPortal, 'https://gov.uz'], [d.myGov, 'https://my.gov.uz'], [d.ministry, 'https://gov.uz/oz/edu'], [d.lex, 'https://lex.uz'], [d.dataGov, 'https://data.egov.uz']];
  const state: Links = [[d.flag, 'https://archive.uz/ozbekiston-respublikasining-davlat-bayrogi'], [d.emblem, 'https://archive.uz/ozbekiston-respublikasi-davlat-gerbi'], [d.anthem, 'https://www.youtube.com/watch?v=rdOw_VSXbU4']];
  return (
    <footer className="on-dark @container relative isolate overflow-hidden bg-pine text-white">
      <Star id="pastki" size={150} width={1.1} className="-z-10 text-link/55" />
      <div className="wrap grid gap-x-10 gap-y-10 pt-16 pb-14 lg:pt-24 @min-[60rem]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <p className="h-big font-extrabold tracking-[-0.035em] text-balance [:lang(zh)_&]:tracking-normal">{d.motto}</p>
        <address className="text-lg not-italic @min-[60rem]:justify-self-end">
          <p className="max-w-[34ch] text-pretty text-white/85">{whole(main.address[l] ?? main.address.uz)}</p>
          <p className="mt-3 text-white/85">{d.hotline}</p>
          <p><a className="qlink inline-block py-0.5 text-[clamp(1.5rem,2.4vw,2.125rem)] font-extrabold tracking-[-0.03em] whitespace-nowrap hover:text-mint" href={`tel:${s.hotline.phone.replace(/\s/g, '')}`}>{s.hotline.phone}</a></p>
          <p><a className="qlink inline-block py-1.5 hover:text-mint" href={`mailto:${s.emails[0]}`}>{s.emails[0]}</a></p>
        </address>
      </div>
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-10 border-t-[3px] border-mint pt-10 pb-14 @max-[20rem]:grid-cols-1 @min-[63rem]:grid-cols-[1.15fr_0.8fr_1.4fr_1fr_1.15fr]" style={{ width: 'calc(100% - 2 * var(--gut))', marginInline: 'var(--gut)', paddingInline: 0 }}>
        <Column title={d.services} items={s.services.map((x) => [d.svc[x.key] ?? x.name, x.url])} />
        <Column title={d.social} items={Object.entries(s.social).map(([k, u]) => [names[k] ?? k, u])} />
        <Column title={d.useful} items={gov} wide />
        <Column title={d.state} items={state} wide />
        <div className="@max-[63rem]:col-span-full @min-[63rem]:order-first"><Logo className="size-16" /><p className="mt-4 max-w-[22ch] text-lg leading-tight font-bold">{d.uni}</p><a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-mint mt-5 text-left"><Send size={18} aria-hidden className="shrink-0" />{d.bot}</a></div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 bg-pine-deep py-5 text-sm text-white/80" style={{ maxWidth: 'none' }}>
        <p>{d.rights}</p><p className="flex flex-wrap gap-x-6 gap-y-2"><Link href={href(l, '/ochiq-malumotlar')} className="qlink hover:text-mint">{d.openData}</Link><Link href={href(l, '/sayt-xaritasi')} className="qlink hover:text-mint">{d.siteMap}</Link><Link href={href(l, '/maxfiylik')} className="qlink hover:text-mint">{d.privacy}</Link></p>
      </div>
    </footer>
  );
}
