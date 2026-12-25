'use client';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Draft, Rows, Thumb } from '@/components/admin/form';
import { Notice, useMe, when } from '@/components/admin/shell';
import { useData, type T4 } from '@/lib/admin';

type Stats = { posts: number; drafts: number; pages: number; people: number; faculties: number; chairs: number; programs: number; media: number; latest: { id: number; title: T4; status: string; publishedAt: string; cover: string | null }[] };
const COUNTS = [['posts', 'Yangiliklar', 'yangiliklar'], ['pages', 'Sahifalar', 'sahifalar'], ['people', 'Xodimlar', 'xodimlar'], ['faculties', 'Fakultetlar', 'fakultetlar'], ['chairs', 'Kafedralar', 'kafedralar'], ['programs', 'Ta’lim dasturlari', 'dasturlar'], ['media', 'Fayllar', 'fayllar']] as const;

/** Birinchi bo'lib e'tibor talab qiladigan ishlar turadi: muddati o'tgan murojaatlar, chop etilmagan qoralamalar */
export default function AdminHome() {
  const { me } = useMe(), edit = me.role !== 'reception', reads = me.role !== 'editor';
  const { data: s, error } = useData<Stats>(edit ? '/admin/stats' : null), a = useData<{ open: number; overdue: number }>(reads ? '/admin/appeals/counts' : null).data;
  const todo = [
    ...(a ? [{ to: '/admin/murojaatlar', n: a.open, name: 'oçiq murojaat', note: a.overdue ? `${a.overdue} tasining muddati ötgan` : a.open ? 'Hammasi muddatida' : 'Javob kutayotgan murojaat yöq', late: a.overdue > 0 }] : []),
    ...(s ? [{ to: '/admin/yangiliklar?status=draft', n: s.drafts, name: 'qoralama xabar', note: s.drafts ? 'Çop etilişini kutmoqda' : 'Hamma xabar saytda', late: false }] : []),
  ];
  return (
    <div className="max-w-6xl space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-semibold">Boş sahifa</h1>
        {edit && <div className="flex flex-wrap gap-2">{[['yangiliklar', 'Yangilik'], ['sahifalar', 'Sahifa'], ['xodimlar', 'Xodim']].map(([to, name], i) => <Link key={to} className={i ? 'btn-line' : 'btn-main'} href={`/admin/${to}/yangi`}><Plus size={18} aria-hidden />{name}</Link>)}</div>}</div>
      <Notice text={error} />
      <ul className="grid gap-4 sm:grid-cols-2">{todo.map((x) => <li key={x.to}><Link href={x.to} className={`card-link flex h-full items-center gap-5 p-6 ${x.late ? 'border-[#a3231f]' : ''}`}><span className="font-display text-5xl leading-none tabular-nums">{x.n}</span><span><span className="block text-lg leading-snug font-semibold">{x.name}</span><span className={x.late ? 'font-medium text-[#a3231f]' : 'text-muted'}>{x.note}</span></span></Link></li>)}</ul>
      {s && (
        <div className="grid items-start gap-x-8 gap-y-10 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <section><h2 className="mb-3 text-xl font-semibold">Oxirgi özgargan xabarlar</h2><Rows none="Hozirça xabar yöq." items={s.latest.map((p) => ({ key: p.id, to: `/admin/yangiliklar/${p.id}`, main: <><Thumb src={p.cover} /><span className="leading-snug">{p.title.uz} {p.status === 'draft' && <Draft />}</span></>, cells: [when(p.publishedAt)] }))} /></section>
          <section><h2 className="mb-3 text-xl font-semibold">Saytda bor</h2><ul className="divide-y divide-line rounded-lg bg-paper px-2 py-1">{COUNTS.map(([k, name, to]) => <li key={k}><Link href={`/admin/${to}`} className="row-link min-h-11">{name}<span className="tabular-nums text-muted">{s[k]}</span></Link></li>)}</ul></section>
        </div>
      )}
    </div>
  );
}
