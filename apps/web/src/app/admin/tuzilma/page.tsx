'use client';
import Link from 'next/link';
import { Head, RowTools, Select, Text4 } from '@/components/admin/form';
import { PagesPick, type PageOption } from '@/components/admin/pages-pick';
import { at, Card, useSettings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';
import { simple } from '@/lib/find';

type Leader = { name: string; role: string };
/** Rektorat sahifasidagi rahbarni lavozimidan tanlash. `match` lavozimning boshi bilan solishtiriladi (lib/leaders.ts) */
function Who({ leaders, value, onChange, empty }: { leaders: Leader[]; value: string; onChange: (v: string) => void; empty?: string }) {
  const now = value ? leaders.find((x) => simple(x.role).startsWith(simple(value))) : undefined;
  return <Select label="Rektorat sahifasidagi rahbar" empty={empty ?? 'Tanlang'} value={now?.role ?? value} options={[...(value && !now ? [[value, `${value} (rektorat sahifasida topilmadi)`] as const] : []), ...leaders.map((x) => [x.role, `${x.role}: ${x.name}`] as const)]} onChange={(v) => onChange(v.slice(0, 200))} />;
}

export default function OrgPage() {
  const store = useSettings(), pages = useData<PageOption[]>('/admin/pages/options').data ?? [], leaders = useData<{ staff: Leader[] }>('/pages/rektorat?lang=uz').data?.staff ?? [], { s } = store;
  if (!s) return <Notice text={store.error} />;
  const { org, addressees } = s, wing = (i: number, x: Partial<(typeof org.wings)[number]>) => store.set('org', { ...org, wings: at(org.wings, i, x) }), to = (i: number, x: Partial<(typeof addressees)[number]>) => store.set('addressees', at(addressees, i, x));
  const rektorat = pages.find((p) => p.slug === 'rektorat');
  const lead = (match: string) => leaders.find((x) => match && simple(x.role).startsWith(simple(match)))?.name;
  return (
    <div className="max-w-4xl space-y-6">
      <Head title="Tuzilma" view="/tuzilma" />
      <p className="max-w-[70ch] text-muted">Rahbarlarning ismi, surati va lavozimi {rektorat ? <Link href={`/admin/sahifalar/${rektorat.id}`} className="tlink">“Rektorat” sahifasida</Link> : '“Rektorat” sahifasida'} yoziladi. Bu yerda kim nimaga mas’ul ekani belgilanadi.</p>
      <Card store={store} k="addressees" title="Murojaat kimga yuboriladi" hint="Murojaat şaklida şu tartibda çiqadi.">
        <ul className="space-y-4">{addressees.map((a, i) => <li key={a.key} data-row className="space-y-4 rounded-md border border-line p-4"><div className="flex flex-wrap items-center gap-x-3"><h3 className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-semibold">{a.name.uz || 'Yangi mas’ul'}</h3><span className="ml-auto"><RowTools list={addressees} i={i} name={a.name.uz || 'Mas’ul'} set={(l) => store.set('addressees', l)} /></span></div>
          <Who leaders={leaders} empty="Rektoratda yöq" value={a.match} onChange={(match) => to(i, { match })} /><Text4 label="Lavozimi" value={a.name as T4} onChange={(name) => to(i, { name })} /></li>)}</ul>
        <button type="button" className="btn-line" onClick={() => store.set('addressees', [...addressees, { key: `m${Date.now().toString(36)}`, name: {}, match: '' }])}>Mas’ul qöşiş</button>
      </Card>
      <Card store={store} k="org" title="Bölimlar kimga böysunadi" hint="“Tuzilma” sahifasidagi sxema şu röyxatdan çiziladi. Hammaga qöşilmagan bölimlar “Boşqa bölinmalar”da turadi.">
        <div className="rounded-md border border-line p-4"><PagesPick label="Rektorga bevosita böysunadigan bölimlar" options={pages} value={org.direct} onChange={(direct) => store.set('org', { ...org, direct })} /></div>
        <ul className="space-y-4">{org.wings.map((w, i) => <li key={i} data-row className="space-y-4 rounded-md border border-line p-4"><div className="flex flex-wrap items-center gap-x-3"><h3 className="min-w-0 flex-[1_1_9rem] wrap-anywhere font-semibold">{lead(w.match) ?? (w.match || 'Yangi prorektor')}</h3><span className="ml-auto"><RowTools list={org.wings} i={i} name="Prorektor" set={(wings) => store.set('org', { ...org, wings })} /></span></div>
          <Who leaders={leaders} value={w.match} onChange={(match) => wing(i, { match })} /><PagesPick label="Unga böysunadigan bölimlar" options={pages} value={w.units} onChange={(units) => wing(i, { units })} /></li>)}</ul>
        <button type="button" className="btn-line" onClick={() => store.set('org', { ...org, wings: [...org.wings, { match: '', units: [] }] })}>Prorektor qöşiş</button>
      </Card>
    </div>
  );
}
