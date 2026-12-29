import { ChevronRight, Phone, Scale } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AppealDesk, type Official } from '@/components/appeal';
import { PageHead } from '@/components/ui';
import { api, loc, site, type LP } from '@/lib/api';
import { appealText } from '@/lib/appeal-text';
import { dial } from '@/lib/contacts';
import { dict, href, type Locale } from '@/lib/i18n';
import { live, say } from '@/lib/live';
import { leaders } from '@/lib/leaders';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: appealText(await loc((await params).locale)).title });

/** Murojaat kimlarga yuborilishi admin paneldagi ro'yxatda. Ism, surat va to'liq lavozim rektorat sahifasidan olinadi */
async function officials(l: Locale): Promise<Official[]> {
  const find = await leaders(l);
  return live().addressees.map((a) => { const s = find(a.match); return { key: a.key, name: s?.name ?? '', role: s?.role || say(a.name, l), photo: s?.photo ?? null }; });
}

export default async function Reception({ params }: LP) {
  const l = await loc((await params).locale), t = appealText(l), d = dict(l), [{ settings: { hotline: h } }, people] = await Promise.all([site(l), officials(l)]);
  const tel = h.phone.replace(/[^+\d]/g, '');
  return (
    <>
      <PageHead l={l} d={d} title={t.title} crumbs={[{ name: t.title }]} lead={t.intro} shot="hujjat" />
      <AppealDesk l={l} t={t} bot={d.bot} officials={people}>
        <section aria-labelledby="yol">
          <h2 id="yol" className="rule-t pt-4 text-2xl leading-tight">{t.how}</h2>
          <ol className="mt-5 wall">
            {t.hows.map((x, i) => <li key={i} className="flex min-h-16 items-stretch bg-mist"><span aria-hidden className="grid w-14 shrink-0 place-items-center bg-leaf text-2xl disp tabular-nums">{i + 1}</span><span className="min-w-0 self-center p-4 leading-snug wrap-anywhere">{x}</span></li>)}
          </ol>
          <a href={`https://lex.uz/${l === 'cn' ? 'en' : l}/docs/-3336169`} target="_blank" rel="noopener noreferrer" className="tlink mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]"><Scale size={17} aria-hidden className="shrink-0" />{t.law}</a>
        </section>
        <section aria-labelledby="qongiroq" className="on-dark mt-10 r-panel bg-pine p-6 text-white sm:p-8">
          <h2 id="qongiroq" className="text-2xl leading-tight">{t.call}</h2>
          <p className="mt-4 text-sm text-white/75">{d.hotline}</p>
          <p className="mt-0.5 flex gap-2.5"><Phone size={18} aria-hidden className="mt-[0.2em] shrink-0 text-mint" /><span className="min-w-0"><a href={dial(tel, h.ext)} className="qlink text-2xl leading-tight disp inline-block hover:text-mint">{h.phone}</a>{h.ext && <span className="block text-sm text-white/85">{d.ext} {h.ext}</span>}</span></p>
          <Link href={href(l, '/rektorat')} className="mt-4 flex min-h-12 items-center justify-between gap-3 border-t border-white/20 pt-4 leading-snug font-medium transition-colors duration-150 hover:text-mint">{t.days}<ChevronRight size={18} aria-hidden className="shrink-0 text-mint" /></Link>
        </section>
      </AppealDesk>
    </>
  );
}
