import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';
import { Subpages } from '@/components/subpages';
import { PageHead } from '@/components/ui';
import { loc, pickPages, tree, type LP } from '@/lib/api';
import { dict, href, plural } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).openData });

// PF-6247 va O'RQ-369 talab qiladigan ma'lumotlardan saytda bori. Yangi sahifa ochilsa, slug'ini shu yerga qo'shing.
const PAGES = {
  rule: ['universitet-nizomi', 'rektorat', 'tuzilma', 'ozbekiston-davlat-jahon-tillari-universiteti-kengashi', 'meyoriy-hujjatlar'],
  money: ['moliya', 'moliyaviy-faoliyat', 'jalb-etilgan-sarmoya-va-grandlar', 'xisob-kitob-bolimi', 'reja-moliya-bolimi'],
  study: ['toelov-kontrakt-miqdori', 'talim-grantlar-soni'],
  work: ['korrupsiyaga-qarshi-kurashish', 'vakansiya', 'oequv-binolari'],
} as const;
const LAWS = [['PF-6247, 16.06.2021', 'https://lex.uz/docs/5459107'], ['O‘RQ-369, 05.05.2014', 'https://lex.uz/docs/2381133']] as const;

export default async function OpenData({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), all = await tree(l);
  return (
    <>
      <PageHead l={l} d={d} title={d.openData} crumbs={[{ name: d.openData }]} lead={d.openDataText} shot="hujjat" big>
        <p className="mt-7 mb-2.5 text-[0.9375rem] text-white/75">{d.basis}</p>
        <ul className="flex flex-wrap gap-2.5">{LAWS.map(([t, u]) => <li key={t}><a href={u} target="_blank" rel="noopener noreferrer" className="btn border border-white/35 hover:border-mint hover:text-mint">{t}<ExternalLink size={15} aria-hidden /></a></li>)}</ul>
      </PageHead>
      <div className="wrap space-y-16 pt-10 lg:pt-14">
        {(Object.keys(PAGES) as (keyof typeof PAGES)[]).map((k) => {
          const list = pickPages(all, [...PAGES[k]]);
          return list.length > 0 && <Subpages key={k} d={d} title={d.data[k]} list={list.map((i) => ({ title: i.title, to: href(l, i.to), inside: i.docs ? `${i.docs} ${plural(l, i.docs, d.inside.docs)}` : '' }))} />;
        })}
      </div>
    </>
  );
}
