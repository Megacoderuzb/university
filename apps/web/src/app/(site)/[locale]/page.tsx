import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { Services } from '@/components/services';
import { Tongues } from '@/components/tongues';
import { Img } from '@/components/ui';
import { api, loc, site, type Faculty, type LP, type Post, type PostList, type Program } from '@/lib/api';
import { date, dayTime, dict, href, plural, shortDate, type Locale } from '@/lib/i18n';
import { distinct, TONGUES } from '@/lib/tongues';

/** Son va so'z: xitoychada orasi ochilmaydi */
const count = (l: Locale, n: number, forms: string[]) => `${num(n)}${l === 'cn' ? '' : ' '}${plural(l, n, forms)}`;
const num = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0');

function More({ to, children }: { to: string; children: string }) {
  return <Link href={to} className="tlink inline-flex min-h-11 items-center gap-2 font-medium">{children}<ArrowRight size={18} aria-hidden className="go" /></Link>;
}

/** Bosh sahifadagi surat asosiy xabar: matni surat ostida, kartasiz */
function Story({ p, l, big, className = '' }: { p: Post; l: Locale; big?: boolean; className?: string }) {
  return (
    <article className={`group relative flex min-w-0 flex-col ${className}`}>
      <div className={`overflow-hidden rounded-lg bg-mist ${big ? 'aspect-[3/2] @min-[48rem]:aspect-auto @min-[48rem]:min-h-0 @min-[48rem]:flex-1' : 'aspect-[3/2]'}`}>
        {p.cover ? <Img src={p.cover} alt="" sizes={big ? '(min-width: 1280px) 800px, (min-width: 768px) 65vw, 100vw' : '(min-width: 1280px) 390px, (min-width: 768px) 33vw, 50vw'} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
          : <div className="grid size-full place-items-center bg-pine" aria-hidden><Logo className="size-20 opacity-80" /></div>}
      </div>
      <time dateTime={p.publishedAt} title={date(l, p.publishedAt)} className="mt-3 text-sm text-muted">{shortDate(l, p.publishedAt)}</time>
      <h3 className={`mt-1 text-pretty ${big ? 'max-w-[32ch] font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.16] tracking-[-0.01em]' : 'text-base leading-snug font-semibold @min-[64rem]:text-lg'}`}>
        <Link href={href(l, `/news/${p.slug}`)} className={`${big ? 'line-clamp-3' : 'line-clamp-5'} underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-150 group-hover:decoration-current after:absolute after:inset-0`}>{p.title}</Link>
      </h3>
    </article>
  );
}

/** "Ism familiya: nima bo'lishi" sarlavhasi ikki qatorga ajraladi */
function split(title: string): [string, string] {
  const m = /^(.{3,80}?)(?:: |：)(.+)$/su.exec(title);
  return m ? [m[1]!, m[2]!.charAt(0).toUpperCase() + m[2]!.slice(1)] : [title, ''];
}

export default async function Home({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  const [s, programs, life, soon, ann, faculties] = await Promise.all([
    site(l), api<Program[]>('/programs', l), api<Post[]>('/posts/life', l), api<Post[]>('/posts/calendar', l, { size: 4 }),
    api<PostList>('/posts', l, { kind: 'announcement', size: 12 }), api<Faculty[]>('/faculties', l),
  ]);
  const st = s.settings.stats, student = s.settings.services.find((x) => x.key === 'student');
  const langs = TONGUES.filter((t) => programs.some((p) => p.language === t.code)).length;
  const line = [count(l, langs, d.count.langs), count(l, distinct(programs).length, d.count.programs), count(l, st.students, d.count.students)].join(l === 'cn' ? '，' : ', ') + (l === 'cn' ? '。' : '.');
  const tasks = [
    { to: '/qabul-20262027', name: d.admission, hint: d.quick.admission },
    ...(student ? [{ to: student.url, name: d.svc.student!, hint: d.quick.student }] : []),
    { to: '/xalqaro-talabalar-va-oeqituvcilar-ucun', name: d.forIntl, hint: d.quick.intl },
    { to: '/murojaat', name: d.quick.rector, hint: d.quick.rectorHint },
  ];
  // Katta joyda suratli xabar turadi: eng yangisining surati bo'lmasa, keyingisi oldinga o'tadi
  const lead = life.find((p) => p.cover) ?? life[0], stories = lead ? [lead, ...life.filter((p) => p !== lead)] : [];
  // Kuni belgilangan e'lonlar taqvimda turadi, bu yerda takrorlanmaydi
  const notes = ann.items.filter((p) => !p.eventAt).slice(0, 3);
  const chairs = faculties.reduce((n, f) => n + f.chairs.length, 0) || st.chairs;
  const facts = [[num(st.students), d.facts.students], [`${num(st.partners)}+`, d.facts.partners], [num(chairs), d.facts.chairs], [`${num(st.staff)}+`, d.facts.staff], ['201–250', `QS 2026, ${d.linguistics}`], ['301–350', `QS 2026, ${d.modernLangs}`]];
  return (
    <>
      <section data-hello className="on-dark relative isolate flex min-h-[35rem] items-end overflow-hidden bg-pine-deep text-white md:min-h-[clamp(27rem,calc(100svh-13rem),44rem)]">
        <picture>
          <source media="(max-width: 47.99rem)" srcSet="/salom-tel.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/salom-1600.webp" srcSet="/salom-960.webp 960w, /salom-1600.webp 1600w, /salom-2400.webp 2400w" sizes="100vw" alt="" fetchPriority="high" className="absolute inset-x-0 top-0 -z-20 h-[76%] w-full object-cover object-top md:h-full md:object-[50%_24%]" />
        </picture>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-pine-deep from-26% via-pine-deep/70 via-42% to-transparent to-66% md:from-4% md:via-pine-deep/80 md:via-26% md:to-68%" />
        <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pt-64 pb-8 lg:pb-11">
          <div>
            <h1 className="max-w-[21ch] text-[clamp(min(2.75rem,12vw),5.9vw,5.25rem)] leading-[1.02] tracking-[-0.025em] [:lang(zh)_&]:leading-[1.14]">{d.motto}</h1>
            <p className="mt-4 max-w-[40ch] text-lg text-balance text-white/90 lg:text-xl">{line}</p>
          </div>
          <Link href={href(l, '/dasturlar')} className="btn group bg-white text-pine-deep hover:bg-mint">{d.programs}<ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link>
        </div>
      </section>
      <nav aria-label={d.useful} className="on-dark @container border-t border-white/20 bg-pine-deep text-white">
        <ul className="mx-auto grid max-w-[80rem] grid-cols-2 px-2 @max-[17rem]:grid-cols-1 @min-[60rem]:grid-cols-4 sm:px-3">
          {tasks.map((t) => (
            <li key={t.to} className="border-white/20 even:border-l nth-[n+3]:border-t @min-[60rem]:border-t-0! @min-[60rem]:not-first:border-l">
              <Link href={href(l, t.to)} className="group flex h-full gap-3 px-3 py-4 transition-colors duration-150 hover:bg-white/8 active:bg-white/15 sm:px-5 sm:py-5">
                <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold sm:text-lg">{t.name}</span><span className="mt-1 block text-sm leading-snug text-white/75">{t.hint}</span></span>
                <ArrowRight size={18} aria-hidden className="mt-1 shrink-0 text-mint transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="wrap @container py-16 lg:py-24">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 lg:mb-9"><h2 className="h-sec">{d.life}</h2><More to={href(l, '/yangiliklar')}>{d.allNews}</More></div>
        {stories.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 @min-[48rem]:grid-cols-3 @min-[48rem]:gap-x-7 @min-[48rem]:gap-y-10">
            {stories.map((p, i) => <Story key={p.slug} p={p} l={l} big={i === 0} className={i === 0 ? 'col-span-2 @min-[48rem]:row-span-2' : i === 5 ? '@max-[48rem]:hidden' : ''} />)}
          </div>
        ) : <p className="text-muted">{d.noPosts}</p>}
      </section>

      <Tongues l={l} d={d} programs={programs} />

      <section className="wrap @container pt-16 lg:pt-24">
        <div className={`grid gap-x-20 gap-y-14 ${soon.length ? '@min-[60rem]:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]' : ''}`}>
          {soon.length > 0 && (
            <div>
              <h2 className="h-sec mb-7">{d.soon}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {soon.map((p) => {
                  const at = dayTime(l, p.eventAt!), [name, what] = split(p.title);
                  return (
                    <li key={p.slug} className="group relative grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-x-4 py-5 @min-[36rem]:grid-cols-[8.5rem_minmax(0,1fr)_auto] @min-[36rem]:items-center @min-[36rem]:gap-x-6">
                      <time dateTime={p.eventAt!} className="flex flex-col gap-x-2 @min-[36rem]:flex-row @min-[36rem]:items-baseline"><span className="font-display text-[2.5rem] leading-none tabular-nums">{at.day}</span><span className="text-sm text-muted">{at.month}</span></time>
                      <div>
                        <h3 className="leading-snug font-semibold text-pretty @min-[36rem]:text-lg"><Link href={href(l, `/news/${p.slug}`)} className="transition-colors group-hover:text-link after:absolute after:inset-0">{name}</Link></h3>
                        {what && <p className="mt-0.5 text-[0.9375rem] text-muted">{what}</p>}
                      </div>
                      <p className="col-start-2 mt-1 font-medium text-link @min-[36rem]:col-start-3 @min-[36rem]:mt-0">{at.time}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div className={soon.length ? '' : '@container'}>
            <h2 className="h-sec mb-7">{d.announcements}</h2>
            {notes.length ? (
              <ul className={`grid gap-4 ${soon.length ? '' : '@min-[48rem]:grid-cols-3'}`}>
                {notes.map((p) => (
                  <li key={p.slug} className="group relative rounded-xl bg-mist p-5 transition-colors duration-150 hover:bg-press sm:p-6">
                    <h3 className="leading-snug font-semibold text-pretty sm:text-lg"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-3 after:absolute after:inset-0 after:rounded-xl">{p.title}</Link></h3>
                    <time dateTime={p.publishedAt} className="mt-1.5 block text-sm text-muted">{shortDate(l, p.publishedAt)}</time>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted">{d.noPosts}</p>}
            <p className="mt-4"><More to={href(l, '/yangiliklar?kind=announcement')}>{d.allAnn}</More></p>
          </div>
        </div>
      </section>

      <Services d={d} items={s.settings.services} />

      <section className="bleed @container bg-mist">
        <div className="grid @min-[60rem]:grid-cols-[1.1fr_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bino-1200.webp" srcSet="/bino-640.webp 640w, /bino-1200.webp 1200w, /bino-2400.webp 2400w" sizes="(min-width: 960px) 53vw, 100vw" alt="" loading="lazy" decoding="async" className="aspect-[3/2] size-full object-cover object-[50%_60%] @min-[60rem]:aspect-auto" />
          <div className="px-5 py-14 sm:px-8 lg:max-w-[42rem] lg:px-16 lg:py-20">
            <h2 className="h-sec">{d.since.replace('{year}', String(st.founded))}</h2>
            <p className="mt-4 max-w-[44ch] text-lg text-muted">{d.sinceText}</p>
            <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-7">
              {facts.map(([n, t]) => <div key={t} className="flex flex-col-reverse justify-end"><dt className="mt-1.5 text-[0.9375rem] leading-snug text-muted">{t}</dt><dd className="font-display text-[clamp(2.125rem,3.4vw,3rem)] leading-none tracking-[-0.01em] tabular-nums">{n}</dd></div>)}
            </dl>
            <p className="mt-6 text-sm text-muted">{d.qsText}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href={href(l, '/universitet-haqida')} className="btn-main">{d.about}</Link><Link href={href(l, '/fakultetlar-va-kafedralar')} className="btn-line">{d.facultiesAll}</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
