import type { Metadata } from 'next';
import { GoalTiles } from '@/components/goal';
import { PageHead } from '@/components/ui';
import { loc, site, type LP } from '@/lib/api';
import { dict } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(await loc((await params).locale)).sdg });

export default async function Sdg({ params }: LP) {
  const l = await loc((await params).locale), d = dict(l), items = (await site(l)).menu.find((m) => m.key === 'sdg')?.items ?? [];
  return (
    <>
      <PageHead l={l} d={d} title={d.sdg} crumbs={[{ name: d.sdg }]} lead={d.sdgText} shot="milliy" big />
      <div className="bleed saroy:px-[var(--gut)] saroy:pt-10 saroy:pb-[var(--sec)] ovoz:px-[var(--gut)] ovoz:pt-6 ovoz:pb-[var(--sec)]"><GoalTiles items={items} l={l} /></div>
    </>
  );
}
