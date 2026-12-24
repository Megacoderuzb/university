import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Finder } from '@/components/finder';
import { PostCard } from '@/components/ui';
import { api, loc, pickPages, site, tree, type Faculty, type LP, type PostList, type Program } from '@/lib/api';
import { date, dict, href } from '@/lib/i18n';

export default async function Home({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  const [s, programs, news, ann, faculties, all] = await Promise.all([
    site(l), api<Program[]>('/programs', l), api<PostList>('/posts', l, { kind: 'news', size: 5 }),
    api<PostList>('/posts', l, { kind: 'announcement', size: 6 }), api<Faculty[]>('/faculties', l), tree(l),
  ]);
  const st = s.settings.stats;
  const svc = (...keys: string[]) => keys.flatMap((k) => { const x = s.settings.services.find((y) => y.key === k); return x ? [{ title: d.svc[k] ?? x.name, to: x.url }] : []; });
  const audiences = [
    { title: d.forApplicants, items: [...pickPages(all, ['qabul-20262027', 'bakalavriat', 'magistratura', 'toelov-kontrakt-miqdori'])] },
    { title: d.forStudents, items: [...svc('student'), ...pickPages(all, ['stipendiyalar', 'axborot-resurs-markazi']), ...svc('career')] },
    { title: d.forStaff, items: [...svc('hemis', 'kpi', 'mail'), ...pickPages(all, ['meyoriy-hujjatlar'])] },
    { title: d.forIntl, items: pickPages(all, ['xalqaro-talabalar-va-oeqituvcilar-ucun', 'xorijiy-talabalar-uchun-qabul-shartlari', 'qoesma-talim-dasturlari', 'toskent-haqida']) },
  ];
  const science = pickPages(all, ['ilmiy-tadqiqot-faoliyati', 'lmiy-jurnallar', 'konferensiya-malumotlari', 'ilmiy-kengash', 'xalqaro-akkreditatsiya', 'xalqaro-reytinglar-bilan-ishlash-bolimi']);
  const [lead, ...rest] = news.items;
  const more = 'tlink inline-flex min-h-11 items-center gap-1.5';
  const num = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
  return (
    <>
      <section className="on-dark relative isolate flex min-h-[min(74vh,42rem)] items-end bg-pine-deep text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/campus-1200.webp" srcSet="/campus-640.webp 640w, /campus-1200.webp 1200w, /campus-2400.webp 2400w" sizes="max(100vw, 150vh)" alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-[50%_40%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-pine-deep/95 via-pine-deep/55 to-pine-deep/5" />
        <div className="wrap pt-48 pb-12 lg:pb-16">
          <h1 className="max-w-[20ch] text-[clamp(2rem,4.6vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.02em]">{d.uni}</h1>
          <p className="mt-4 max-w-[52ch] text-lg text-white/90 lg:text-xl">{d.heroSub}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={href(l, '/qabul-20262027')} className="btn bg-white text-pine-deep hover:bg-mint">{d.admission}</Link>
            <Link href={href(l, '/dasturlar')} className="btn border border-white/60 hover:border-white hover:bg-white/15">{d.programs}</Link>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="wrap grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
          {audiences.map((a) => (
            <div key={a.title} className="border-line py-8 not-last:border-b sm:border-b-0">
              <h2 className="text-lg leading-snug font-semibold lg:min-h-[2lh]">{a.title}</h2>
              <ul className="mt-2">{a.items.map((i) => <li key={i.to}><Link href={href(l, i.to)} className="row-link -mx-3 min-h-11 py-2 leading-snug">{i.title}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap grid gap-x-14 gap-y-12 pt-16 lg:grid-cols-[1fr_21rem] lg:pt-24">
        <div className="min-w-0">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6"><h2 className="h-sec">{d.news}</h2><Link href={href(l, '/yangiliklar')} className={more}>{d.allNews}<ArrowRight size={17} aria-hidden className="go" /></Link></div>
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
                <Link href={href(l, `/news/${p.slug}`)} className="qlink mt-1 block leading-snug font-medium break-words hover:text-link">{p.title}</Link></li>
            ))}
          </ul> : <p className="text-muted">{d.noPosts}</p>}
          <Link href={href(l, '/yangiliklar?kind=announcement')} className={`${more} mt-3`}>{d.allAnn}<ArrowRight size={17} aria-hidden className="go" /></Link>
        </aside>
      </section>

      <Finder l={l} d={d} programs={programs} />

      <section className="wrap grid items-center gap-x-14 gap-y-10 pt-20 lg:grid-cols-2 lg:pt-28">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/kirish-1200.webp" srcSet="/kirish-640.webp 640w, /kirish-1200.webp 1200w" sizes="(min-width: 1024px) 600px, 100vw" alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
        <div>
          <h2 className="h-sec">{d.research}</h2>
          <dl className="mt-6 grid grid-cols-2 gap-x-8 border-y border-line py-5">
            <div className="flex flex-col-reverse justify-end"><dt className="mt-1 text-muted">{d.linguistics}</dt><dd className="font-display text-3xl font-semibold tabular-nums">201–250</dd></div>
            <div className="flex flex-col-reverse justify-end"><dt className="mt-1 text-muted">{d.modernLangs}</dt><dd className="font-display text-3xl font-semibold tabular-nums">301–350</dd></div>
          </dl>
          <p className="mt-3 text-sm text-muted">{d.qsText}</p>
          <ul className="mt-5">{science.map((i) => <li key={i.to}><Link href={href(l, i.to)} className="row-link -mx-3 min-h-11 py-2 leading-snug font-medium">{i.title}<ArrowRight size={17} aria-hidden className="go" /></Link></li>)}</ul>
        </div>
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
            <Link href={href(l, '/universitet-haqida')} className={`${more} mt-5`}>{d.about}<ArrowRight size={17} aria-hidden className="go" /></Link>
          </div>
          <div>
            <h2 className="h-sec mb-4">{d.faculties}</h2>
            <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
              {faculties.map((f) => (
                <li key={f.slug} className="border-b border-line"><Link href={href(l, `/faculty/${f.slug}`)} className="row-link -mx-3 min-h-16 py-3">
                  <span className="leading-snug font-medium">{f.name}</span>{f.chairs.length > 0 && <span className="shrink-0 text-sm text-muted">{f.chairs.length} {d.chairsN}</span>}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap pt-16 lg:pt-24">
        <h2 className="h-sec mb-6">{d.services}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {s.settings.services.map((x) => (
            <li key={x.key}><a href={x.url} className="card-link flex h-full items-center justify-between gap-4 px-5 py-4">
              <span><span className="block font-medium">{d.svc[x.key] ?? x.name}</span><span className="text-sm text-muted">{new URL(x.url).host}</span></span><ArrowRight size={19} aria-hidden className="go" /></a></li>
          ))}
        </ul>
      </section>

    </>
  );
}
