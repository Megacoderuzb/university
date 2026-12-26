import { ChevronDown } from 'lucide-react';
import type { Dict, Locale } from '@/lib/i18n';
import { pageText } from '@/lib/page-text';
import { plain, type Doc } from '@/lib/prose';
import { Filter } from './filter';
import { Logo } from './logo';
import { Img } from './ui';

type Story = { title: string; shots: string[]; text: string[] };
/** Bitta sahifaga yig'ilgan suratli xabarlar: har bir sarlavha alohida xabar. Kam bo'lsa yoki suratsiz bo'lsa, matn oddiy holicha qoladi */
export function stories(doc: Doc): Story[] {
  const out: Story[] = [];
  for (const b of doc.blocks) {
    if (/^<h[2-4]\b/.test(b)) { out.push({ title: plain(b), shots: [], text: [] }); continue; }
    const last = out.at(-1);
    if (!last) return [];
    last.shots.push(...[...b.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1]!));
    const text = b.replace(/<img\b[^>]*>/g, '');
    if (plain(text)) last.text.push(text);
  }
  const list = out.filter((s) => s.text.length || s.shots.length);
  return list.length > 7 && list.filter((s) => s.shots.length).length > list.length / 2 ? list : [];
}

/** Suratli kartalar: bosilsa, karta butun qatorga yoyilib, matni ochiladi */
export function Stories({ list, l, d, lang }: { list: Story[]; l: Locale; d: Dict; lang?: string }) {
  return (
    <Filter label={d.search} none={d.nothing}>
      <div className="@container"><ul lang={lang} className="grid grid-flow-dense grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] items-start gap-5">
        {list.map((s, i) => (
          <li key={i} className="has-[>details[open]]:col-span-full">
            <details className="group overflow-hidden rounded-2xl border border-line transition-colors duration-150 open:bg-mist hover:border-link">
              <summary className="grid cursor-pointer list-none @max-[34rem]:group-not-open:grid-cols-[8rem_minmax(0,1fr)] @min-[40rem]:group-open:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] [&::-webkit-details-marker]:hidden">
                <span className="block aspect-[3/2] overflow-hidden bg-pine @max-[34rem]:group-not-open:aspect-auto @max-[34rem]:group-not-open:h-full @max-[34rem]:group-not-open:min-h-28">{s.shots[0] ? <Img src={s.shots[0]} alt="" sizes="(min-width: 640px) 420px, 100vw" className="size-full object-cover" /> : <span aria-hidden className="grid size-full place-items-center"><Logo className="size-16 opacity-80" /></span>}</span>
                <span className="flex flex-col justify-between gap-3 p-4 @min-[34rem]:gap-5 @min-[34rem]:p-5 group-open:justify-center sm:group-open:p-8">
                  <span className="leading-snug font-semibold text-pretty group-open:font-display group-open:text-[clamp(1.4rem,3cqw,2rem)] group-open:leading-tight group-open:font-normal">{s.title}</span>
                  <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-link"><span className="group-open:hidden">{pageText(l).learnMore}</span><span className="hidden group-open:inline">{d.readLess}</span><ChevronDown size={17} aria-hidden className="transition-transform duration-200 group-open:rotate-180" /></span>
                </span>
              </summary>
              <div className="p-5 sm:p-8">
                <div className="prose" dangerouslySetInnerHTML={{ __html: s.text.join('\n') }} />
                {s.shots.length > 1 && <div className="mt-6 grid gap-4 sm:grid-cols-2">{s.shots.slice(1).map((x) => <Img key={x} src={x} alt="" sizes="(min-width: 640px) 420px, 100vw" className="aspect-[3/2] w-full rounded-xl object-cover" />)}</div>}
              </div>
            </details>
          </li>
        ))}
      </ul></div>
    </Filter>
  );
}
