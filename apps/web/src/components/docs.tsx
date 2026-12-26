import { docNames } from '@/lib/doc-names';
import type { Dict, Locale } from '@/lib/i18n';
import { pageText } from '@/lib/page-text';
import { DocShelf, type Doc } from './doc-shelf';
import { Filter } from './filter';

const TYPES: Record<string, string> = { pdf: 'PDF', doc: 'DOC', docx: 'DOC', xls: 'XLS', xlsx: 'XLS', ppt: 'PPT', pptx: 'PPT', jpg: 'JPG', jpeg: 'JPG', webp: 'JPG', png: 'JPG', mp4: 'MP4', mp3: 'MP3', zip: 'ZIP', rar: 'RAR' };
const type = (url: string) => TYPES[/\.([a-z0-9]{3,4})(?:[?#]|$)/i.exec(url)?.[1]?.toLowerCase() ?? ''] ?? 'WEB';

/** `alone`: sahifada shu hujjatdan boshqa hech narsa yo'q, kompyuterda u sahifaning o'zida ochiladi */
export function DocList({ docs: all, d, l, alone, page }: { docs: { title: string; url: string }[]; d: Dict; l: Locale; alone?: boolean; page: string }) {
  if (!all.length) return null;
  const { view, download, newTab, loading, indicator } = pageText(l), docs: Doc[] = docNames(all, page, indicator).map((x) => ({ ...x, type: type(x.url) }));
  const shelf = <DocShelf docs={docs} t={{ view, download, newTab, loading, open: d.open, close: d.close, prev: d.prev, next: d.next }} inline={!!alone && docs.length === 1} />;
  return (
    <section>
      {!alone && <h2 className="h-sec mb-6">{docs.every((x) => x.type === 'WEB') ? d.links : d.documents}</h2>}
      {docs.length > 12 ? <Filter label={d.findDoc} none={d.nothing}>{shelf}</Filter> : shelf}
    </section>
  );
}
