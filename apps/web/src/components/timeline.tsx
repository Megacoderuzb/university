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
        <li key={i} className="group/year relative grid gap-x-10 pb-12 pl-9 last:pb-0 @min-[40rem]:grid-cols-[7.5rem_minmax(0,1fr)] @min-[40rem]:pl-0">
          <span aria-hidden className="absolute top-3 bottom-0 left-[0.4375rem] w-0.5 bg-leaf group-last/year:hidden @min-[40rem]:left-[8.3125rem]" />
          <span aria-hidden className="absolute top-3 left-0 size-4 rounded-full border-[3px] border-paper bg-link shadow-[0_0_0_2px_var(--color-link)] @min-[40rem]:left-[7.875rem]" />
          <p className="font-display text-[2.5rem] leading-none text-link tabular-nums @min-[40rem]:sticky @min-[40rem]:top-28 @min-[40rem]:self-start @min-[40rem]:text-right">{x.years.join(', ')}</p>
          {prose(x.blocks, 'mt-3 @min-[40rem]:mt-0 @min-[40rem]:pl-7')}
        </li>
      ))}
    </ol>
    {rest.blocks.length > 0 && prose(rest.blocks)}
    </div>
  );
}
