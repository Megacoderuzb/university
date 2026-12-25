'use client';
import Link from 'next/link';
import { Rows } from '@/components/admin/form';
import { Notice, useMe, when } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

type Stats = { posts: number; drafts: number; pages: number; people: number; faculties: number; chairs: number; programs: number; media: number; latest: { id: number; title: T4; status: string; publishedAt: string }[] };
export default function AdminHome() {
  const { me } = useMe(), edit = me.role !== 'reception', reads = me.role !== 'editor';
  const { data: s, error } = useData<Stats>(edit ? '/admin/stats' : null), a = useData<{ open: number; overdue: number }>(reads ? '/admin/appeals/counts' : null).data;
  const cards: [string, string, number, string?][] = [
    ...(s ? [['Yangiliklar', 'yangiliklar', s.posts, s.drafts ? `${s.drafts} ta qoralama` : undefined], ['Sahifalar', 'sahifalar', s.pages], ['Xodimlar', 'xodimlar', s.people], ['Fakultetlar', 'fakultetlar', s.faculties], ['Kafedralar', 'kafedralar', s.chairs], ['Ta’lim dasturlari', 'dasturlar', s.programs], ['Fayllar', 'fayllar', s.media]] as [string, string, number, string?][] : []),
    ...(a ? [['Oçiq murojaatlar', 'murojaatlar', a.open, a.overdue ? `${a.overdue} tasining muddati ötgan` : undefined] as [string, string, number, string?]] : []),
  ];
  return (
    <div className="space-y-10">
      <div><h1 className="text-3xl font-semibold">Boş sahifa</h1><p className="mt-1 text-muted">{me.fullName}</p></div>
      <Notice text={error} />
      {edit && <div className="flex flex-wrap gap-3"><Link className="btn-main" href="/admin/yangiliklar/yangi">Yangilik qöşiş</Link><Link className="btn-line" href="/admin/xodimlar/yangi">Xodim qöşiş</Link><Link className="btn-line" href="/admin/sahifalar/yangi">Sahifa qöşiş</Link></div>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-4">{cards.map(([name, to, n, note]) => <li key={to}><Link href={`/admin/${to}`} className="card-link block h-full p-5"><span className="block font-display text-3xl font-semibold tabular-nums">{n}</span><span className="mt-1 block font-medium">{name}</span>{note && <span className="block text-sm text-muted">{note}</span>}</Link></li>)}</ul>
      {s && <section><h2 className="mb-3 text-xl font-semibold">Oxirgi özgargan xabarlar</h2><Rows none="Hozirça xabar yöq." items={s.latest.map((p) => ({ key: p.id, to: `/admin/yangiliklar/${p.id}`, main: p.title.uz, cells: [p.status === 'draft' ? 'qoralama' : 'saytda', when(p.publishedAt)] }))} /></section>}
    </div>
  );
}
