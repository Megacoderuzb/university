import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Body, DocList, PageHead, Photo } from '@/components/ui';
import { api, loc, site, type LP, type Page } from '@/lib/api';
import { date, dict, href } from '@/lib/i18n';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => {
  const { locale, slug } = await params, l = loc(locale);
  if (!/^[\w-]+$/.test(slug)) notFound();
  const p = await api<Page | { redirect: string; permanent: boolean }>(`/pages/${slug}`, l);
  if ('redirect' in p) {
    if (p.permanent) permanentRedirect(href(l, p.redirect));
    redirect(href(l, p.redirect));
  }
  return { l, p };
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await load(params);
  return { title: p.title };
}

export default async function ContentPage({ params }: P) {
  const { l, p } = await load(params);
  const d = dict(l), section = (await site(l)).menu.find((m) => [m, ...m.groups].some((g) => g.key === p.sectionKey));
  // Yon ro'yxat: ichki sahifada qo'shni sahifalar, menyudagi sahifada shu guruhning o'zi
  const up = p.trail.at(-1), group = section && [section, ...section.groups].find((g) => g.key === p.sectionKey);
  const side = up ? { title: up.title, to: `/${up.slug}`, items: p.siblings } : group && { title: group.title, to: '', items: group.items };
  const aside = side && side.items.length > 1 ? side : null;
  const empty = !p.body && !p.documents.length && !p.staff.length && !p.children.length;
  return (
    <>
      <PageHead l={l} d={d} title={p.title} crumbs={[...(section && !section.hidden ? [{ name: section.title }] : []), ...p.trail.map((x) => ({ name: x.title, to: `/${x.slug}` })), { name: p.title }]} />
      <div className={`wrap grid gap-x-14 gap-y-14 pt-10 lg:pt-14 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_min(17rem,30%)]' : ''}`}>
        <div className="min-w-0">
          {empty && <p className="text-muted">{d.empty}</p>}
          {p.staff.length > 0 && (
            <ul className="mb-12 grid gap-x-10 gap-y-8 md:grid-cols-2">
              {p.staff.map((s, i) => (
                <li key={i} className="flex gap-5">
                  <Photo src={s.photo} big={p.staff.length < 12} />
                  <div className="min-w-0">
                    <h2 className="font-sans leading-snug font-semibold">{s.name}</h2>
                    <p className="mt-1 text-sm">{s.role}</p>
                    {s.note && <p className="mt-2 text-sm text-muted [overflow-wrap:anywhere]">{s.note}</p>}
                    {s.href && s.href !== `/${p.slug}` && <Link href={href(l, s.href)} aria-label={`${d.open}: ${s.role || s.name}`} className="tlink mt-2 inline-block text-sm">{d.open}</Link>}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {p.children.length > 0 && (
            <nav aria-label={d.subpages} className="mb-12 max-w-[70ch]">
              <ul className="divide-y divide-line border-y border-line">
                {p.children.map((c) => <li key={c.slug}><Link href={href(l, c.url ?? `/${c.slug}`)} className="row-link -mx-3 min-h-13 py-3 font-medium">{c.title}<ChevronRight size={18} aria-hidden className="go" /></Link></li>)}
              </ul>
            </nav>
          )}
          <Body html={p.body} l={l} d={d} untranslated={p.untranslated} />
          <DocList docs={p.documents} d={d} />
          <p className="mt-12 text-sm text-muted">{d.updated}: {date(l, p.updatedAt)}</p>
        </div>
        {aside && (
          <nav aria-label={aside.title} className="no-print self-start lg:sticky lg:top-26">
            <h2 className="mb-3 font-sans leading-snug font-semibold">{aside.to ? <Link href={href(l, aside.to)} className="qlink hover:text-link">{aside.title}</Link> : aside.title}</h2>
            <ul className="border-l border-line text-[0.95rem]">
              {aside.items.map((i) => {
                const on = i.slug === p.slug;
                return <li key={i.slug}><Link href={href(l, i.url ?? `/${i.slug}`)} aria-current={on ? 'page' : undefined} className={`-ml-px block rounded-r-md border-l-2 py-2 pr-2 pl-4 leading-snug transition-colors duration-150 ${on ? 'border-link font-semibold text-link' : 'border-transparent hover:border-link/40 hover:bg-tint hover:text-link active:bg-press'}`}>{i.title}</Link></li>;
              })}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
