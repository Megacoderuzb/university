import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Finder } from '@/components/finder';
import { Services } from '@/components/services';
import { PostCard } from '@/components/ui';
import { api, loc, pickPages, site, tree, type Faculty, type LP, type PostList, type Program } from '@/lib/api';
import { date, dict, href } from '@/lib/i18n';

export default async function Home({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  const [s, programs, news, ann, faculties, all] = await Promise.all([
    site(l), api<Program[]>('/programs', l), api<PostList>('/posts', l, { kind: 'news', size: 4 }),
    api<PostList>('/posts', l, { kind: 'announcement', size: 5 }), api<Faculty[]>('/faculties', l), tree(l),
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
  const num = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
  const facts = [[num(st.students), d.facts.students], [`${num(st.partners)}+`, d.facts.partners], [num(faculties.reduce((n, f) => n + f.chairs.length, 0) || st.chairs), d.facts.chairs], [`${num(st.staff)}+`, d.facts.staff]];
  return (
    <>
      <section data-hello className="on-dark relative isolate flex min-h-[min(84svh,54rem)] items-end overflow-hidden bg-pine-deep text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/campus-1200.webp" srcSet="/campus-640.webp 640w, /campus-1200.webp 1200w, /campus-2400.webp 2400w" sizes="max(100vw, 150vh)" alt="" fetchPriority="high" className="settle absolute inset-0 -z-20 size-full object-cover object-[50%_40%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-pine-deep/95 from-5% via-pine-deep/45 via-45% to-transparent to-80%" />
        <div className="wrap pt-56 pb-10 lg:pb-16">
          <h1 className="max-w-[19ch] text-[clamp(min(2.25rem,11vw),5vw,4.5rem)] leading-[1.04] tracking-[-0.02em]">{d.uni}</h1>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
            <p className="max-w-[46ch] text-lg text-white/90 lg:text-xl">{d.heroSub}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={href(l, '/qabul-20262027')} className="btn bg-white text-pine-deep hover:bg-mint">{d.admission}</Link>
              <Link href={href(l, '/dasturlar')} className="btn border border-white/60 hover:border-white hover:bg-white/15">{d.programs}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap pt-20 text-center lg:pt-32">
        <h2 className="h-big mx-auto max-w-[16ch]">{d.motto}</h2>
        <p className="mx-auto mt-6 max-w-[56ch] text-lg leading-relaxed text-pretty lg:mt-8">{d.aboutText}</p>
        <Link href={href(l, '/universitet-haqida')} className="btn-main mt-8">{d.about}</Link>
        {/* Surat va raqamlar bitta kadr: balandligi ekrandan oshmaydi, matn kattalashsa kadr o'zi cho'ziladi */}
        <div className="rise on-dark @container relative isolate mt-12 flex min-h-[clamp(27rem,74svh,44rem)] items-end overflow-hidden rounded-2xl bg-pine-deep text-white lg:mt-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bino-1200.webp" srcSet="/bino-640.webp 640w, /bino-1200.webp 1200w, /bino-2400.webp 2400w" sizes="(min-width: 1280px) 1216px, max(100vw, 130vh)" alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-[50%_35%]" />
          <dl className="grid w-full gap-y-7 bg-[linear-gradient(to_top,var(--color-pine-deep),color-mix(in_srgb,var(--color-pine-deep)_80%,transparent)_calc(100%-9.5rem),transparent)] px-3 pt-40 pb-8 @min-[19rem]:grid-cols-2 @min-[60rem]:grid-cols-4 @min-[60rem]:px-6 @min-[60rem]:pb-11">
            {facts.map(([n, t]) => (
              <div key={t} className="flex flex-col-reverse justify-end border-white/25 px-3 @min-[19rem]:even:border-l @min-[60rem]:not-first:border-l">
                <dt className="mx-auto mt-2 max-w-[20ch] text-white/90">{t}</dt><dd className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none tabular-nums">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap @container pt-20 lg:pt-28">
        <h2 className="h-sec">{d.infoFor}</h2>
        <div className="mt-8 grid gap-x-10 gap-y-10 @min-[36rem]:grid-cols-2 @min-[66rem]:grid-cols-4">
          {audiences.map((a) => (
            <div key={a.title} className="border-t-2 border-pine pt-4">
              <h3 className="text-lg leading-snug font-semibold @min-[66rem]:min-h-[2lh]">{a.title}</h3>
              <ul className="mt-2">{a.items.map((i) => <li key={i.to}><Link href={href(l, i.to)} className="row-link -mx-3 min-h-11 py-2 leading-snug">{i.title}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 bg-mist py-20 lg:mt-32 lg:py-28">
        <div className="wrap @container"><div className="split">
          <div>
            <h2 className="h-sec">{d.news}</h2>
            <p className="mt-4 max-w-[34ch] text-lg text-muted">{d.newsLead}</p>
            <Link href={href(l, '/yangiliklar')} className="btn-main mt-7">{d.allNews}</Link>
          </div>
          {news.items.length ? <div className="grid gap-5 @min-[36rem]:grid-cols-2">{news.items.map((p) => <div key={p.slug} className="rise grid"><PostCard p={p} l={l} plain /></div>)}</div>
            : <p className="text-muted">{d.noPosts}</p>}
        </div></div>
      </section>

      <section className="wrap @container py-20 lg:py-28"><div className="split">
        <div>
          <h2 className="h-sec">{d.announcements}</h2>
          <Link href={href(l, '/yangiliklar?kind=announcement')} className="btn-line mt-7">{d.allAnn}</Link>
        </div>
        {ann.items.length ? <ul className="divide-y divide-line border-y border-line">
          {ann.items.map((p) => (
            <li key={p.slug} className="group relative grid gap-x-8 gap-y-1 py-6 @min-[40rem]:grid-cols-[9rem_1fr_auto]">
              <time dateTime={p.publishedAt} className="pt-0.5 text-sm text-muted">{date(l, p.publishedAt)}</time>
              <Link href={href(l, `/news/${p.slug}`)} className="line-clamp-3 text-lg leading-snug font-medium break-words transition-colors group-hover:text-link after:absolute after:inset-0">{p.title}</Link>
              <ArrowRight size={20} aria-hidden className="mt-1 hidden text-link transition-transform duration-200 group-hover:translate-x-1 @min-[40rem]:block" />
            </li>
          ))}
        </ul> : <p className="text-muted">{d.noPosts}</p>}
      </div></section>

      <Finder l={l} d={d} programs={programs} />

      <section className="wrap @container pt-20 lg:pt-32"><div className="split">
        <div>
          <h2 className="h-sec">{d.faculties}</h2>
          <p className="mt-4 max-w-[34ch] text-lg text-muted">{d.facultiesLead}</p>
          <Link href={href(l, '/fakultetlar-va-kafedralar')} className="btn-main mt-7">{d.facultiesAll}</Link>
        </div>
        <ul className="grid gap-2.5 @min-[36rem]:grid-cols-2 @min-[36rem]:gap-4">
          {faculties.map((f) => (
            <li key={f.slug}><Link href={href(l, `/faculty/${f.slug}`)} className="on-dark group flex h-full flex-col justify-between gap-3 rounded-xl bg-mist p-5 @min-[36rem]:min-h-36 @min-[36rem]:gap-6 @min-[36rem]:p-6 transition-colors duration-300 hover:bg-pine hover:text-white active:bg-pine-deep active:text-white">
              <span className="font-display text-[1.375rem] leading-tight">{f.name}</span>
              <span className="flex items-center justify-between gap-4 text-sm text-muted transition-colors duration-300 group-hover:text-white/80">{f.chairs.length > 0 ? `${f.chairs.length} ${d.chairsN}` : ''}<ArrowRight size={20} aria-hidden className="ml-auto shrink-0 text-link transition-[color,translate] duration-300 group-hover:translate-x-1 group-hover:text-mint" /></span>
            </Link></li>
          ))}
        </ul>
      </div></section>

      <section className="mt-20 bg-mist py-20 lg:mt-32 lg:py-28">
        <div className="wrap @container">
          <div className="grid items-center gap-x-16 gap-y-10 @min-[60rem]:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/kirish-1200.webp" srcSet="/kirish-640.webp 640w, /kirish-1200.webp 1200w" sizes="(min-width: 1024px) 1000px, 100vw" alt="" loading="lazy" decoding="async" className="rise w-full rounded-2xl object-cover aspect-[4/3] @min-[60rem]:aspect-[5/6]" />
            <div>
              <h2 className="h-sec">{d.research}</h2>
              <dl className="mt-9 grid gap-x-8 gap-y-6 @min-[26rem]:grid-cols-2">
                {[['201–250', d.linguistics], ['301–350', d.modernLangs]].map(([n, t]) => (
                  <div key={t} className="flex flex-col-reverse justify-end border-t-2 border-pine pt-4"><dt className="mt-1.5 text-muted">{t}</dt><dd className="font-display text-[clamp(2.25rem,3.6vw,3.25rem)] leading-none tabular-nums">{n}</dd></div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-muted">{d.qsText}</p>
              <ul className="mt-8 divide-y divide-line border-y border-line">{science.map((i) => <li key={i.to}><Link href={href(l, i.to)} className="row-link -mx-3 min-h-13 py-3 leading-snug font-medium">{i.title}<ArrowRight size={18} aria-hidden className="go" /></Link></li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <Services d={d} items={s.settings.services} />
    </>
  );
}
