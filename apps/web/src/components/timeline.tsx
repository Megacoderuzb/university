import type { Doc } from '@/lib/prose';
import { plain } from '@/lib/prose';

type Point = { years: string[]; blocks: string[] };
/** Matndagi har bir xatboshi unda birinchi uchragan yilga biriktiriladi. Yili yo'q xatboshi oldingisining davomi */
export function points(doc: Doc): Point[] {
  const out: Point[] = [];
  for (const b of doc.blocks) {
    const year = /(?<!\d)(?:19|20)\d{2}(?!\d)/.exec(plain(b))?.[0], last = out.at(-1);
    if (year && !last?.years.includes(year)) out.push({ years: [year], blocks: [b] }); else if (last) last.blocks.push(b); else out.push({ years: [], blocks: [b] });
  }
  return out;
}

/** Oxirgi yildan keyingi sarlavhadan boshlab matn oddiy ko'rinishda davom etadi: [yilnoma, davomi] */
export function parts(doc: Doc): [Doc, Doc] {
  const last = doc.blocks.findLastIndex((b) => /(?<!\d)(?:19|20)\d{2}(?!\d)/.test(plain(b))), at = doc.blocks.findIndex((b, i) => i > last && /^<h\d/.test(b));
  return at < 0 ? [doc, { blocks: [], toc: [] }] : [{ ...doc, blocks: doc.blocks.slice(0, at) }, { ...doc, blocks: doc.blocks.slice(at) }];
}

/** Tarix: yillar chapda, o'sha yildagi voqea o'ngda. Birinchi yilgacha bo'lgan matn kirish so'zi */
export function Timeline({ doc, lang }: { doc: Doc; lang?: string }) {
  const [years, rest] = parts(doc), prose = (list: string[], className = '') => <div lang={lang} className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: list.join('\n') }} />, [first, ...all] = points(years), intro = first && !first.years.length ? first : null;
  return (
    <div className="space-y-12">
    {intro && prose(intro.blocks)}
    <ol className="@container">
      {(intro ? all : points(years)).map((x, i) => (
        <li key={i} className="grid gap-x-10 rule-t pt-4 pb-12 last:pb-0 @min-[44rem]:grid-cols-[minmax(9rem,1fr)_minmax(0,3fr)]">
          <p className="self-start text-[clamp(3.25rem,9cqw,6.5rem)] leading-[0.9] disp koshin:tracking-[-0.05em] text-link tabular-nums ovoz:w-fit ovoz:rounded-full ovoz:bg-mint ovoz:px-6 ovoz:py-4 ovoz:text-[clamp(1.75rem,4.4cqw,2.75rem)] ovoz:text-ink @min-[44rem]:sticky @min-[44rem]:top-24">{x.years.map((y) => <span key={y} className="block">{y}</span>)}</p>
          {prose(x.blocks, 'mt-5 @min-[44rem]:mt-2')}
        </li>
      ))}
    </ol>
    {rest.blocks.length > 0 && prose(rest.blocks)}
    </div>
  );
}
