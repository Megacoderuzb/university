import Link from 'next/link';
import type { Site } from '@/lib/api';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { Logo } from './logo';

export function Footer({ l, d, s }: { l: Locale; d: Dict; s: Site['settings'] }) {
  const main = s.buildings[0]!;
  const names: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };
  const col = 'space-y-2 text-white/85 [&_a:hover]:text-mint [&_a:hover]:underline';
  return (
    <footer className="on-dark mt-24 bg-pine-deep text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo className="size-16" />
          <p className="mt-4 max-w-[26ch] font-display text-lg leading-snug font-semibold">{d.uni}</p>
          <address className="mt-4 max-w-[36ch] text-white/85 not-italic">
            {main.address[l] ?? main.address.uz}<br />
            <a className="hover:text-mint" href={`tel:${main.phone.replace(/\s/g, '')}`}>{main.phone}</a><br />
            <a className="hover:text-mint" href={`mailto:${s.emails[0]}`}>{s.emails[0]}</a>
          </address>
        </div>
        <div><h2 className="mb-3 font-semibold">{d.services}</h2><ul className={col}>{s.services.map((x) => <li key={x.key}><a href={x.url}>{d.svc[x.key] ?? x.name}</a></li>)}</ul></div>
        <div><h2 className="mb-3 font-semibold">{d.social}</h2><ul className={col}>{Object.entries(s.social).map(([k, u]) => <li key={k}><a href={u} rel="noopener noreferrer">{names[k] ?? k}</a></li>)}</ul></div>
        <div>
          <h2 className="mb-3 font-semibold">{d.state}</h2>
          <ul className={col}>
            <li><a href="https://archive.uz/ozbekiston-respublikasining-davlat-bayrogi">{d.flag}</a></li>
            <li><a href="https://archive.uz/ozbekiston-respublikasi-davlat-gerbi">{d.emblem}</a></li>
            <li><a href="https://www.youtube.com/watch?v=rdOw_VSXbU4">{d.anthem}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-5 text-sm text-white/75">
          <p>{d.rights}</p><Link href={href(l, '/maxfiylik')} className="hover:text-mint hover:underline">{d.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
