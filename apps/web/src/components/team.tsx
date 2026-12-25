import Link from 'next/link';
import { Clock, Mail, MapPin, Phone, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { contacts, dial, type Contact } from '@/lib/contacts';
import type { Member } from '@/lib/api';
import { href, position, type Dict, type Locale } from '@/lib/i18n';
import { Img } from './ui';

export type Mate = { name: string; role: string; photo: string | null; href?: string | null; note?: string; email?: string | null; contact?: Contact };

export const Portrait = ({ src, sizes, className }: { src: string | null; sizes: string; className: string }) => (
  src ? <Img src={src} alt="" sizes={sizes} className={`${className} rounded-lg bg-line object-cover object-top`} />
    : <span className={`${className} grid place-items-center rounded-lg bg-mist text-muted`} aria-hidden><User className="size-2/5" strokeWidth={1.5} /></span>
);

/** Qabul vaqti, telefon va email alohida qatorlarda; telefon va email bosiladi */
export function Lines({ c, d, className = '' }: { c: Contact; d: Dict; className?: string }) {
  if (!c.hours && !c.phones.length && !c.ext && !c.emails.length && !c.place) return null;
  const row = 'flex gap-2.5', icon = { size: 17, 'aria-hidden': true, className: 'mt-[0.2em] shrink-0 text-link' };
  return (
    <ul className={`space-y-1.5 text-[0.9375rem] leading-snug ${className}`}>
      {c.hours && <li className={row}><Clock {...icon} /><span><span className="sr-only">{d.hours}: </span>{c.hours}</span></li>}
      {(c.phones.length > 0 || c.ext) && (
        <li className={row}><Phone {...icon} /><span>
          {c.phones.map((p, i) => <span key={p.tel}>{i > 0 && ', '}<a href={dial(p.tel, c.ext)} className="qlink whitespace-nowrap hover:text-link">{p.text}</a></span>)}
          {c.ext && <span className="text-muted">{c.phones.length > 0 && ', '}{d.ext} {c.ext}</span>}
        </span></li>
      )}
      {c.emails.map((e) => <li key={e} className={row}><Mail {...icon} /><a href={`mailto:${e}`} className="qlink wrap-anywhere hover:text-link">{e}</a></li>)}
      {c.place && <li className={row}><MapPin {...icon} /><span><span className="sr-only">{d.address}: </span>{c.place}</span></li>}
    </ul>
  );
}

const card = (m: Mate) => { const c = m.contact ?? contacts(m.note ?? ''); return m.email && !c.emails.length ? { ...c, emails: [m.email] } : c; };
const Name = ({ m, l, className }: { m: Mate; l: Locale; className: string }) => (m.href ? <Link href={href(l, m.href)} className={`${className} hover:text-link`}>{m.name}</Link> : m.name);

/** Rahbar: jamoadoshlaridan kattaroq, birinchi. `big`: surati katta o'lchamda bor. Suratsiz kartada surat o'rni ham yo'q */
export function Lead({ m, l, d, big, children }: { m: Mate; l: Locale; d: Dict; big?: boolean; children?: ReactNode }) {
  const c = card(m);
  if (!m.photo) {
    return (
      <article className="space-y-5 rounded-xl bg-mist p-4 sm:p-6">
        <div><p className="text-sm leading-snug font-semibold text-link">{m.role}</p><h2 className="mt-1.5 text-2xl leading-[1.15]"><Name m={m} l={l} className="qlink" /></h2></div>
        {c.rest && c.rest !== m.role && <p className="text-sm text-muted">{c.rest}</p>}
        <Lines c={c} d={d} />
        {children}
      </article>
    );
  }
  return (
    <article className={`grid items-start rounded-xl bg-mist p-4 sm:p-6 ${big ? 'grid-cols-[minmax(0,38%)_minmax(0,1fr)] gap-x-5 gap-y-5 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-10 md:gap-y-6' : 'grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 gap-y-4 sm:grid-cols-[7.5rem_minmax(0,1fr)]'}`}>
      <Portrait src={m.photo} sizes={big ? '(min-width: 768px) 384px, 38vw' : '120px'} className={big ? 'aspect-square w-full md:row-span-2 md:aspect-[5/4]' : 'aspect-square w-full sm:row-span-2'} />
      <div className={big ? 'self-center md:self-end' : 'self-center sm:self-end'}>
        <p className="text-sm leading-snug font-semibold text-link">{m.role}</p>
        <h2 className={`mt-1.5 leading-[1.15] ${big ? 'text-[clamp(1.35rem,5.6vw,2.5rem)] tracking-[-0.01em]' : 'text-2xl'}`}><Name m={m} l={l} className="qlink" /></h2>
      </div>
      <div className={`col-span-2 space-y-5 ${big ? 'md:col-span-1 md:col-start-2' : 'sm:col-span-1 sm:col-start-2'}`}>
        {c.rest && c.rest !== m.role && <p className="text-sm text-muted">{c.rest}</p>}
        <Lines c={c} d={d} />
        {children}
      </div>
    </article>
  );
}

/** Yon ustundagi rahbariyat: birinchisi kattaroq. `hours`: uning qabul vaqti */
export function Leaders({ list, l, d, hours }: { list: Member[]; l: Locale; d: Dict; hours?: string }) {
  return (
    <ul className="space-y-6">
      {list.map((m, i) => (
        <li key={m.id} className={`grid items-center gap-x-4 ${i ? 'grid-cols-[4rem_minmax(0,1fr)]' : 'grid-cols-[6rem_minmax(0,1fr)]'}`}>
          <Portrait src={m.photo} sizes="96px" className="aspect-square w-full" />
          <div className="leading-snug">
            <p className="text-sm font-semibold text-link">{position(d, m.position)}</p>
            <h3 className={`mt-0.5 font-semibold ${i ? '' : 'text-lg leading-snug'}`}><Link href={href(l, `/teacher/${m.id}`)} className="qlink hover:text-link">{m.name}</Link></h3>
            {m.email && <a href={`mailto:${m.email}`} className="qlink mt-0.5 inline-block py-1 text-sm text-muted wrap-anywhere hover:text-link">{m.email}</a>}
            {hours && !i && <p className="mt-0.5 text-sm text-muted">{hours}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Suratli jamoa: ism, lavozim, aloqa */
export function Team({ list, l, d }: { list: Mate[]; l: Locale; d: Dict }) {
  return (
    <ul className="grid gap-x-10 gap-y-9 sm:cols-2">
      {list.map((m, i) => {
        const c = card(m);
        return (
          <li key={i} className="grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <Portrait src={m.photo} sizes="128px" className="aspect-square w-full" />
            <div>
              <h2 className="font-sans leading-snug font-semibold"><Name m={m} l={l} className="qlink" /></h2>
              <p className="mt-1 text-sm leading-snug text-muted">{m.role}{c.rest && c.rest !== m.role && <><br />{c.rest}</>}</p>
              <Lines c={c} d={d} className="mt-3" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Bo'limlar telefon daftari: nomi, boshlig'i va ichki raqami. Ko'pchiligida bitta bo'lgan shahar raqami tepada bir marta yoziladi. */
export function Directory({ list, l, d }: { list: (Mate & { unit: string })[]; l: Locale; d: Dict }) {
  const rows = list.map((m) => ({ ...m, c: card(m) })), times = new Map<string, number>();
  for (const { c } of rows) for (const p of c.phones) times.set(p.tel, (times.get(p.tel) ?? 0) + 1);
  const [tel] = [...times].sort((a, b) => b[1] - a[1])[0] ?? [], common = rows.flatMap((r) => r.c.phones).find((p) => p.tel === tel);
  return (
    <div>
      {common && <p className="mb-6 max-w-[60ch]">{d.callUnit.split('{phone}').map((x, i) => <span key={i}>{i > 0 && <a href={dial(common.tel)} className="tlink font-semibold whitespace-nowrap">{common.text}</a>}{x}</span>)}</p>}
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((m, i) => {
          const own = m.c.phones.find((p) => p.tel !== tel), p = own ?? (m.c.ext ? common : m.c.phones[0]);
          return (
            <li key={i}><div className="relative -mx-3 grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 rounded-md px-3 py-3 transition-colors duration-150 has-[a.unit]:hover:bg-tint">
              <Portrait src={m.photo} sizes="56px" className="size-14" />
              <div className="gap-x-8 md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-center">
                <h2 className="font-sans leading-snug font-semibold">{m.href ? <Link href={href(l, m.href)} className="unit after:absolute after:inset-0 after:rounded-md hover:text-link">{m.unit || m.role}</Link> : m.unit || m.role}</h2>
                <p className="mt-1 text-sm leading-snug text-muted md:mt-0">{m.name !== m.role && m.name}</p>
              </div>
              {p && (m.c.ext || own) && <a href={dial(p.tel, own ? '' : m.c.ext)} aria-label={`${d.phone}: ${own ? own.text : `${d.ext} ${m.c.ext}`}`} className="relative flex min-h-11 items-center gap-2 rounded-md px-2.5 font-semibold whitespace-nowrap tabular-nums transition-colors hover:bg-tint hover:text-link"><Phone size={16} aria-hidden className="text-link" />{own ? own.text : m.c.ext}</a>}
            </div></li>
          );
        })}
      </ul>
    </div>
  );
}
