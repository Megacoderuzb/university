import { Clock, Phone, Send } from 'lucide-react';
import type { Site } from '@/lib/api';
import { dial } from '@/lib/contacts';
import type { Dict, Locale } from '@/lib/i18n';

/** Qabul komissiyasi: qaysi savolga qaysi ichki raqam javob beradi. Raqam bosilsa, ichki raqami ham teriladi */
export function AdmissionHelp({ a, l, d }: { a: Site['settings']['admission']; l: Locale; d: Dict }) {
  if (!a) return null;
  const tel = a.phone.replace(/[^+\d]/g, ''), hours = a.hours[l] ?? a.hours.uz;
  return (
    <section aria-labelledby="komissiya" className="on-dark @container r-panel bg-pine p-6 text-white saroy:self-start ovoz:self-start sm:p-7">
      <h2 id="komissiya" className="text-[1.75rem] leading-[1.05]">{d.committee}</h2>
      <p className="mt-3 flex gap-2.5"><Phone size={18} aria-hidden className="mt-[0.2em] shrink-0 text-mint" /><a href={dial(tel)} className="qlink text-xl disp inline-block hover:text-mint">{a.phone}</a></p>
      {hours && <p className="mt-1.5 flex gap-2.5 text-white/85"><Clock size={18} aria-hidden className="mt-[0.2em] shrink-0 text-mint" />{hours}</p>}
      {a.lines.length > 0 && (
        <>
          <p className="mt-5 text-sm text-white/75">{d.dialExt}</p>
          <ul className="mt-2 divide-y divide-white/20 border-y border-white/20">
            {a.lines.map((x) => (
              <li key={x.ext} className="flex flex-wrap items-baseline justify-between gap-x-4 py-1.5">
                <span className="py-1.5 leading-snug">{x.name[l] ?? x.name.uz}</span>
                <span className="-mx-2 grid shrink-0 grid-flow-col gap-x-1 @max-[22rem]:has-[>:nth-child(3)]:grid-flow-row @max-[22rem]:has-[>:nth-child(3)]:grid-cols-2">
                  {x.ext.split(/\s*,\s*/).map((e) => <a key={e} href={dial(tel, e)} aria-label={`${x.name[l] ?? x.name.uz}: ${a.phone}, ${d.ext} ${e}`} className="r-mark px-2 py-1.5 font-bold text-mint tabular-nums transition-colors duration-150 hover:bg-hover hover:text-onhover active:bg-hover active:text-onhover">{e}</a>)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {a.telegram && <a href={a.telegram} target="_blank" rel="noopener noreferrer" className="btn-mint mt-5 w-full"><Send size={17} aria-hidden />{d.tgChannel}</a>}
    </section>
  );
}
