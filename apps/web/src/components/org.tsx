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
  return <ul className="mt-1">{list.map((u) => <li key={u.slug}><Link href={href(l, u.url ?? `/${u.slug}`)} className="row-link -mx-3 min-h-11 py-2 leading-snug font-medium">{u.title}<ArrowRight size={16} aria-hidden className="go" /></Link></li>)}</ul>;
}
const Head = ({ m }: { m: Man }) => <div className="flex min-h-36 items-stretch"><Face src={m.photo} name={m.name} sizes="140px" className="w-30 saroy:arch saroy:mt-5 saroy:ml-5 saroy:h-28 saroy:w-23 ovoz:mt-5 ovoz:ml-5 ovoz:size-24 ovoz:rounded-full" /><div className="min-w-0 self-center p-4 leading-snug"><p className="text-lg leading-[1.15] title">{m.name}</p><p className="mt-1.5 text-sm text-ink/75">{m.role}</p></div></div>;

/** Universitet tuzilmasi: rektor, prorektorlar va bo'limlari, pastda fakultetlar */
export async function Org({ l, d }: { l: Locale; d: Dict }) {
  const t = pageText(l).org, [all, uz, own, faculties] = await Promise.all([tree(l), api<Page>('/pages/rektorat', 'uz'), api<Page>('/pages/rektorat', l), api<Faculty[]>('/faculties', l)]);
  const by = (slugs: string[]) => slugs.flatMap((s) => all.find((n) => n.slug === s) ?? []), rector = own.staff[0], root = all.find((n) => n.slug === 'boelimlar');
  const wings = WINGS.map((w) => ({ m: own.staff[uz.staff.findIndex((s) => w.who.test(s.role) && /prorektor$/i.test(s.role))], units: by(w.units) })).filter((w) => w.m && w.units.length);
  const known = new Set([...WINGS.flatMap((w) => w.units), ...DIRECT]), rest = all.filter((n) => root && n.parentId === root.id && !known.has(n.slug));
  return (
    <section className="@container">
      <p className="mb-7 text-muted">{t.hint}</p>
      <div className="on-dark grid r-panel bg-pine text-white @min-[52rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        {rector && <div className="flex flex-col"><Face src={rector.photo} name={rector.name} sizes="(min-width: 832px) 38vw, 100vw" className="aspect-[5/4] w-full object-[50%_15%]!" /><div className="p-6 leading-snug @min-[52rem]:p-8"><p className="text-3xl leading-[1.05] disp"><Link href={href(l, '/rektorat')} className="qlink hover:text-mint">{rector.name}</Link></p><p className="mt-2 text-lg text-white/85">{rector.role}</p></div></div>}
        <div className="self-center p-6 @min-[52rem]:p-10"><h2 className="text-3xl leading-tight text-mint">{t.rector}</h2><ul className="mt-5 grid gap-x-10 text-lg sm:grid-cols-2">{by(DIRECT).map((u) => <li key={u.slug}><Link href={href(l, u.url ?? `/${u.slug}`)} className="qlink block border-t border-white/25 py-3 leading-snug hover:text-mint">{u.title}</Link></li>)}</ul></div>
      </div>
      <ul className="wall hues mt-[var(--gap)] @min-[44rem]:grid-cols-2 @min-[68rem]:grid-cols-3">{wings.map((w) => <li key={w.m!.name} className="bg-[var(--hue)]"><Head m={w.m!} /><div className="px-5 pb-5"><Units list={w.units} l={l} /></div></li>)}
        {rest.length > 0 && <li className="bg-[var(--hue)] p-5"><h2 className="pt-2 text-2xl leading-tight">{t.other}</h2><Units list={rest} l={l} /></li>}
      </ul>
      <h2 className="h-sec mt-14 mb-6">{t.faculties}</h2>
      <ul className="wall grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))]">
        {faculties.filter((f) => !f.office).map((f) => <li key={f.slug}><Link href={href(l, `/faculty/${f.slug}`)} className="card-link group flex h-full min-h-20 items-stretch"><Badge to="/fakultet" kind="people" className="koshin:w-16 koshin:bg-line/60 saroy:my-3 saroy:ml-3 saroy:size-13 ovoz:my-3 ovoz:ml-3 ovoz:size-14" /><span className="min-w-0 flex-1 self-center p-4 leading-snug"><span className="font-bold">{f.name}</span>{f.chairs.length > 0 && <span className="block text-sm text-muted">{f.chairs.length}{l === 'cn' ? '' : ' '}{plural(l, f.chairs.length, d.units.chairs)}</span>}</span></Link></li>)}
      </ul>
    </section>
  );
}
