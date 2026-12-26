import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { api, tree, type Faculty, type Node, type Page } from '@/lib/api';
import { href, plural, type Dict, type Locale } from '@/lib/i18n';
import { pageText } from '@/lib/page-text';
import { Badge } from './subpages';
import { Face } from './ui';

/** Prorektorlar va ularga bo'ysunuvchi bo'limlar: tasdiqlangan tuzilma (17526617997056.pdf) bo'yicha. `who`: rektorat sahifasidagi o'zbekcha lavozim */
const WINGS: { who: RegExp; units: string[] }[] = [
  { who: /^yoşlar/i, units: ['manaviyat-va-marifat-bolimi'] },
  { who: /^öquv iş/i, units: ['oquv-uslubiy-boshqarma', 'magistratura-bolimi', 'raqamli-talim-texnologiyalari-markazi', 'axborot-resurs-markazi', 'ofis-registratori-xizmatlari-bolimi'] },
  { who: /^ilmiy/i, units: ['ilmiy-tadqiqotlar-innovatsiyalar-va-ilmiy-pedagogik-kadrlar-tayyorlash-bolimi', 'ilmiy-innavotsion-ishlanmalarni-tijoratlashtirish-bolimi', 'iqtidorli-talabalarning-ilmiy-tadqiqot-faoliyatini-tashkil-etish'] },
  { who: /^xalqaro/i, units: ['xalqaro-aloqalar-bolimi', 'xalqaro-reytinglar-bilan-ishlash-bolimi', 'qoshma-talim-dasturlarini-muvofiqlashtirish-bolimi'] },
  { who: /^moliya/i, units: ['reja-moliya-bolimi', 'buxgalteriya-bolimi', 'ozbekiston-davlat-jahon-tillari-universiteti-ishlar-boshqarmasi'] },
];
const DIRECT = ['ozbekiston-davlat-jahon-tillari-universiteti-kengashi', 'inson-resurslarini-boshqarish-bolimi', 'talim-sifatini-nazorat-qilish-bolimi', 'pedagog-kadrlarini-qayta-tayyorlash-va-malakasini-oshirish-tarmoq-markazi', 'kasaba-uyushmasi-qomitasi', 'matbuot-xizmati', 'devonxona', 'korrupsiyaga-qarshi-kurashish'];

type Man = Page['staff'][number];
function Units({ list, l }: { list: Node[]; l: Locale }) {
  return <ul className="mt-4 space-y-1">{list.map((u) => <li key={u.slug}><Link href={href(l, u.url ?? `/${u.slug}`)} className="row-link -mx-3 min-h-11 py-2 leading-snug">{u.title}<ArrowRight size={16} aria-hidden className="go" /></Link></li>)}</ul>;
}
const Head = ({ m, size }: { m: Man; size: string }) => <div className="flex items-center gap-4"><Face src={m.photo} name={m.name} className={size} /><div className="leading-snug"><p className="font-semibold">{m.name}</p><p className="mt-1 text-sm text-muted">{m.role}</p></div></div>;

/** Universitet tuzilmasi: rektor, prorektorlar va bo'limlari, pastda fakultetlar */
export async function Org({ l, d }: { l: Locale; d: Dict }) {
  const t = pageText(l).org, [all, uz, own, faculties] = await Promise.all([tree(l), api<Page>('/pages/rektorat', 'uz'), api<Page>('/pages/rektorat', l), api<Faculty[]>('/faculties', l)]);
  const by = (slugs: string[]) => slugs.flatMap((s) => all.find((n) => n.slug === s) ?? []), rector = own.staff[0], root = all.find((n) => n.slug === 'boelimlar');
  const wings = WINGS.map((w) => ({ m: own.staff[uz.staff.findIndex((s) => w.who.test(s.role) && /prorektor$/i.test(s.role))], units: by(w.units) })).filter((w) => w.m && w.units.length);
  const known = new Set([...WINGS.flatMap((w) => w.units), ...DIRECT]), rest = all.filter((n) => root && n.parentId === root.id && !known.has(n.slug));
  return (
    <section className="@container">
      <p className="mb-7 text-muted">{t.hint}</p>
      <div className="grid gap-x-10 gap-y-7 rounded-2xl bg-pine p-6 text-white on-dark @min-[52rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @min-[52rem]:p-9">
        {rector && <div className="flex items-center gap-5 @min-[52rem]:flex-col @min-[52rem]:items-start"><Face src={rector.photo} name={rector.name} sizes="160px" className="size-24 @min-[52rem]:size-40" /><div className="leading-snug"><p className="font-display text-2xl leading-tight"><Link href={href(l, '/rektorat')} className="qlink hover:text-mint">{rector.name}</Link></p><p className="mt-1.5 text-white/80">{rector.role}</p></div></div>}
        <div><h2 className="font-sans text-sm font-semibold text-mint">{t.rector}</h2><ul className="mt-3 grid gap-x-8 sm:grid-cols-2">{by(DIRECT).map((u) => <li key={u.slug}><Link href={href(l, u.url ?? `/${u.slug}`)} className="qlink block py-2 leading-snug hover:text-mint">{u.title}</Link></li>)}</ul></div>
      </div>
      <div aria-hidden className="mx-auto h-9 w-px bg-line" />
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4">{wings.map((w) => <li key={w.m!.name} className="rounded-2xl border border-line border-t-4 border-t-link p-5 sm:p-6"><Head m={w.m!} size="size-16" /><Units list={w.units} l={l} /></li>)}</ul>
      {rest.length > 0 && <div className="mt-4 rounded-2xl bg-mist p-5 sm:p-6"><h2 className="font-sans font-semibold">{t.other}</h2><ul className="mt-2 grid gap-x-10 sm:grid-cols-2">{rest.map((u) => <li key={u.slug}><Link href={href(l, u.url ?? `/${u.slug}`)} className="qlink block py-2 leading-snug hover:text-link">{u.title}</Link></li>)}</ul></div>}
      <h2 className="h-sec mt-14 mb-6">{t.faculties}</h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3.5">
        {faculties.filter((f) => !f.office).map((f) => <li key={f.slug}><Link href={href(l, `/faculty/${f.slug}`)} className="card-link group flex h-full items-center gap-4 rounded-xl p-4"><Badge to="/fakultet" kind="people" className="size-11" /><span className="min-w-0 flex-1 leading-snug"><span className="font-medium">{f.name}</span>{f.chairs.length > 0 && <span className="block text-sm text-muted">{f.chairs.length}{l === 'cn' ? '' : ' '}{plural(l, f.chairs.length, d.units.chairs)}</span>}</span></Link></li>)}
      </ul>
    </section>
  );
}
