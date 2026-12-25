import Link from 'next/link';
import type { Site } from '@/lib/api';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { Logo } from './logo';

type Links = [name: string, url: string][];

/** `wide`: telefonda qatorni to'liq egallaydi */
function Column({ title, items, wide }: { title: string; items: Links; wide?: boolean }) {
  return (
    <div className={wide ? '@max-[40rem]:col-span-full' : ''}>
      <h2 className="mb-1.5 font-sans font-semibold">{title}</h2>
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
    <footer className="on-dark @container bg-pine text-white">
      <div className="relative isolate overflow-hidden">
      {/* Peştoq ravoqlari: milliy me'morlikdan bitta sokin ishora */}
      <svg aria-hidden viewBox="0 0 1200 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-56 w-full text-pine-deep/45 lg:h-72">
        {[-40, 390, 820].map((x) => <path key={x} transform={`translate(${x} 0)`} fill="currentColor" d="M0 260V150C0 78 96 52 190 6c94 46 190 72 190 144v110Z" />)}
      </svg>
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-10 py-16 @max-[20rem]:grid-cols-1 lg:py-20 @min-[63rem]:grid-cols-[1.5fr_1fr_0.85fr_1.4fr_0.9fr]">
        <div className="col-span-full @min-[63rem]:col-span-1">
          <Logo className="size-16" />
          <p className="mt-4 max-w-[26ch] font-display text-2xl leading-tight">{d.uni}</p>
          <address className="mt-4 max-w-[36ch] text-white/85 not-italic">
            <p className="text-pretty">{main.address[l] ?? main.address.uz}</p>
            <p><a className="qlink inline-block py-1 hover:text-mint" href={`tel:${main.phone.replace(/\s/g, '')}`}>{main.phone}</a></p>
            <p><a className="qlink inline-block py-1 hover:text-mint" href={`mailto:${s.emails[0]}`}>{s.emails[0]}</a></p>
          </address>
        </div>
        <Column title={d.services} items={s.services.map((x) => [d.svc[x.key] ?? x.name, x.url])} />
        <Column title={d.social} items={Object.entries(s.social).map(([k, u]) => [names[k] ?? k, u])} />
        <Column title={d.useful} items={gov} wide />
        <Column title={d.state} items={state} wide />
      </div>
      </div>
      <div className="bg-pine-deep">
        <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-5 text-sm text-white/75">
          <p>{d.rights}</p><p className="flex flex-wrap gap-x-6 gap-y-2"><Link href={href(l, '/ochiq-malumotlar')} className="qlink hover:text-mint">{d.openData}</Link><Link href={href(l, '/sayt-xaritasi')} className="qlink hover:text-mint">{d.siteMap}</Link><Link href={href(l, '/maxfiylik')} className="qlink hover:text-mint">{d.privacy}</Link></p>
        </div>
      </div>
    </footer>
  );
}
