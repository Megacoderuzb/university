import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Site } from '@/lib/api';
import { Send } from 'lucide-react';
import { href, RECTOR_BOT, type Dict, type Locale } from '@/lib/i18n';
import { look } from '@/lib/look';
import { Arcade } from './heads';
import { Star } from './koshin';
import { Logo } from './logo';
import { whole } from './ui';

type Links = [name: string, url: string][];

/** `wide`: telefonda qatorni to'liq egallaydi */
function Column({ title, items, wide }: { title: string; items: Links; wide?: boolean }) {
  return (
    <div className={wide ? '@max-[40rem]:col-span-full' : ''}>
      <h2 className="mb-2 text-lg leading-tight title">{title}</h2>
      <ul className="text-white/85">{items.map(([n, u]) => <li key={u}><a href={u} rel="noopener noreferrer" className="qlink inline-block py-1.5 leading-snug hover:text-mint">{n}</a></li>)}</ul>
    </div>
  );
}

type Data = { l: Locale; d: Dict; address: ReactNode; phone: string; tel: string; mail: string; services: Links; social: Links; gov: Links; state: Links };

const Legal = ({ l, d }: Data) => <><p>{d.rights}</p><p className="flex flex-wrap gap-x-6 gap-y-2"><Link href={href(l, '/ochiq-malumotlar')} className="qlink hover:text-mint">{d.openData}</Link><Link href={href(l, '/sayt-xaritasi')} className="qlink hover:text-mint">{d.siteMap}</Link><Link href={href(l, '/maxfiylik')} className="qlink hover:text-mint">{d.privacy}</Link></p></>;
const Bot = ({ d, className = '' }: { d: Dict; className?: string }) => <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className={`btn-mint text-left ${className}`}><Send size={18} aria-hidden className="shrink-0" />{d.bot}</a>;

function FooterKoshin(x: Data) {
  const { d } = x;
  return (
    <footer className="on-dark @container relative isolate overflow-hidden bg-pine text-white">
      <Star id="pastki" size={150} width={1.1} className="-z-10 text-link/55" />
      <div className="wrap grid gap-x-10 gap-y-10 pt-16 pb-14 lg:pt-24 @min-[60rem]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <p className="h-big disp text-balance [:lang(zh)_&]:tracking-normal">{d.motto}</p>
        <address className="text-lg not-italic @min-[60rem]:justify-self-end">
          <p className="max-w-[34ch] text-pretty text-white/85">{x.address}</p>
          <p className="mt-3 text-white/85">{d.hotline}</p>
          <p><a className="qlink inline-block py-0.5 text-[clamp(1.5rem,2.4vw,2.125rem)] disp whitespace-nowrap hover:text-mint" href={x.tel}>{x.phone}</a></p>
          <p><a className="qlink inline-block py-1.5 hover:text-mint" href={`mailto:${x.mail}`}>{x.mail}</a></p>
        </address>
      </div>
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-10 border-t-[3px] border-mint pt-10 pb-14 @max-[20rem]:grid-cols-1 @min-[63rem]:grid-cols-[1.15fr_0.8fr_1.4fr_1fr_1.15fr]" style={{ width: 'calc(100% - 2 * var(--gut))', marginInline: 'var(--gut)', paddingInline: 0 }}>
        <Column title={d.services} items={x.services} />
        <Column title={d.social} items={x.social} />
        <Column title={d.useful} items={x.gov} wide />
        <Column title={d.state} items={x.state} wide />
        <div className="@max-[63rem]:col-span-full @min-[63rem]:order-first"><Logo className="size-16" /><p className="mt-4 max-w-[22ch] text-lg leading-tight font-bold">{d.uni}</p><Bot d={d} className="mt-5" /></div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 bg-pine-deep py-5 text-sm text-white/80" style={{ maxWidth: 'none' }}>
        <Legal {...x} />
      </div>
    </footer>
  );
}

/** Saroy: nomning o'zi o'rtada, ravoqlar ustida; havolalar ingichka chiziqlar orasida */
function FooterSaroy(x: Data) {
  const { d } = x;
  return (
    <footer className="on-dark @container relative isolate overflow-hidden bg-linear-to-b from-pine to-[color-mix(in_srgb,var(--color-pine),var(--color-link)_26%)] text-white">
      <div className="relative isolate">
        <Arcade id="pastki" size={150} className="-z-10 mask-linear-[to_bottom,black,transparent] text-mint/14" />
        <div className="wrap flex flex-col items-center pt-18 pb-14 text-center lg:pt-28 lg:pb-20">
          <Logo className="size-18 lg:size-22" />
          <p className="disp mt-7 max-w-[15ch] text-balance text-[clamp(min(2.5rem,12vw),6.6vw,6.75rem)] leading-[1.02]">{d.motto}</p>
          <p className="mt-5 max-w-[40ch] text-lg text-white/85">{d.uni}</p>
          <p className="mt-8 flex flex-wrap justify-center gap-3"><Bot d={d} /><Link href={href(x.l, '/aloqa')} className="btn-ghost">{d.contact}</Link></p>
        </div>
      </div>
      <address className="wrap not-italic"><div className="grid gap-x-10 gap-y-6 border-y border-white/22 py-8 @min-[50rem]:grid-cols-[1.5fr_1fr_1fr] @min-[50rem]:items-center">
        <p className="max-w-[40ch] text-pretty text-white/85">{x.address}</p>
        <p className="@min-[50rem]:text-center"><span className="block text-white/85">{d.hotline}</span><a href={x.tel} className="disp qlink inline-block py-0.5 text-[1.75rem] whitespace-nowrap hover:text-mint">{x.phone}</a></p>
        <p className="@min-[50rem]:text-right"><a href={`mailto:${x.mail}`} className="qlink inline-block py-1.5 text-lg hover:text-mint">{x.mail}</a></p>
      </div></address>
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-10 pt-12 pb-14 @max-[20rem]:grid-cols-1 @min-[60rem]:grid-cols-[1fr_0.8fr_1.4fr_1fr]">
        <Column title={d.services} items={x.services} /><Column title={d.social} items={x.social} /><Column title={d.useful} items={x.gov} wide /><Column title={d.state} items={x.state} wide />
      </div>
      <div className="wrap"><div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-white/22 py-6 text-sm text-white/85"><Legal {...x} /></div></div>
    </footer>
  );
}

/** Ovoz: dumaloq tepali maydon, telefon yirik tugmada, tarmoqlar pufakchalarda */
function FooterOvoz(x: Data) {
  const { d } = x, pill = 'flex min-h-11 items-center rounded-full bg-white/12 px-5 font-bold transition-colors duration-150 hover:bg-mint hover:text-ink active:bg-mint active:text-ink';
  return (
    <footer className="on-dark @container overflow-clip rounded-t-[2.25rem] bg-pine text-white lg:rounded-t-[3.5rem]">
      <div className="wrap grid gap-3 pt-10 lg:pt-14 @min-[60rem]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-10 rounded-[2.25rem] bg-mint p-7 text-ink sm:p-10 lg:rounded-[3rem] lg:p-12">
          <p className="disp text-[clamp(min(2.3rem,11vw),6vw,6rem)] leading-[1.02] text-balance">{d.motto}</p>
          <p className="flex flex-wrap items-center gap-2.5"><a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn bg-pine text-left text-white hover:bg-paper hover:text-ink active:bg-paper active:text-ink"><Send size={18} aria-hidden className="shrink-0" />{d.bot}</a><Link href={href(x.l, '/aloqa')} className="btn bg-paper hover:bg-pine hover:text-white active:bg-pine active:text-white">{d.contact}</Link></p>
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

const VIEW = { koshin: FooterKoshin, saroy: FooterSaroy, ovoz: FooterOvoz };

export function Footer({ l, d, s }: { l: Locale; d: Dict; s: Site['settings'] }) {
  const main = s.buildings[0]!, View = VIEW[look()], names: Record<string, string> = { telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };
  return <View l={l} d={d} address={whole(main.address[l] ?? main.address.uz)} phone={s.hotline.phone} tel={`tel:${s.hotline.phone.replace(/\s/g, '')}`} mail={s.emails[0]!}
    services={s.services.map((x) => [d.svc[x.key] ?? x.name, x.url])} social={Object.entries(s.social).map(([k, u]) => [names[k] ?? k, u])}
    gov={[[d.govPortal, 'https://gov.uz'], [d.myGov, 'https://my.gov.uz'], [d.ministry, 'https://gov.uz/oz/edu'], [d.lex, 'https://lex.uz'], [d.dataGov, 'https://data.egov.uz']]}
    state={[[d.flag, 'https://archive.uz/ozbekiston-respublikasining-davlat-bayrogi'], [d.emblem, 'https://archive.uz/ozbekiston-respublikasi-davlat-gerbi'], [d.anthem, 'https://www.youtube.com/watch?v=rdOw_VSXbU4']]} />;
}
