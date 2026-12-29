import { ChevronDown } from 'lucide-react';
import { bare, dict, href, type Dict, type Locale } from '@/lib/i18n';
import { fold, plain, prose, type Doc } from '@/lib/prose';
import { Toc } from './toc';

/** Matn ichidagi tilsiz ichki havola ("/rektorat") o'quvchini joriy tilda va ko'rinishda qoldirsin */
const localize = (html: string, l: Locale) => (href(l, '/') === '/' ? html : html.replace(/(<a\b[^>]*?\shref=")(\/(?!\/|uploads\/)[^"]*)/g, (_, a: string, to: string) => { const own = /^\/(uz|ru|en|cn)(?=[/?#]|$)/.exec(to)?.[1] as Locale | undefined; return a + href(own ?? l, own ? bare(to) : to); }));
export const read = (html: string, l: Locale, ...names: string[]) => prose(localize(html, l), ...names, dict(l).uni);

/** `short`: uzun matnning faqat boshi ko'rinadi, davomi tugma bilan ochiladi */
export function Text({ doc, d, untranslated, short }: { doc: Doc; d: Dict; untranslated?: boolean; short?: boolean }) {
  const [head, rest] = short ? fold(doc.blocks) : [doc.blocks, []], lang = untranslated ? 'uz' : undefined;
  // HTML API tomonida oq ro'yxat bo'yicha tozalangan (common/text.ts → cleanHtml)
  // Kirish xatboshisi kattaroq: uzun bo'lsa oddiy matn bo'lib qoladi
  const first = head[0] ?? '', lead = head.length > 1 && first.startsWith('<p>') && plain(first).length > 70 && plain(first).length < 420 ? 'lead' : '';
  const part = (list: string[], className = '') => <div className={`prose ${className}`} lang={lang} dangerouslySetInnerHTML={{ __html: list.join('\n') }} />;
  return (
    <>
      {untranslated && doc.blocks.some(plain) && <p className="mb-6 w-fit max-w-[70ch] r-field bg-sand px-4 py-3 text-[0.9375rem]">{d.untranslated}</p>}
      {part(head, lead)}
      {rest.length > 0 && (
        <details className="unfold tail group">
          <summary className="btn-line no-print mt-6 w-fit list-none"><span className="group-open:hidden">{d.readMore}</span><span className="hidden group-open:inline">{d.readLess}</span><ChevronDown size={18} aria-hidden className="transition-transform duration-200 group-open:rotate-180" /></summary>
          {part(rest, 'pt-[1.05em]')}
        </details>
      )}
    </>
  );
}

export const Body = ({ html, l, d, untranslated, name }: { html: string; l: Locale; d: Dict; untranslated?: boolean; name?: string }) => <Text doc={read(html, l, name ?? '')} d={d} untranslated={untranslated} />;

/** Kamida uchta sarlavhasi bor matngagina mundarija kerak. Telefonda matn ustida yig'ilgan holda, keng ekranda yonda turadi. */
export const hasToc = (doc: Doc) => doc.toc.length > 2;
export const TocTop = ({ doc, d }: { doc: Doc; d: Dict }) => hasToc(doc) && (
  <details className="unfold no-print group mb-8 overflow-clip rounded-lg bg-mist lg:hidden">
    <summary className="flex min-h-12 list-none items-center justify-between gap-3 px-4 font-semibold">{d.onPage}<ChevronDown size={18} aria-hidden className="shrink-0 text-link transition-transform duration-200 group-open:rotate-180" /></summary>
    <nav aria-label={d.onPage} className="pb-4"><Toc items={doc.toc} /></nav>
  </details>
);
export const TocSide = ({ doc, d }: { doc: Doc; d: Dict }) => hasToc(doc) && (
  <nav aria-label={d.onPage} className="no-print r-card hidden max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain bg-mist pt-2 pb-4 lg:sticky lg:top-26 lg:block"><h2 className="px-4 pt-4 pb-3 text-xl leading-tight title">{d.onPage}</h2><Toc items={doc.toc} /></nav>
);
