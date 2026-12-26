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
  const row = 'flex gap-2.5', icon = { size: 17, 'aria-hidden': true, className: `mt-[0.2em] shrink-0 ${dark ? 'text-mint' : 'text-link'}` }, soft = dark ? 'text-white/80' : 'text-muted', on = dark ? 'hover:text-mint' : 'hover:text-link';
  return (
    <ul className={`space-y-1.5 text-[0.9375rem] leading-snug ${className}`}>
      {c.hours && <li className={row}><Clock {...icon} /><span><span className="sr-only">{d.hours}: </span>{c.hours}</span></li>}
      {(c.phones.length > 0 || c.ext) && (
        <li className={row}><Phone {...icon} /><span>
          {c.phones.map((p, i) => <span key={p.tel}>{i > 0 && ', '}<a href={dial(p.tel, c.ext)} className={`qlink whitespace-nowrap ${on}`}>{p.text}</a></span>)}
          {c.ext && <span className={soft}>{c.phones.length > 0 && ', '}{d.ext} {c.ext}</span>}
        </span></li>
      )}
      {c.emails.map((e) => <li key={e} className={row}><Mail {...icon} /><a href={`mailto:${e}`} className={`qlink wrap-anywhere ${on}`}>{e}</a></li>)}
      {c.place && <li className={row}><MapPin {...icon} /><span><span className="sr-only">{d.address}: </span>{c.place}</span></li>}
    </ul>
  );
}

const card = (m: Mate) => { const c = m.contact ?? contacts(m.note ?? ''); return m.email && !c.emails.length ? { ...c, emails: [m.email] } : c; };
const Name = ({ m, l, className }: { m: Mate; l: Locale; className: string }) => (m.href ? <Link href={href(l, m.href)} className={`${className} hover:text-link`}>{m.name}</Link> : m.name);

/** Rahbar: jamoadoshlaridan kattaroq, birinchi. `big`: surati katta o'lchamda bor */
export function Lead({ m, l, d, big, children }: { m: Mate; l: Locale; d: Dict; big?: boolean; children?: ReactNode }) {
  const c = card(m), size = big ? 'aspect-[4/5] w-[min(100%,18rem)] @min-[44rem]:w-full' : 'size-28 @min-[36rem]:size-40';
  return (
    <div className="@container">
      <article className={`grid items-center gap-x-8 gap-y-6 rounded-2xl bg-leaf p-5 @min-[36rem]:p-7 ${big ? '@min-[44rem]:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] @min-[44rem]:gap-x-11' : '@min-[30rem]:grid-cols-[auto_minmax(0,1fr)]'}`}>
        <Face src={m.photo} name={m.name} sizes={big ? '(min-width: 768px) 288px, 80vw' : '160px'} className={size} />
        <div>
          <p className="leading-snug font-semibold text-link">{m.role}</p>
          <h2 className={`mt-2 leading-[1.12] text-pretty ${big ? 'text-[clamp(1.75rem,5cqw,2.75rem)] tracking-[-0.01em]' : 'text-[clamp(1.5rem,4cqw,2rem)]'}`}><Name m={m} l={l} className="qlink" /></h2>
          {c.rest && c.rest !== m.role && <p className="mt-3 text-muted">{c.rest}</p>}
          <Lines c={c} d={d} className="mt-5 text-base" />
          {children}
        </div>
      </article>
    </div>
  );
}

/** Yon ustundagi rahbariyat: birinchisi kattaroq. `hours`: uning qabul vaqti */
export function Leaders({ list, l, d, hours }: { list: Member[]; l: Locale; d: Dict; hours?: string }) {
  const [first, ...rest] = list;
  if (!first) return null;
  const Text = ({ m, main }: { m: Member; main?: boolean }) => (
    <div className="min-w-0 leading-snug">
      <p className="text-sm font-semibold text-link">{position(d, m.position)}</p>
      <h3 className={`mt-0.5 font-sans font-semibold ${main ? 'text-xl leading-snug' : ''}`}><Link href={href(l, `/teacher/${m.id}`)} className="qlink hover:text-link">{m.name}</Link></h3>
      {main && hours && <p className="mt-1.5 flex gap-2 text-[0.9375rem]"><Clock size={16} aria-hidden className="mt-[0.2em] shrink-0 text-link" />{hours}</p>}
      {m.email && <a href={`mailto:${m.email}`} className="qlink mt-0.5 inline-block py-1 text-sm text-muted wrap-anywhere hover:text-link"><Email>{m.email}</Email></a>}
    </div>
  );
  return (
    <div className="overflow-hidden rounded-2xl bg-mist">
      <Face src={first.photo} name={first.name} sizes="(min-width: 1024px) 336px, 100vw" className="aspect-[4/3] w-full rounded-none object-[50%_20%]" />
      <div className="p-5 sm:p-6"><Text m={first} main />
        {rest.length > 0 && <ul className="mt-5 space-y-4 border-t border-line pt-5">{rest.map((m) => <li key={m.id} className="flex items-center gap-4"><Face src={m.photo} name={m.name} className="size-16" /><Text m={m} /></li>)}</ul>}
      </div>
    </div>
  );
}

/** Suratli jamoa: ism, lavozim, aloqa */
export function Team({ list, l, d }: { list: Mate[]; l: Locale; d: Dict }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-4">
      {list.map((m, i) => {
        const c = card(m);
        return (
          <li key={i} className="flex items-start gap-5 rounded-2xl border border-line p-4 sm:p-5">
            <Face src={m.photo} name={m.name} sizes="128px" className="aspect-[4/5] w-24 sm:w-32" />
            <div className="min-w-0 self-center">
              <h2 className="font-sans text-lg leading-snug font-semibold text-pretty"><Name m={m} l={l} className="qlink" /></h2>
              <p className="mt-1 text-sm leading-snug text-muted">{m.role}{c.rest && c.rest !== m.role && <><br />{c.rest}</>}</p>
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
          <li key={i} className={`relative flex items-center gap-4 p-3 leading-snug ${s.href ? 'card-link rounded-2xl' : 'rounded-2xl border border-line'}`}>
            <Face src={s.photo} name={s.name} sizes="72px" className="size-18" />
            <div className="min-w-0">{s.href ? <Link href={href(l, s.href)} className="font-semibold after:absolute after:inset-0 after:rounded-2xl">{s.name}</Link> : <span className="font-semibold">{s.name}</span>}{s.role && <p className="mt-0.5 text-sm text-muted">{s.role}</p>}</div>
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
      {common && <p className="mb-6 flex max-w-[62rem] items-center gap-4 rounded-2xl bg-leaf p-4 sm:px-6"><Phone size={22} aria-hidden className="shrink-0 text-link" /><span>{d.callUnit.split('{phone}').map((x, i) => <span key={i}>{i > 0 && <a href={dial(common.tel)} className="tlink font-semibold whitespace-nowrap">{common.text}</a>}{x}</span>)}</span></p>}
      <Filter label={d.findUnit} none={d.nothing}>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
          {rows.map((m, i) => {
            const own = m.c.phones.find((p) => p.tel !== tel), p = own ?? (m.c.ext ? common : m.c.phones[0]);
            return (
              <li key={i} className={`relative flex flex-col rounded-2xl p-5 ${m.href ? 'card-link' : 'border border-line'}`}>
                <div className="flex items-start justify-between gap-3">
                  <Badge to={m.href ?? ''} />
                  {p && (m.c.ext || own) && <a href={dial(p.tel, own ? '' : m.c.ext)} aria-label={`${d.phone}: ${own ? own.text : `${d.ext} ${m.c.ext}`}`} className="relative z-1 flex min-h-11 items-center gap-2 rounded-full bg-mist px-3.5 text-[0.9375rem] font-semibold whitespace-nowrap text-ink tabular-nums transition-colors hover:bg-pine hover:text-white"><Phone size={15} aria-hidden />{own ? own.text : m.c.ext}</a>}
                </div>
                <h2 className="mt-5 font-sans text-lg leading-snug font-semibold text-pretty">{m.href ? <Link href={href(l, m.href)} className="after:absolute after:inset-0 after:rounded-2xl">{m.unit || m.role}</Link> : m.unit || m.role}</h2>
                {m.name !== m.role && <p className="mt-auto flex items-center gap-3 pt-5 text-sm leading-snug text-muted"><Face src={m.photo} name={m.name} sizes="44px" className="size-11 rounded-full" />{m.name}</p>}
              </li>
            );
          })}
        </ul>
      </Filter>
    </div>
  );
}
