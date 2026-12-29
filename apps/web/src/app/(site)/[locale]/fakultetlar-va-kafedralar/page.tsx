import type { Metadata } from 'next';
import { Filter } from '@/components/filter';
import { PageHead } from '@/components/heads';
import { Facts } from '@/components/ui';
import { FacultyRows } from '@/components/units';
import { api, loc, type Faculty, type LP, type Program } from '@/lib/api';
import { dict, plural } from '@/lib/i18n';
import { taughtLangs, tracks } from '@/lib/tracks';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(await loc((await params).locale)).facultiesAll });

export default async function Faculties({ params }: LP) {
  const l = await loc((await params).locale), d = dict(l), [all, programs] = await Promise.all([api<Faculty[]>('/faculties', l), api<Program[]>('/programs', l)]), list = all.filter((f) => !f.office), offices = all.filter((f) => f.office);
  const chairs = list.reduce((x, f) => x + f.chairs.length, 0), langs = taughtLangs(tracks(programs, l, d)).length;
  const n = (k: keyof typeof d.units, x: number): [string, string] => [String(x), plural(l, x, d.units[k])];
  return (
    <>
      <PageHead l={l} d={d} big title={d.facultiesAll} crumbs={[{ name: d.facultiesAll }]} shot="kafedra"><Facts list={[n('faculties', list.length), n('chairs', chairs), [String(langs), plural(l, langs, d.count.langs)]]} /></PageHead>
      <div className="wrap pt-10 lg:pt-14">
        <Filter label={d.findUnit} none={d.nothing}>
          <FacultyRows list={[...list, ...offices]} l={l} d={d} />
        </Filter>
      </div>
    </>
  );
}
