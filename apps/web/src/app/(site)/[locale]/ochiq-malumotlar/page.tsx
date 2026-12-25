import type { Metadata } from 'next';
import { ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { loc, pickPages, tree, type LP } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).openData });

// PF-6247 va O'RQ-369 talab qiladigan ma'lumotlardan saytda bori. Yangi sahifa ochilsa, slug'ini shu yerga qo'shing.
const PAGES = ['universitet-nizomi', 'rektorat', 'tuzilma', 'ozbekiston-davlat-jahon-tillari-universiteti-kengashi', 'meyoriy-hujjatlar', 'moliya', 'xisob-kitob-bolimi', 'moliyaviy-faoliyat',
  'reja-moliya-bolimi', 'toelov-kontrakt-miqdori', 'talim-grantlar-soni', 'jalb-etilgan-sarmoya-va-grandlar', 'korrupsiyaga-qarshi-kurashish', 'vakansiya', 'oequv-binolari'];

export default async function OpenData({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), items = pickPages(await tree(l), PAGES);
  return (
    <>
      <PageHead l={l} d={d} title={d.openData} crumbs={[{ name: d.openData }]} />
      <div className="wrap grid gap-x-14 gap-y-10 pt-10 lg:grid-cols-[minmax(0,1fr)_min(20rem,35%)] lg:pt-14">
        <div className="min-w-0">
          <p className="max-w-[70ch] leading-relaxed">{d.openDataText}</p>
          <ul className="mt-8 max-w-[70ch] divide-y divide-line border-y border-line">
            {items.map((i) => <li key={i.to}><Link href={href(l, i.to)} className="row-link -mx-3 min-h-13 py-3 font-medium">{i.title}<ArrowRight size={18} aria-hidden className="go" /></Link></li>)}
          </ul>
        </div>
        <aside>
          <h2 className="mb-3 font-semibold">{d.basis}</h2>
          <ul className="space-y-3">
            {[['PF-6247, 16.06.2021', 'https://lex.uz/docs/5459107'], ['O‘RQ-369, 05.05.2014', 'https://lex.uz/docs/2381133']].map(([t, u]) => (
              <li key={t}><a href={u} target="_blank" rel="noopener noreferrer" className="tlink inline-flex items-center gap-2">{t}<ExternalLink size={15} aria-hidden /></a></li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
