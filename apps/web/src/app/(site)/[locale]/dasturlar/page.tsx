import type { Metadata } from 'next';
import Link from 'next/link';
import { TONGUES } from '@/lib/tongues';
import { PageHead } from '@/components/ui';
import { api, loc, str, type LP, type Program } from '@/lib/api';
import { dict, href } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).programs });

export default async function Programs({ params, searchParams }: LP) {
  const l = loc((await params).locale), d = dict(l), sp = await searchParams;
  const all = await api<Program[]>('/programs', l);
  const f = { level: str(sp.level), form: str(sp.form), language: str(sp.language) };
  const rows = all.filter((p) => (!f.level || p.level === f.level) && (!f.form || p.form === f.form) && (!f.language || p.language === f.language));
  const select = (name: keyof typeof f, label: string, opts: [string, string][]) => (
    <label className="block min-w-40 flex-1 sm:flex-none"><span className="label">{label}</span>
      <select name={name} defaultValue={f[name]} className="field"><option value="">{d.all}</option>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  );
  return (
    <>
      <PageHead l={l} d={d} title={d.programs} crumbs={[{ name: d.programs }]}>
        <form action={href(l, '/dasturlar')} className="mt-8 flex flex-wrap items-end gap-3">
          {select('level', d.level, [['bachelor', d.bachelor], ['master', d.master]])}
          {select('form', d.form, [['day', d.day], ['evening', d.evening], ['external', d.external]])}
          {select('language', d.language, TONGUES.map((t) => [t.code, t.name]))}
          <button className="btn-main">{d.find}</button>
        </form>
      </PageHead>
      <div className="wrap pt-10">
        <p className="mb-6 text-muted">{rows.length} {d.programsIn}</p>
        {rows.length ? (['bachelor', 'master'] as const).map((lv) => {
          const list = rows.filter((r) => r.level === lv);
          return list.length > 0 && (
            <section key={lv} className="mb-14">
              <h2 className="h-sec mb-4">{d[lv]}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {list.map((p) => <li key={p.code + p.form + p.name} className="grid gap-x-8 py-3 sm:grid-cols-[6.5rem_1fr_8rem]"><span className="text-muted tabular-nums">{p.code}</span><span className="font-medium">{p.name}</span><span className="text-muted sm:text-right">{d[p.form]}</span></li>)}
              </ul>
            </section>
          );
        }) : <p>{d.noPrograms}</p>}
        <Link href={href(l, '/qabul-20262027')} className="btn-main">{d.admission}</Link>
      </div>
    </>
  );
}
