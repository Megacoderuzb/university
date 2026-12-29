'use client';
import { Head, RowTools, Text } from '@/components/admin/form';
import { PagesPick, type PageOption } from '@/components/admin/pages-pick';
import { at, Card, useSettings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import { useData } from '@/lib/admin';
import { DICTS } from '@/lib/i18n';

const OWN: PageOption[] = [['aloqa', DICTS.uz.contact], ['murojaat', DICTS.uz.appeal], ['staff', DICTS.uz.staffT], ['dasturlar', DICTS.uz.programs], ['yangiliklar', DICTS.uz.news], ['fakultetlar-va-kafedralar', DICTS.uz.facultiesAll]].map(([slug, uz], i) => ({ id: -1 - i, slug: slug!, title: { uz } }));

export default function HintsPage() {
  const store = useSettings(), pages = useData<PageOption[]>('/admin/pages/options').data ?? [], { s } = store;
  if (!s) return <Notice text={store.error} />;
  const all = s.hints, set = (l: typeof all) => store.set('hints', l), options = [...OWN.filter((o) => !pages.some((p) => p.slug === o.slug)), ...pages];
  return (
    <div>
      <Head title="Qidiruv sözlari" view="/qidiruv?q=kutubxona" />
      <Card store={store} k="hints" bar hint="Odam şu sözlardan birini yozsa, tanlangan sahifalar natijalarning eng boşida çiqadi. Kirillça yozuvi ham, bitta harfi xato yozilgani ham özi topiladi, ularni qöşiş şart emas.">
        <div className="space-y-5">{all.map((h, i) => (
          <section key={i} data-row className="space-y-4 rounded-lg bg-paper p-5"><div className="flex flex-wrap items-center gap-x-3"><h2 className="min-w-0 flex-[1_1_9rem] truncate font-semibold">{h.words.split(',')[0]?.trim() || 'Yangi qator'}</h2><span className="ml-auto"><RowTools list={all} i={i} name="Qator" set={set} /></span></div>
            <Text label="Sözlar, vergul bilan" value={h.words} maxLength={500} onChange={(words) => set(at(all, i, { words }))} />
            <PagesPick label="Çiqadigan sahifalar" options={options} value={h.pages} onChange={(v) => set(at(all, i, { pages: v }))} /></section>))}
          <button type="button" className="btn-line" onClick={() => set([...all, { words: '', pages: [] }])}>Qator qöşiş</button></div>
      </Card>
    </div>
  );
}
