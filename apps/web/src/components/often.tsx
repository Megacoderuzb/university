import type { Dict, Locale } from '@/lib/i18n';
import { href } from '@/lib/i18n';
import type { Look } from '@/lib/look';
import { Subpages } from './subpages';

/** Ko'p qidiriladigan bo'limlar: bo'sh qidiruv, topilmagan sahifa va xato sahifasida. `view`: brauzer komponentidan chaqirilganda ko'rinishi */
export function Often({ l, d, view }: { l: Locale; d: Dict; view?: Look }) {
  const list = [['/qabul-20262027', d.admission], ['/dasturlar', d.programs], ['/fakultetlar-va-kafedralar', d.facultiesAll], ['/staff', d.staffT], ['/yangiliklar', d.news], ['/murojaat', d.appeal], ['/aloqa', d.contact], ['/sayt-xaritasi', d.siteMap]] as const;
  return <Subpages d={d} title={d.often} list={list.map(([to, title]) => ({ title, to: href(l, to, view) }))} />;
}
