import Link from 'next/link';
import type { Site } from '@/lib/api';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { Logo } from './logo';

export function Footer({ l, d, s }: { l: Locale; d: Dict; s: Site['settings'] }) {
  const main = s.buildings[0]!;
  const names: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };
  const gov = [[d.govPortal, 'https://gov.uz'], [d.myGov, 'https://my.gov.uz'], [d.ministry, 'https://gov.uz/oz/edu'], [d.lex, 'https://lex.uz'], [d.dataGov, 'https://data.egov.uz']] as const;
  const col = 'space-y-2 text-white/85 [&_a]:qlink [&_a:hover]:text-mint';
  return (
    <footer className="on-dark @container mt-24 bg-footer text-white">
      <div className="wrap grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:@min-[63rem]:grid-cols-[1.4fr_1fr_1.3fr_1fr]">
        <div>
          <Logo className="size-16" />
          <p className="mt-4 max-w-[26ch] font-display text-lg leading-snug font-semibold">{d.uni}</p>
          <address className="mt-4 max-w-[36ch] text-white/85 not-italic">
            {main.address[l] ?? main.address.uz}<br />
            <a className="qlink hover:text-mint" href={`tel:${main.phone.replace(/\s/g, '')}`}>{main.phone}</a><br />
            <a className="qlink hover:text-mint" href={`mailto:${s.emails[0]}`}>{s.emails[0]}</a>
          </address>
        </div>
        <div><h2 className="mb-3 font-semibold">{d.services}</h2><ul className={col}>{s.services.map((x) => <li key={x.key}><a href={x.url}>{d.svc[x.key] ?? x.name}</a></li>)}</ul></div>
        <div><h2 className="mb-3 font-semibold">{d.useful}</h2><ul className={col}>{gov.map(([n, u]) => <li key={u}><a href={u} rel="noopener noreferrer">{n}</a></li>)}</ul></div>
        <div className="space-y-8"><div><h2 className="mb-3 font-semibold">{d.social}</h2><ul className={col}>{Object.entries(s.social).map(([k, u]) => <li key={k}><a href={u} rel="noopener noreferrer">{names[k] ?? k}</a></li>)}</ul></div>
          <div><h2 className="mb-3 font-semibold">{d.state}</h2>
          <ul className={col}>
            <li><a href="https://archive.uz/ozbekiston-respublikasining-davlat-bayrogi">{d.flag}</a></li>
            <li><a href="https://archive.uz/ozbekiston-respublikasi-davlat-gerbi">{d.emblem}</a></li>
            <li><a href="https://www.youtube.com/watch?v=rdOw_VSXbU4">{d.anthem}</a></li>
          </ul></div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-5 text-sm text-white/75">
          <p>{d.rights}</p><p className="flex flex-wrap gap-x-6 gap-y-2"><Link href={href(l, '/ochiq-malumotlar')} className="qlink hover:text-mint">{d.openData}</Link><Link href={href(l, '/sayt-xaritasi')} className="qlink hover:text-mint">{d.siteMap}</Link><Link href={href(l, '/maxfiylik')} className="qlink hover:text-mint">{d.privacy}</Link></p>
        </div>
      </div>
    </footer>
  );
}
