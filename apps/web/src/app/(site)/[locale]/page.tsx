import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Finder } from '@/components/finder';
import { PostCard } from '@/components/ui';
import { api, loc, site, type Faculty, type LP, type PostList, type Program } from '@/lib/api';
import { date, dict, href } from '@/lib/i18n';

export default async function Home({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  const [s, programs, news, ann, faculties] = await Promise.all([
    site(l), api<Program[]>('/programs', l), api<PostList>('/posts', l, { kind: 'news', size: 5 }),
    api<PostList>('/posts', l, { kind: 'announcement', size: 6 }), api<Faculty[]>('/faculties', l),
  ]);
  const st = s.settings.stats, sdg = s.menu.find((m) => m.key === 'sdg');
  const [lead, ...rest] = news.items;
  const more = 'tlink inline-flex min-h-11 items-center gap-1.5';
  const num = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
  return (
    <>
      <Finder l={l} d={d} programs={programs} />

      <section className="wrap grid gap-x-14 gap-y-12 pt-16 lg:grid-cols-[1fr_21rem] lg:pt-24">
        <div className="min-w-0">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6"><h2 className="h-sec">{d.news}</h2><Link href={href(l, '/yangiliklar')} className={more}>{d.allNews}<ArrowRight size={17} aria-hidden /></Link></div>
          {lead ? (
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              <div className="sm:col-span-2 [&>article]:lg:grid [&>article]:lg:grid-cols-[1.35fr_1fr] [&>article]:lg:content-start [&>article]:lg:gap-x-8 [&>article>div]:lg:row-span-4"><PostCard p={lead} l={l} lead /></div>
              {rest.map((p) => <PostCard key={p.slug} p={p} l={l} />)}
            </div>
          ) : <p className="text-muted">{d.noPosts}</p>}
        </div>
        <aside>
          <h2 className="h-sec mb-5">{d.announcements}</h2>
          {ann.items.length ? <ul className="divide-y divide-line border-y border-line">
            {ann.items.map((p) => (
              <li key={p.slug} className="py-4"><time dateTime={p.publishedAt} className="text-sm text-muted">{date(l, p.publishedAt)}</time>
                <Link href={href(l, `/news/${p.slug}`)} className="mt-1 block leading-snug font-medium break-words hover:text-link">{p.title}</Link></li>
            ))}
          </ul> : <p className="text-muted">{d.noPosts}</p>}
          <Link href={href(l, '/yangiliklar?kind=announcement')} className={`${more} mt-3`}>{d.allAnn}<ArrowRight size={17} aria-hidden /></Link>
        </aside>
      </section>

      <section className="mt-20 bg-mist py-16 lg:mt-28 lg:py-20">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 className="h-sec">{d.about}</h2>
            <p className="mt-4 max-w-[52ch] leading-relaxed">{d.aboutText}</p>
            <ul className="mt-6 space-y-1.5 text-lg">
              <li><strong className="font-semibold">{num(st.students)}</strong> {d.stStudents}</li>
              <li><strong className="font-semibold">{st.partners}</strong> {d.stPartners}</li>
              <li><strong className="font-semibold">{num(st.staff)}</strong> {d.stStaff}</li>
            </ul>
            <Link href={href(l, '/universitet-haqida')} className={`${more} mt-5`}>{d.about}<ArrowRight size={17} aria-hidden /></Link>
          </div>
          <div>
            <h2 className="h-sec mb-4">{d.faculties}</h2>
            <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
              {faculties.map((f) => (
                <li key={f.slug} className="border-b border-line"><Link href={href(l, `/faculty/${f.slug}`)} className="group flex min-h-16 items-center justify-between gap-4 py-3">
                  <span className="leading-snug font-medium group-hover:text-link">{f.name}</span>{f.chairs.length > 0 && <span className="shrink-0 text-sm text-muted">{f.chairs.length} {d.chairsN}</span>}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap pt-16 lg:pt-24">
        <h2 className="h-sec mb-6">{d.services}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {s.settings.services.map((x) => (
            <li key={x.key}><a href={x.url} className="group flex h-full items-center justify-between gap-4 rounded-lg border border-line px-5 py-4 hover:border-link">
              <span><span className="block font-medium group-hover:text-link">{d.svc[x.key] ?? x.name}</span><span className="text-sm text-muted">{new URL(x.url).host}</span></span><ArrowRight size={19} aria-hidden className="shrink-0 text-link" /></a></li>
          ))}
        </ul>
      </section>

      {sdg && (
        <section className="wrap pt-16 lg:pt-24">
          <h2 className="h-sec mb-6">{d.sdg}</h2>
          <ul className="gap-10 sm:columns-2 lg:columns-3">{sdg.items.map((i) => <li key={i.slug} className="break-inside-avoid"><Link href={href(l, i.url ?? `/${i.slug}`)} className="block border-b border-line py-2.5 leading-snug hover:text-link">{i.title}</Link></li>)}</ul>
        </section>
      )}
    </>
  );
}
