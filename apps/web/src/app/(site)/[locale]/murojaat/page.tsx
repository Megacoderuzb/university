import { ChevronRight, Phone, Scale } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AppealDesk, type Official } from '@/components/appeal';
import { PageHead } from '@/components/ui';
import { api, loc, site, type LP, type Page } from '@/lib/api';
import { appealText } from '@/lib/appeal-text';
import { dial } from '@/lib/contacts';
import { dict, href, type Locale } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: appealText(loc((await params).locale)).title });

/** Rektorat sahifasidagi lavozimidan: ism, surat va to'liq lavozim shu yerdan olinadi */
const POST: Record<Official['key'], RegExp> = { study: /^öquv iş/i, youth: /^yoşlar/i, science: /^ilmiy/i, international: /^xalqaro/i, finance: /^moliya/i };
async function officials(l: Locale): Promise<Official[]> {
  const t = appealText(l), [uz, own] = await Promise.all((['uz', l] as const).map((x) => api<Page>('/pages/rektorat', x).then((p) => p.staff ?? [], () => [])));
  return (Object.keys(t.tos) as Official['key'][]).map((key) => {
    const s = own![uz!.findIndex((x) => POST[key].test(x.role) && /prorektor$/i.test(x.role))];
    return { key, name: s?.name ?? '', role: s?.role || t.tos[key], photo: s?.photo ?? null };
  });
}

export default async function Reception({ params }: LP) {
  const l = loc((await params).locale), t = appealText(l), d = dict(l), [{ settings: { hotline: h } }, people] = await Promise.all([site(l), officials(l)]);
  const tel = h.phone.replace(/[^+\d]/g, '');
  return (
    <>
      <PageHead l={l} d={d} title={t.title} crumbs={[{ name: t.title }]} plain><p className="mt-4 max-w-[60ch] text-lg text-pretty text-muted">{t.intro}</p></PageHead>
      <AppealDesk l={l} t={t} bot={d.bot} officials={people}>
        <section aria-labelledby="yol">
          <h2 id="yol" className="font-sans text-lg leading-snug font-semibold">{t.how}</h2>
          <ol className="mt-4 ml-3 space-y-4 border-l border-line text-[0.9375rem]">
            {t.hows.map((x, i) => <li key={i} className="relative pl-6"><span aria-hidden className="absolute top-0.5 -left-3 grid size-6 place-items-center rounded-full border border-line bg-paper text-sm font-semibold text-link tabular-nums">{i + 1}</span>{x}</li>)}
          </ol>
          <a href={`https://lex.uz/${l === 'cn' ? 'en' : l}/docs/-3336169`} target="_blank" rel="noopener noreferrer" className="tlink mt-4 ml-9 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]"><Scale size={17} aria-hidden className="shrink-0" />{t.law}</a>
        </section>
        <section aria-labelledby="qongiroq" className="on-dark mt-10 rounded-xl bg-pine p-5 text-white sm:p-6">
          <h2 id="qongiroq" className="text-2xl leading-tight">{t.call}</h2>
          <p className="mt-4 text-sm text-white/75">{d.hotline}</p>
          <p className="mt-0.5 flex gap-2.5"><Phone size={18} aria-hidden className="mt-[0.2em] shrink-0 text-mint" /><span><a href={dial(tel, h.ext)} className="qlink text-lg font-semibold whitespace-nowrap hover:text-mint">{h.phone}</a>{h.ext && <span className="block text-sm text-white/85">{d.ext} {h.ext}</span>}</span></p>
          <Link href={href(l, '/rektorat')} className="mt-4 flex min-h-12 items-center justify-between gap-3 border-t border-white/20 pt-4 leading-snug font-medium transition-colors duration-150 hover:text-mint">{t.days}<ChevronRight size={18} aria-hidden className="shrink-0 text-mint" /></Link>
        </section>
      </AppealDesk>
    </>
  );
}
