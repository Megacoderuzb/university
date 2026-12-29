import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { contacts, dial, type Contact } from '@/lib/contacts';
import type { Member } from '@/lib/api';
import { href, position, type Dict, type Locale } from '@/lib/i18n';
import { Filter } from './filter';
import { Badge } from './subpages';
import { Email, Face, PEOPLE } from './ui';

export type Mate = { name: string; role: string; photo: string | null; href?: string | null; note?: string; email?: string | null; contact?: Contact };

/** Qabul vaqti, telefon va email alohida qatorlarda; telefon va email bosiladi */
export function Lines({ c, d, dark, className = '' }: { c: Contact; d: Dict; dark?: boolean; className?: string }) {
  if (!c.hours && !c.phones.length && !c.ext && !c.emails.length && !c.place) return null;
  const row = 'flex gap-2.5', icon = { size: 17, 'aria-hidden': true, className: `mt-[0.2em] shrink-0 ${dark ? 'text-onhi' : 'text-link'}` }, soft = dark ? 'text-onsoft' : 'text-muted', on = dark ? 'hover:text-onhi' : 'hover:text-link';
  return (
    <ul className={`space-y-1.5 text-[0.9375rem] leading-snug ${className}`}>
      {c.hours && <li className={row}><Clock {...icon} /><span><span className="sr-only">{d.hours}: </span>{c.hours}</span></li>}
      {(c.phones.length > 0 || c.ext) && (
        <li className={row}><Phone {...icon} /><span>
          {c.phones.map((p, i) => <span key={p.tel}>{i > 0 && ', '}<a href={dial(p.tel, c.ext)} className={`qlink inline-block ${on}`}>{p.text}</a></span>)}
          {c.ext && <span className={soft}>{c.phones.length > 0 && ', '}{d.ext} {c.ext}</span>}
        </span></li>
      )}
      {c.emails.map((e) => <li key={e} className={row}><Mail {...icon} /><a href={`mailto:${e}`} className={`qlink wrap-anywhere ${on}`}><Email>{e}</Email></a></li>)}
      {c.place && <li className={row}><MapPin {...icon} /><span><span className="sr-only">{d.address}: </span>{c.place}</span></li>}
    </ul>
  );
}

const card = (m: Mate) => { const c = m.contact ?? contacts(m.note ?? ''); return m.email && !c.emails.length ? { ...c, emails: [m.email] } : c; };
const Name = ({ m, l, className }: { m: Mate; l: Locale; className: string }) => (m.href ? <Link href={href(l, m.href)} className={`${className} hover:text-link`}>{m.name}</Link> : m.name);

/** Rahbar: jamoadoshlaridan kattaroq, birinchi. `big`: surati katta o'lchamda bor. Surat doirada */
export function Lead({ m, l, d, big, small, children }: { m: Mate; l: Locale; d: Dict; big?: boolean; small?: boolean; children?: ReactNode }) {
  const c = card(m);
  const size = small ? 'ml-4 size-24 @min-[30rem]:ml-7 @min-[30rem]:size-36' : big ? 'mx-auto mt-6 size-60 @min-[44rem]:my-9 @min-[44rem]:size-76' : 'mx-auto mt-6 size-44 @min-[36rem]:my-8';
  return (
    <div className="@container">
      <article className={`r-card grid items-stretch overflow-clip bg-leaf ${small ? 'grid-cols-[auto_minmax(0,1fr)]' : big ? '@min-[44rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : '@min-[36rem]:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]'}`}>
        <Face src={m.photo} name={m.name} sizes={big ? '(min-width: 768px) 480px, 100vw' : '(min-width: 640px) 240px, 100vw'} eager={!small} className={`self-center rounded-full ${size}`} />
        <div className={`self-center ${small ? 'p-5 @min-[30rem]:px-8 @min-[30rem]:py-6' : 'p-6 @min-[44rem]:p-10'}`}>
          <p className={`text-lg leading-snug font-bold text-link`}>{m.role}</p>
          <h2 className={`mt-2 text-pretty leading-[1.14] ${small ? 'text-[clamp(1.375rem,4.4cqw,2.5rem)]' : big ? 'text-[clamp(1.6rem,4.2cqw,3rem)]' : 'text-[clamp(1.7rem,4.4cqw,2.75rem)]'}`}><Name m={m} l={l} className="qlink" /></h2>
          {c.rest && c.rest !== m.role && <p className="mt-3 text-muted">{c.rest}</p>}
          <Lines c={c} d={d} className="mt-5 text-base" />
          {children}
        </div>
      </article>
    </div>
  );
}

/** Fakultet rahbariyati butun kenglikda: dekanning ismi katta, muovinlari yonida. HEMIS suratlari 120 piksel, shuning uchun surat kichik turadi. `hours`: dekanning qabul vaqti */
export function Leaders({ list, l, d, hours }: { list: Member[]; l: Locale; d: Dict; hours?: string }) {
  const [first, ...rest] = list;
  if (!first) return null;
  const mail = (m: Member) => m.email && <a href={`mailto:${m.email}`} className={`qlink mt-1 inline-block py-1 wrap-anywhere hover:text-link`}><Email>{m.email}</Email></a>;
  return (
    <section id="rahbariyat" aria-label={d.leaders} className={`relative isolate grid scroll-mt-20 lg:grid-cols-2 bg-leaf mx-[var(--gut)] overflow-clip rounded-[2.5rem]`}>
      <div className="flex flex-wrap items-center gap-x-[clamp(1.5rem,3vw,3.5rem)] gap-y-6 px-[var(--gut)] py-10 lg:py-14">
        <Face src={first.photo} name={first.name} sizes="224px" className="size-32 rounded-full sm:size-44" />
        <div className="min-w-0 flex-[1_1_17rem]">
          <p className={`text-lg font-bold text-link`}>{position(d, first.position)}</p>
          <h2 className="mt-2 text-[clamp(1.6rem,2.6vw,2.75rem)] leading-[1.14]"><Link href={href(l, `/teacher/${first.id}`)} className="qlink">{first.name}</Link></h2>
          {hours && <p className="mt-5 text-lg"><span className="opacity-80">{d.hours}: </span><span className="font-semibold">{hours}</span></p>}
          {mail(first)}
        </div>
      </div>
      {rest.length > 0 && <ul className={`wall max-lg:col-span-full md:max-lg:grid-cols-2 content-center p-4 max-lg:pt-0 ${rest.length > 3 ? 'xl:grid-cols-2' : ''}`}>{rest.map((m) => (
        <li key={m.id} className="flex items-center rounded-[1.75rem] bg-paper pl-4">
          <Face src={m.photo} name={m.name} sizes="140px" className="size-20 rounded-full sm:w-20" />
          <div className="min-w-0 self-center p-5 leading-snug"><p className={`text-[0.9375rem] font-bold text-link`}>{position(d, m.position)}</p><h3 className="title mt-1 text-xl leading-[1.15]"><Link href={href(l, `/teacher/${m.id}`)} className="qlink">{m.name}</Link></h3>{mail(m)}</div>
        </li>
      ))}</ul>}
    </section>
  );
}

/** Suratli jamoa: ism, lavozim, aloqa */
export function Team({ list, l, d }: { list: Mate[]; l: Locale; d: Dict }) {
  return (
    <ul className="wall grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))]">
      {list.map((m, i) => {
        const c = card(m);
        return (
          <li key={i} className="flex min-h-48 items-center bg-mist pl-5 max-[22rem]:flex-col max-[22rem]:items-start max-[22rem]:pt-6 max-[22rem]:pl-0 max-[22rem]:[&>:first-child]:ml-5">
            <Face src={m.photo} name={m.name} sizes="176px" className="size-26 rounded-full sm:size-32" />
            <div className="min-w-0 self-center px-5 py-7 max-[22rem]:self-start max-[22rem]:pt-4">
              <h2 className="title text-xl leading-[1.15] text-pretty"><Name m={m} l={l} className="qlink" /></h2>
              <p className="mt-2 text-[0.9375rem] leading-snug text-ink/75">{m.role}{c.rest && c.rest !== m.role && <><br />{c.rest}</>}</p>
              <Lines c={c} d={d} className="mt-3" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Uzun ro'yxat: qidiruvli kartalar */
export function People({ list, l, d }: { list: Mate[]; l: Locale; d: Dict }) {
  return (
    <Filter label={d.findName} none={d.nothing} more={list.length > 24 ? `${d.all} (${list.length})` : undefined}>
      <ul className={PEOPLE}>
        {list.map((s, i) => (
          <li key={i} className={`relative flex min-h-26 leading-snug items-center pl-4 ${s.href ? 'card-link' : 'bg-mist'}`}>
            <Face src={s.photo} name={s.name} sizes="96px" className="size-18 rounded-full" />
            <div className="min-w-0 self-center p-4">{s.href ? <Link href={href(l, s.href)} className="leading-[1.2] font-bold after:absolute after:inset-0">{s.name}</Link> : <span className="leading-[1.2] font-bold">{s.name}</span>}{s.role && <p className="mt-0.5 text-sm text-muted">{s.role}</p>}</div>
          </li>
        ))}
      </ul>
    </Filter>
  );
}

/** Bo'limlar kartalari: nomi, boshlig'i va ichki raqami. Ko'pchiligida bitta bo'lgan shahar raqami tepada bir marta yoziladi. */
export function Directory({ list, l, d }: { list: (Mate & { unit: string })[]; l: Locale; d: Dict }) {
  const rows = list.map((m) => ({ ...m, c: card(m) })), times = new Map<string, number>();
  for (const { c } of rows) for (const p of c.phones) times.set(p.tel, (times.get(p.tel) ?? 0) + 1);
  const [tel] = [...times].sort((a, b) => b[1] - a[1])[0] ?? [], common = rows.flatMap((r) => r.c.phones).find((p) => p.tel === tel);
  return (
    <div>
      {common && <p className="r-card on-dark mb-6 flex w-fit max-w-full items-center gap-4 bg-pine p-5 text-white sm:px-7"><Phone size={24} aria-hidden className="shrink-0 text-mint" /><span>{d.callUnit.split('{phone}').map((x, i) => <span key={i}>{i > 0 && <a href={dial(common.tel)} className="qlink font-bold whitespace-nowrap text-mint">{common.text}</a>}{x}</span>)}</span></p>}
      <Filter label={d.findDept} none={d.nothing}>
        <ul className="wall hues grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))]">
          {rows.map((m, i) => {
            const own = m.c.phones.find((p) => p.tel !== tel), p = own ?? (m.c.ext ? common : m.c.phones[0]);
            return (
              <li key={i} className={`group relative flex min-h-56 flex-col p-6 ${m.href ? 'card-link' : 'bg-[var(--hue)]'}`}>
                <div className="flex items-start justify-between gap-3">
                  <Badge to={m.href ?? ''} />
                  {p && (m.c.ext || own) && <a href={dial(p.tel, own ? '' : m.c.ext)} aria-label={`${d.phone}: ${own ? own.text : `${d.ext} ${m.c.ext}`}`} className="r-btn relative z-1 flex min-h-11 items-center gap-2 bg-paper px-3.5 text-[0.9375rem] font-bold whitespace-nowrap text-ink tabular-nums transition-colors hover:bg-ink hover:text-white"><Phone size={15} aria-hidden />{own ? own.text : m.c.ext}</a>}
                </div>
                <h2 className="mt-6 text-xl leading-[1.15] title text-pretty">{m.href ? <Link href={href(l, m.href)} className="after:absolute after:inset-0">{m.unit || m.role}</Link> : m.unit || m.role}</h2>
                {m.name !== m.role && <p className="mt-auto flex items-center gap-3 pt-6 text-[0.9375rem] leading-snug text-ink/75"><Face src={m.photo} name={m.name} sizes="52px" className="size-13 rounded-full" />{m.name}</p>}
              </li>
            );
          })}
        </ul>
      </Filter>
    </div>
  );
}
