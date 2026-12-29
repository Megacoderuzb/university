import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Site } from '@/lib/api';
import { Send } from 'lucide-react';
import { href, type Dict, type Locale } from '@/lib/i18n';
import { live, say } from '@/lib/live';
import { Logo } from './logo';
import { serviceName } from './services';
import { whole } from './ui';

type Links = [name: string, url: string][];

function Column({ title, items }: { title: string; items: Links }) {
  return (
    <div>
      <h2 className="mb-2 text-lg leading-tight title">{title}</h2>
      <ul className="text-white/85">{items.map(([n, u]) => <li key={u}><a href={u} rel="noopener noreferrer" className="qlink inline-block py-1.5 leading-snug hover:text-mint">{n}</a></li>)}</ul>
    </div>
  );
}

type Data = { l: Locale; d: Dict; address: ReactNode; phone: string; tel: string; mail: string; services: Links; social: Links; gov: Links; state: Links };

const Legal = ({ l, d }: Data) => <><p>{d.rights}</p><p className="flex flex-wrap gap-x-6 gap-y-2"><Link href={href(l, '/ochiq-malumotlar')} className="qlink hover:text-mint">{d.openData}</Link><Link href={href(l, '/sayt-xaritasi')} className="qlink hover:text-mint">{d.siteMap}</Link><Link href={href(l, '/maxfiylik')} className="qlink hover:text-mint">{d.privacy}</Link></p></>;
/** Sahifa oxiri: dumaloq tepali maydon, shior yalpiz kartada, tarmoqlar pufakchalarda */
function View(x: Data) {
  const { d } = x, pill = 'flex min-h-11 items-center rounded-full bg-white/12 px-5 font-bold transition-colors duration-150 hover:bg-mint hover:text-ink active:bg-mint active:text-ink';
  return (
    <footer className="on-dark @container overflow-clip rounded-t-[2.25rem] bg-pine text-white lg:rounded-t-[3.5rem]">
      <div className="wrap grid gap-3 pt-10 lg:pt-14 @min-[60rem]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-10 rounded-[2.25rem] bg-mint p-7 text-ink sm:p-10 lg:rounded-[3rem] lg:p-12">
          <p className="disp text-[clamp(min(2.3rem,11vw),6vw,6rem)] leading-[1.02] text-balance">{d.motto}</p>
          <p className="flex flex-wrap items-center gap-2.5"><a href={live().links.rectorBot} target="_blank" rel="noopener noreferrer" className="btn bg-pine text-left text-white hover:bg-paper hover:text-ink active:bg-paper active:text-ink"><Send size={18} aria-hidden className="shrink-0" />{d.bot}</a><Link href={href(x.l, '/aloqa')} className="btn bg-paper hover:bg-pine hover:text-white active:bg-pine active:text-white">{d.contact}</Link></p>
        </div>
        <address className="flex flex-col justify-between gap-8 rounded-[2.25rem] bg-white/10 p-7 not-italic sm:p-10 lg:rounded-[3rem]">
          <div><Logo className="size-16" /><p className="mt-4 max-w-[24ch] text-lg leading-snug font-bold">{d.uni}</p><p className="mt-3 max-w-[34ch] text-pretty text-white/88">{x.address}</p></div>
          <div><p className="text-white/88">{d.hotline}</p><p><a href={x.tel} className="disp qlink inline-block py-1 text-[clamp(1.4rem,2.1vw,1.875rem)] whitespace-nowrap hover:text-mint">{x.phone}</a></p><p><a href={`mailto:${x.mail}`} className="qlink inline-block py-1.5 hover:text-mint">{x.mail}</a></p></div>
        </address>
      </div>
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-10 pt-12 pb-12 @max-[20rem]:grid-cols-1 @min-[60rem]:grid-cols-[1fr_1.4fr_1fr_1fr]">
        <Column title={d.services} items={x.services} /><div className="@max-[60rem]:order-last @max-[60rem]:col-span-full"><Column title={d.useful} items={x.gov} /></div><Column title={d.state} items={x.state} />
        <div className="@max-[60rem]:col-span-full"><h2 className="title mb-3 text-lg leading-tight">{d.social}</h2><ul className="flex flex-wrap gap-2">{x.social.map(([n, u]) => <li key={u}><a href={u} rel="noopener noreferrer" className={pill}>{n}</a></li>)}</ul></div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 pb-8 text-sm text-white/85"><Legal {...x} /></div>
    </footer>
  );
}

export function Footer({ l, d, s }: { l: Locale; d: Dict; s: Site['settings'] }) {
  const main = s.buildings[0]!, names: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };
  return <View l={l} d={d} address={whole(main.address[l] || main.address.uz)} phone={s.hotline.phone} tel={`tel:${s.hotline.phone.replace(/\s/g, '')}`} mail={s.emails[0]!}
    services={s.services.map((x) => [serviceName(x, l, d), x.url])} social={Object.entries(s.social).map(([k, u]) => [names[k] ?? k, u])}
    gov={s.footer.useful.map((x) => [say(x.name, l), x.url])} state={s.footer.state.map((x) => [say(x.name, l), x.url])} />;
}
