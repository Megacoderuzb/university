import { ArrowRight, ArrowUpRight, Phone, Send } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { dial } from '@/lib/contacts';
import { dayTime, href, plural, shortDate } from '@/lib/i18n';
import { money } from '@/lib/page-text';
import { Arcade, Picture, Shoot } from '../heads';
import { Letter, letterOf } from '../koshin';
import { Services } from '../services';
import { Img, PostCard } from '../ui';
import { halves, type HomeData } from './data';

const Head = ({ children, more, to }: { children: ReactNode; more?: string; to?: string }) => (
  <div className="mb-9 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-13"><h2 className="h-big max-w-[18ch]">{children}</h2>{more && <Link href={to!} className="btn-line group">{more}<ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link>}</div>
);
const block = 'wrap sec';

/** Saroy: bino surati butun ekranda, nafis sarlavha, ravoqlar qatori */
export function HomeSaroy({ l, d, t, s, st, tongues, line, tasks, lead, stories, soon, notes, rector, seats, season, steps, faculties, lands , links, ranks, rankTitle }: HomeData) {
  const facts: [string, string][] = [[money(st.students, l), d.facts.students], [money(st.partners, l), d.facts.partners], [`${money(st.staff, l)}+`, d.facts.staff], [String(faculties.length), plural(l, faculties.length, d.units.faculties)]];
  return (
    <>
      <div className="on-dark bg-pine text-white">
        <section className="relative isolate flex min-h-[min(100svh,60rem)] flex-col justify-end overflow-clip">
          <Picture name="bosh" eager sizes="100vw" className="absolute inset-0 -z-10 size-full object-cover object-[50%_45%]" />
          <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-pine-deep/70 via-pine-deep/5 via-28% to-pine" /><span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-linear-to-t from-pine via-pine/60 to-transparent" />
          <div className="wrap flex flex-col items-center pt-[min(10rem,20svh)] pb-9 text-center lg:pb-12">
            <h1 className="max-w-[15ch] text-[clamp(min(2.9rem,13.5vw),min(8vw,15svh),8rem)] leading-[0.98]">{d.motto}</h1>
            <p className="mt-6 max-w-[44ch] text-lg text-pretty lg:text-xl">{line}</p>
            <p className="mt-8 flex flex-wrap justify-center gap-3"><Link href={href(l, '/dasturlar')} className="btn-mint min-h-13 text-lg">{d.pickProgram}</Link><Link href={href(l, '/universitet-haqida')} className="btn-ghost min-h-13 text-lg">{d.about}</Link></p>
          </div>
        </section>

        <nav aria-label={d.useful} className="wrap @container">
          <ul className="grid grid-cols-2 overflow-clip rounded-[1.25rem] border border-white/20 bg-pine-deep/45 @max-[17rem]:grid-cols-1 @min-[60rem]:grid-cols-4">
            {tasks.map((x) => (
              <li key={x.to} className="border-white/20 even:border-l nth-[n+3]:border-t @min-[60rem]:border-t-0! @min-[60rem]:not-first:border-l">
                <Link href={x.to} className="group flex h-full flex-col justify-between gap-5 p-4 transition-colors duration-200 hover:bg-mint hover:text-ink active:bg-mint active:text-ink sm:p-7">
                  <span><span className="disp block text-[1.2rem] leading-[1.16] sm:text-[1.75rem]">{x.name}</span><span className="mt-2.5 block text-[0.9375rem] leading-snug opacity-84">{x.hint}</span></span>
                  <ArrowRight size={20} aria-hidden className="text-mint transition group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className={`${block} grid items-end gap-x-[clamp(2rem,6vw,7rem)] gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
          {rector?.photo && <div className="arch mx-auto aspect-[5/6] w-full max-w-md bg-leaf lg:mx-0 lg:max-w-none"><Img src={rector.photo} alt={rector.name} sizes="(min-width: 1024px) 40vw, 28rem" className="size-full object-cover object-[50%_12%]" /></div>}
          <div className="lg:pb-6">
            <h2 className="text-[clamp(min(2.4rem,11vw),5.2vw,5.25rem)] leading-[1.04]">{d.since.replace('{year}', String(st.founded))}</h2>
            <p className="mt-6 max-w-[36ch] text-xl leading-relaxed text-pretty text-white/88 lg:text-2xl lg:leading-relaxed">{d.sinceText}</p>
            {rector && <div className="mt-9 border-t border-white/25 pt-7"><p className="disp text-2xl leading-tight lg:text-3xl">{rector.name}</p><p className="mt-1.5 text-white/84">{rector.role}</p>{rector.hours && <p className="mt-1.5 text-white/84">{d.hours}: {rector.hours}</p>}
              <p className="mt-7 flex flex-wrap gap-3"><Link href={href(l, '/murojaat')} className="btn-mint">{d.appeal}</Link><a href={links.rectorBot} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Send size={17} aria-hidden />{d.bot}</a></p></div>}
          </div>
        </section>

        <dl className="wrap grid grid-cols-2 gap-x-8 gap-y-10 pb-18 lg:grid-cols-4 lg:pb-28">
          {facts.map(([n, name]) => <div key={name} className="flex flex-col-reverse justify-end border-t border-white/25 pt-5"><dt className="mt-2 max-w-[18ch] leading-snug text-white/84">{name}</dt><dd className="disp text-[clamp(2.25rem,5.4vw,5rem)] leading-none whitespace-nowrap text-mint tabular-nums">{n}</dd></div>)}
        </dl>
      </div>

      <section className={block}>
        <Head more={d.allNews} to={href(l, '/yangiliklar')}>{d.life}</Head>
        {lead ? <div className="rail wall sm:grid-cols-2 lg:grid-cols-4"><PostCard p={lead} l={l} big h="h3" />{stories.map((p) => <PostCard key={p.slug} p={p} l={l} h="h3" />)}</div> : <p className="text-muted">{d.noPosts}</p>}
      </section>

      <section className="bg-leaf">
        <div className={block}>
          <Head more={d.allPrograms} to={href(l, '/dasturlar')}>{d.pickTongue}</Head>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 min-[30rem]:grid-cols-3 md:grid-cols-4 lg:gap-x-5 lg:gap-y-8 xl:grid-cols-6">
            {tongues.map((x) => (
              <li key={x.code}>
                <Link href={x.to} className="arch group flex h-full flex-col items-center bg-paper px-3 pt-9 pb-5 text-center transition-colors duration-200 hover:bg-pine hover:text-white active:bg-pine active:text-white">
                  <span className="grid h-24 w-full place-items-center text-link transition-colors duration-200 [container-type:size] group-hover:text-mint lg:h-28"><Letter c={letterOf(x.code)} /></span>
                  <span className="disp mt-4 max-w-full text-[1.3rem] leading-tight wrap-anywhere sm:text-2xl">{x.name}</span>
                  <span className="mt-1 text-[0.9375rem] leading-snug opacity-75">{x.n}{l === 'cn' ? '' : ' '}{plural(l, x.n, d.tracks)}</span>
                  <ArrowRight size={19} aria-hidden className="mt-3 text-link transition group-hover:translate-x-1 group-hover:text-mint" />
                </Link>
              </li>
            ))}
            <li>
              <Link href={href(l, '/dasturlar')} className="arch group flex h-full min-h-64 flex-col items-center justify-end bg-pine px-3 pb-5 text-center text-white transition-colors duration-200 hover:bg-mint hover:text-ink active:bg-mint active:text-ink">
                <span className="disp text-[clamp(1.05rem,5.4vw,1.5rem)] leading-tight">{d.allPrograms}</span><ArrowRight size={19} aria-hidden className="mt-3 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className={`${block} grid items-center gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]`}>
        <div>
          <h2 className="h-big">{d.admission}</h2>
          <p className="mt-5 max-w-[52ch] text-lg text-pretty">{season.line} <span className="text-muted">{season.data}</span></p>
          <dl className="mt-9 grid grid-cols-3 gap-x-4 sm:gap-x-6">{seats.map(([n, name]) => <div key={name} className="flex flex-col-reverse justify-end rule-t pt-4"><dt className="mt-1.5 text-[0.9375rem] leading-snug text-muted sm:text-base">{name}</dt><dd className="disp text-[clamp(1.9rem,4.4vw,4rem)] leading-none text-link tabular-nums">{n}</dd></div>)}</dl>
          <ul className="mt-9 rule-t">
            {steps.map((x) => <li key={x.to} className="rule-b2"><Link href={x.to} className="row-link min-h-15 rounded-none! py-3 text-lg font-medium lg:text-xl">{x.name}<ArrowRight size={20} aria-hidden className="go" /></Link></li>)}
          </ul>
          {s.admission && <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1"><Phone size={18} aria-hidden className="text-link" />{d.committee}: <a href={dial(s.admission.phone.replace(/[^+\d]/g, ''))} className="tlink py-1.5 font-semibold">{s.admission.phone}</a></p>}
        </div>
        <div className="arch relative mx-auto aspect-[5/6] w-full max-w-md bg-leaf lg:max-w-none [&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover"><Shoot shot="qabul" sizes="(min-width: 1024px) 40vw, 28rem" className="object-[42%_40%]" /></div>
      </section>

      {(soon.length > 0 || notes.length > 0) && (
        <section className="bg-mist">
          <div className={`${block} grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-16 ${soon.length ? 'lg:grid-cols-2' : ''}`}>
            {soon.length > 0 && (
              <div>
                <h2 className="h-sec mb-8">{d.soon}</h2>
                <ul className="rule-t">
                  {soon.map((p) => {
                    const at = dayTime(l, p.eventAt!), [name, what] = halves(p.title);
                    return (
                      <li key={p.slug} className="rule-b group relative grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 py-5 transition-colors duration-200 hover:bg-paper sm:grid-cols-[6rem_minmax(0,1fr)]">
                        <time dateTime={p.eventAt!} className="pl-1 text-center leading-tight"><span className="disp block text-[3.25rem] leading-none text-link tabular-nums">{at.day}</span><span className="text-[0.9375rem]">{at.month}</span></time>
                        <div className="self-center pr-3"><h3 className="text-lg leading-snug font-semibold text-pretty"><Link href={href(l, `/news/${p.slug}`)} className="after:absolute after:inset-0">{name}</Link></h3><p className="mt-1 text-[0.9375rem] text-muted">{what && `${what}, `}<span className="tabular-nums">{at.time}</span></p></div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-7"><Link href={href(l, '/yangiliklar?kind=event')} className="btn-line group">{d.allEvents}<ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link></p>
              </div>
            )}
            <div>
              <h2 className="h-sec mb-8">{d.announcements}</h2>
              {notes.length ? <ul className="rule-t">{notes.map((p) => <li key={p.slug} className="rule-b group relative py-5 transition-colors duration-200 hover:bg-paper"><time dateTime={p.publishedAt} className="text-[0.9375rem] text-link">{shortDate(l, p.publishedAt)}</time><h3 className="mt-1 text-lg leading-snug font-semibold text-pretty"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-3 after:absolute after:inset-0">{p.title}</Link></h3></li>)}</ul> : <p className="text-muted">{d.noPosts}</p>}
              <p className="mt-7"><Link href={href(l, '/yangiliklar?kind=announcement')} className="btn-line group">{d.allAnn}<ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link></p>
            </div>
          </div>
        </section>
      )}

      <section className={block}>
        <Head more={d.facultiesAll} to={href(l, '/fakultetlar-va-kafedralar')}>{t.org.faculties}</Head>
        <ul className="grid gap-x-[clamp(2rem,5vw,5rem)] rule-t md:grid-cols-2">
          {faculties.map((f) => (
            <li key={f.slug} className="rule-b">
              <Link href={f.to} className="group flex h-full items-center justify-between gap-5 py-5 transition-[padding,background-color] duration-200 hover:bg-leaf hover:px-4 active:bg-leaf">
                <span className="min-w-0"><span className="disp block text-[1.5rem] leading-[1.16] text-pretty lg:text-[1.875rem]">{f.name}</span>{f.chairs && <span className="mt-1 block text-[0.9375rem] text-muted">{f.chairs}</span>}</span>
                <ArrowRight size={22} aria-hidden className="shrink-0 text-link transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="wrap wall lg:grid-cols-2">
        <section className="on-dark relative isolate flex min-h-[30rem] flex-col justify-end p-7 text-white sm:p-11">
          <Picture name="korpus" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 -z-10 size-full object-cover" /><span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-pine-deep via-pine-deep/70 to-pine-deep/25" />
          <h2 className="max-w-[22ch] text-xl font-sans font-medium tracking-normal">{rankTitle}</h2>
          <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">{ranks.map(({ value: n, field: name }) => <div key={name} className="flex flex-col-reverse"><dt className="mt-1.5 text-lg">{name}</dt><dd className="disp text-[clamp(2.75rem,4.6vw,4.5rem)] leading-none whitespace-nowrap text-mint">{n}</dd></div>)}</dl>
        </section>
        <section className="on-dark relative isolate flex min-h-[30rem] flex-col justify-between gap-10 bg-linear-to-br from-pine to-link p-7 text-white sm:p-11">
          <Arcade id="hamkor" className="-z-10 text-mint/14" />
          <h2 className="disp text-[clamp(1.9rem,3vw,3rem)] leading-[1.12]">{t.partners.title}</h2>
          <div>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-lg">{lands.slice(0, 14).map((x) => <li key={x.code}><Link href={x.to} className="qlink inline-block py-1 underline decoration-white/35 hover:text-mint">{x.name}</Link> <span className="text-[0.9375rem] text-mint tabular-nums">{x.n}</span></li>)}</ul>
            <p className="mt-8"><Link href={href(l, '/xalqaro-aloqalar#hamkorlar')} className="btn-mint">{t.partners.all}: {lands.length}<ArrowUpRight size={18} aria-hidden /></Link></p>
          </div>
        </section>
      </div>

      <Services l={l} d={d} items={s.services} />
    </>
  );
}
