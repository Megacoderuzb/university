import { ArrowRight, ArrowUpRight, Phone, Send } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { dial } from '@/lib/contacts';
import { dayTime, href, plural, shortDate } from '@/lib/i18n';
import { money } from '@/lib/page-text';
import { Picture, Shoot } from '../heads';
import { HUE, Letter, letterOf, TONE } from '../letters';
import { Services } from '../services';
import { Face, PostCard } from '../ui';
import { halves, type HomeData } from './data';

const HELLO: [lang: string, word: string][] = [['zh', '你好'], ['tr', 'Merhaba'], ['es', '¡Hola!'], ['uz', 'Salom'], ['ru', 'Привет'], ['en', 'Hello'], ['ko', '안녕'], ['fr', 'Bonjour'], ['de', 'Hallo'], ['ja', 'こんにちは'], ['it', 'Ciao'], ['ar', 'مرحبا']];
const TINT = ['bg-leaf', 'bg-sky', 'bg-sand', 'bg-mist'];
const block = 'wrap sec';
const Head = ({ children, more, to }: { children: ReactNode; more?: string; to?: string }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-11"><h2 className="h-big max-w-[20ch]">{children}</h2>{more && <Link href={to!} className="btn-line group">{more}<ArrowRight size={18} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link>}</div>
);
const Go = ({ className = '' }: { className?: string }) => <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full bg-paper text-ink transition-transform duration-200 group-hover:translate-x-1 ${className}`}><ArrowRight size={19} /></span>;

/** Bosh sahifa: tillarda salomlashuv, cho'zinchoq suratlar, dumaloq tugmalar. Boshidagi o'lchamlar ekran balandligiga ham qaraydi: past noutbukda ham tugmalar birinchi oynaga sig'adi */
export function HomeView({ l, d, t, s, st, tongues, line, tasks, lead, stories, soon, notes, rector, seats, season, steps, faculties, lands, links, ranks, rankTitle }: HomeData) {
  const oval = 'relative overflow-hidden rounded-full bg-link [&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover';
  const facts: [string, string][] = [[String(st.founded), d.foundedIn], [money(st.students, l), d.facts.students], [money(st.partners, l), d.facts.partners], [`${money(st.staff, l)}+`, d.facts.staff]];
  return (
    <>
      <section className="overflow-clip rounded-b-[2rem] bg-mint pt-[var(--bar)] text-ink lg:rounded-b-[3rem]">
        <div aria-hidden className="hello flex w-max items-center gap-[0.32em] py-[0.16em] pl-[var(--gut)] text-[clamp(4.5rem,min(15.5vw,22svh),15rem)] leading-[1.02] whitespace-nowrap">{[...HELLO].sort((a, b) => Number(b[0] === (l === 'cn' ? 'zh' : l)) - Number(a[0] === (l === 'cn' ? 'zh' : l))).map(([lang, w], i) => <span key={w} lang={lang} className={`disp ${i % 2 ? 'text-pine/28' : ''}`}>{w}</span>)}</div>
        <div className="wrap grid h-[clamp(9.5rem,min(24vw,27svh),24rem)] grid-cols-[1fr_1.9fr] gap-2.5 sm:grid-cols-[1fr_1.9fr_1.5fr] lg:grid-cols-[1fr_1.9fr_1fr_1.5fr] lg:gap-4">
          <div className={oval}><Shoot shot="talaba" eager sizes="(min-width: 1024px) 18vw, 34vw" className="object-[35%_30%]" /></div>
          <div className={oval}><Picture name="bosh" eager sizes="(min-width: 1024px) 36vw, 64vw" className="object-[50%_52%]" /></div>
          <div className={`${oval} max-lg:hidden`}><Shoot shot="qabul" eager sizes="18vw" className="object-[40%_40%]" /></div>
          <div className={`${oval} max-sm:hidden`}><Shoot shot="xalqaro" eager sizes="(min-width: 1024px) 28vw, 34vw" /></div>
        </div>
        <div className="wrap grid items-end gap-x-12 gap-y-7 pt-8 pb-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:pt-10 lg:pb-14">
          <h1 className="max-w-[22ch] text-balance text-[clamp(min(2.1rem,10vw),min(5.4vw,9svh),5.5rem)] leading-[1.06]">{d.motto}</h1>
          <div className="lg:pb-2"><p className="max-w-[34ch] text-lg font-semibold text-pretty lg:text-xl">{line}</p><p className="mt-6 flex flex-wrap gap-2.5"><Link href={href(l, '/dasturlar')} className="btn min-h-14 bg-pine text-lg text-white hover:bg-paper hover:text-ink active:bg-paper active:text-ink">{d.pickProgram}<ArrowRight size={20} aria-hidden /></Link><Link href={href(l, '/universitet-haqida')} className="btn min-h-14 bg-paper text-lg hover:bg-pine hover:text-white active:bg-pine active:text-white">{d.about}</Link></p></div>
        </div>
      </section>

      <nav aria-label={d.useful} className="wrap @container pt-3">
        <ul className="grid grid-cols-1 gap-3 @min-[34rem]:grid-cols-2 @min-[72rem]:grid-cols-4">
          {tasks.map((x, i) => <li key={x.to}><Link href={x.to} className={`group flex h-full items-center justify-between gap-4 rounded-[2rem] py-5 pr-4 pl-6 transition-colors duration-200 hover:bg-mint active:bg-mint @min-[72rem]:min-h-36 ${TINT[i % 4]}`}><span className="min-w-0"><span className="title block text-[min(1.25rem,7vw)] leading-[1.18] hyphens-auto wrap-break-word">{x.name}</span><span className="mt-1.5 block text-[0.9375rem] leading-snug text-ink/78">{x.hint}</span></span><Go /></Link></li>)}
        </ul>
      </nav>

      <section className={block}>
        <Head>{d.pickTongue}</Head>
        <ul className="grid grid-cols-2 gap-2 max-[21rem]:grid-cols-1 sm:flex sm:flex-wrap sm:gap-2.5 lg:gap-3.5">
          {tongues.map((x) => (
            <li key={x.code} className="min-w-0">
              <Link href={x.to} className={`group flex h-full items-center gap-2.5 rounded-full p-1.5 pr-3 sm:gap-3.5 sm:p-2 sm:pr-5 transition-colors duration-200 hover:bg-mint active:bg-mint ${TONE[HUE[x.code] ?? 'mist']}`}>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-paper [container-type:size] sm:size-15 lg:size-18"><Letter c={letterOf(x.code)} /></span>
                <span className="min-w-0 flex-1 leading-tight"><span className="disp block text-[min(0.9375rem,4.1vw)] sm:text-xl lg:text-2xl">{x.name}</span><span className="mt-1 block text-[0.8125rem] font-medium text-ink/78 sm:text-[0.9375rem]">{x.n}{l === 'cn' ? '' : ' '}{plural(l, x.n, d.tracks)}</span></span>
                <ArrowRight size={22} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" />
              </Link>
            </li>
          ))}
          <li className="max-sm:col-span-full"><Link href={href(l, '/dasturlar')} className="group flex min-h-15 sm:min-h-19 items-center justify-between gap-4 rounded-full bg-pine px-8 text-white transition-colors duration-200 hover:bg-mint hover:text-ink active:bg-mint active:text-ink lg:min-h-22"><span className="disp text-xl lg:text-2xl">{d.allPrograms}</span><ArrowRight size={22} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link></li>
        </ul>
      </section>

      <section className="wrap">
        <div className="on-dark @container rounded-[2.25rem] bg-pine p-6 text-white sm:p-10 lg:rounded-[3rem] lg:p-14">
          <div className="grid gap-x-14 gap-y-9 @min-[60rem]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="flex flex-col justify-between gap-9">
              <div><h2 className="h-big">{d.admission}</h2><p className="mt-5 max-w-[46ch] text-lg text-pretty">{season.line} <span className="text-white/80">{season.data}</span></p></div>
              <dl className="grid grid-cols-3 gap-2 @max-[15rem]:grid-cols-1 @min-[34rem]:gap-2.5">{seats.map(([n, name], i) => <div key={name} className={`flex flex-col-reverse justify-center rounded-[1.75rem] px-1.5 py-5 text-center @min-[34rem]:rounded-full @min-[34rem]:px-5 @min-[34rem]:py-10 ${['bg-mint text-ink', 'bg-leaf text-ink', 'bg-sand text-ink'][i]}`}><dt className="mt-1.5 text-[0.8125rem] leading-snug font-semibold @min-[34rem]:text-base">{name}</dt><dd className="disp text-[clamp(1.25rem,6cqw,1.9rem)] whitespace-nowrap @min-[34rem]:text-[clamp(1.9rem,3.4cqw,3rem)] leading-none tabular-nums">{n}</dd></div>)}</dl>
              {s.admission && <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><Phone size={18} aria-hidden className="text-mint" />{d.committee}: <a href={dial(s.admission.phone.replace(/[^+\d]/g, ''))} className="qlink py-1.5 font-bold underline decoration-white/40 hover:text-mint">{s.admission.phone}</a></p>}
            </div>
            <ul className="grid grid-cols-1 content-center gap-2.5">{steps.map((x) => <li key={x.to}><Link href={x.to} className="group flex min-h-16 items-center justify-between gap-4 rounded-[2rem] bg-white/10 py-2.5 pr-2.5 pl-6 text-lg leading-snug font-bold transition-colors duration-200 hover:bg-mint hover:text-ink active:bg-mint active:text-ink"><span className="min-w-0 hyphens-auto wrap-break-word">{x.name}</span><Go /></Link></li>)}</ul>
          </div>
        </div>
      </section>

      <section className={block}>
        <Head more={d.allNews} to={href(l, '/yangiliklar')}>{d.life}</Head>
        {lead ? <div className="rail wall gap-y-6 sm:grid-cols-2 lg:grid-cols-4"><PostCard p={lead} l={l} big h="h3" />{stories.map((p) => <PostCard key={p.slug} p={p} l={l} h="h3" />)}</div> : <p className="text-muted">{d.noPosts}</p>}
      </section>

      {(soon.length > 0 || notes.length > 0) && (
        <section className="wrap">
          <div className={`grid gap-3 ${soon.length ? 'lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]' : ''}`}>
            {soon.length > 0 && (
              <div className="flex flex-col rounded-[2.25rem] bg-leaf p-5 sm:p-9 lg:rounded-[3rem]">
                <h2 className="h-sec mb-6 px-1">{d.soon}</h2>
                <ul className="space-y-2.5">
                  {soon.map((p) => {
                    const at = dayTime(l, p.eventAt!), [name, what] = halves(p.title);
                    return (
                      <li key={p.slug} className="group relative flex items-center gap-4 rounded-[2rem] bg-paper p-2.5 pr-5 transition-colors duration-200 hover:bg-mint sm:rounded-full">
                        <time dateTime={p.eventAt!} className="grid size-20 shrink-0 content-center rounded-full bg-mint text-center leading-tight transition-colors duration-200 group-hover:bg-paper"><span className="disp text-[1.6rem] leading-none tabular-nums">{at.day}</span><span className="mt-0.5 text-xs font-semibold">{at.month}</span></time>
                        <div className="min-w-0 flex-1 py-1"><h3 className="title text-lg leading-[1.22] text-pretty"><Link href={href(l, `/news/${p.slug}`)} className="after:absolute after:inset-0">{name}</Link></h3>{what && <p className="mt-0.5 text-[0.9375rem] text-ink/78">{what}</p>}<p className="mt-1 text-[0.9375rem] font-bold tabular-nums sm:hidden">{at.time}</p></div>
                        <p className="shrink-0 text-lg font-extrabold tabular-nums max-sm:hidden">{at.time}</p>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-auto pt-6"><Link href={href(l, '/yangiliklar?kind=event')} className="btn bg-paper hover:bg-mint active:bg-mint">{d.allEvents}<ArrowRight size={18} aria-hidden /></Link></p>
              </div>
            )}
            <div className="flex flex-col rounded-[2.25rem] bg-sky p-5 sm:p-9 lg:rounded-[3rem]">
              <h2 className="h-sec mb-6 px-1">{d.announcements}</h2>
              {notes.length ? <ul className={`grid gap-2.5 ${soon.length ? '' : 'lg:grid-cols-2'}`}>{notes.map((p) => <li key={p.slug} className="group relative rounded-[2rem] rounded-bl-md bg-paper px-6 py-5 transition-colors duration-200 hover:bg-mint"><h3 className="title text-lg leading-[1.28] text-pretty"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-3 after:absolute after:inset-0">{p.title}</Link></h3><time dateTime={p.publishedAt} className="mt-2 block text-[0.9375rem] text-ink/78">{shortDate(l, p.publishedAt)}</time></li>)}</ul> : <p>{d.noPosts}</p>}
              <p className="mt-auto pt-6"><Link href={href(l, '/yangiliklar?kind=announcement')} className="btn bg-paper hover:bg-mint active:bg-mint">{d.allAnn}<ArrowRight size={18} aria-hidden /></Link></p>
            </div>
          </div>
        </section>
      )}

      <section className={block}>
        <Head more={d.facultiesAll} to={href(l, '/fakultetlar-va-kafedralar')}>{t.org.faculties}</Head>
        <ul className="deck grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {faculties.map((f) => (
            <li key={f.slug}>
              <Link href={f.to} className="group flex h-full items-center gap-4 rounded-[2.5rem] bg-mist p-3 pr-6 transition-colors duration-200 hover:bg-mint active:bg-mint">
                {f.dean ? <Face src={f.dean.photo} name={f.dean.name} sizes="80px" className="size-20 rounded-full" /> : <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-full bg-leaf [container-type:size]"><Letter c="Ş" /></span>}
                <span className="min-w-0 flex-1"><span className="title block text-lg leading-[1.2] text-pretty wrap-anywhere">{f.name}</span>{f.chairs && <span className="mt-1 block text-[0.9375rem] text-ink/78">{f.chairs}</span>}</span>
                <ArrowRight size={20} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {rector && (
        <section className="wrap">
          <div className="grid items-center gap-x-12 gap-y-8 rounded-[2.25rem] bg-sand p-6 sm:p-10 md:grid-cols-[auto_minmax(0,1fr)] lg:rounded-[3rem] lg:p-14">
            <Face src={rector.photo} name={rector.name} sizes="(min-width: 1024px) 384px, 288px" className="mx-auto size-60 rounded-full object-[50%_8%]! lg:size-96" />
            <div>
              <div className="relative w-fit max-w-full rounded-[2.25rem] rounded-bl-md bg-paper px-7 py-6 lg:px-10 lg:py-8"><h2 className="text-[clamp(min(1.75rem,8.4vw),3.8vw,3.75rem)] leading-[1.1]">{d.quick.rector}</h2></div>
              <p className="title mt-7 text-xl lg:text-2xl">{rector.name}</p><p className="mt-1 text-lg">{rector.role}</p>
              {rector.hours && <p className="mt-1 text-lg">{d.hours}: <span className="font-bold">{rector.hours}</span></p>}
              <p className="mt-7 flex flex-wrap gap-2.5"><Link href={href(l, '/murojaat')} className="btn-main">{d.appeal}</Link><a href={links.rectorBot} target="_blank" rel="noopener noreferrer" className="btn bg-paper hover:bg-mint active:bg-mint"><Send size={18} aria-hidden />{d.bot}</a></p>
            </div>
          </div>
        </section>
      )}

      <section className={block} aria-label={d.about}>
        <dl className="grid grid-cols-2 gap-3 max-[22rem]:grid-cols-1 xl:grid-cols-4">
          {facts.map(([n, name]) => <div key={name} className="flex min-h-40 flex-col-reverse items-center justify-center rounded-[4rem] border-2 border-link px-4 py-6 text-center sm:min-h-44 sm:rounded-full sm:px-8 sm:py-8 xl:min-h-60"><dt className="mt-2 leading-snug font-semibold">{name}</dt><dd className="disp text-[clamp(1.6rem,3.6vw,3.5rem)] leading-none whitespace-nowrap text-link tabular-nums">{n}</dd></div>)}
        </dl>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div className="on-dark relative isolate flex min-h-96 flex-col justify-end overflow-clip rounded-[2.25rem] p-7 text-white sm:p-10 lg:rounded-[3rem]">
            <Picture name="korpus" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 -z-10 size-full object-cover" /><span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-pine-deep via-pine-deep/65 to-transparent" />
            <h2 className="title max-w-[24ch] text-xl leading-snug">{rankTitle}</h2>
            <dl className="mt-5 flex flex-wrap gap-2.5">{ranks.map(({ value: n, field: name }) => <div key={name} className="flex flex-col-reverse rounded-[2rem] bg-mint px-7 py-5 text-ink"><dt className="mt-1 font-semibold">{name}</dt><dd className="disp text-[clamp(1.6rem,2.6vw,2.5rem)] leading-none whitespace-nowrap">{n}</dd></div>)}</dl>
          </div>
          <div className="flex min-h-96 flex-col justify-between gap-8 rounded-[2.25rem] bg-leaf p-7 sm:p-10 lg:rounded-[3rem]">
            <h2 className="h-sec">{t.partners.title}</h2>
            <ul className="flex flex-wrap gap-2">{lands.slice(0, 12).map((x) => <li key={x.code}><Link href={x.to} className="flex min-h-11 items-center gap-2 rounded-full bg-paper px-4 font-semibold transition-colors duration-150 hover:bg-mint active:bg-mint">{x.name}<span className="text-link tabular-nums">{x.n}</span></Link></li>)}
              <li><Link href={href(l, '/xalqaro-aloqalar#hamkorlar')} className="flex min-h-11 items-center gap-1.5 rounded-full bg-pine px-4 font-semibold text-white transition-colors duration-150 hover:bg-mint hover:text-ink active:bg-mint">{t.partners.all}: {lands.length}<ArrowUpRight size={17} aria-hidden /></Link></li></ul>
          </div>
        </div>
      </section>

      <Services l={l} d={d} items={s.services} />
    </>
  );
}
