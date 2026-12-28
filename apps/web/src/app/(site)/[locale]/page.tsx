import { ArrowRight, Send } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Logo } from '@/components/logo';
import { fit, Letter, letterOf, LetterTile, Star, StarTile, TONE, type Tone } from '@/components/koshin';
import { Services } from '@/components/services';
import { Tongues } from '@/components/tongues';
import { Img } from '@/components/ui';
import { api, loc, site, type LP, type Page, type Post, type PostList, type Program } from '@/lib/api';
import { contacts } from '@/lib/contacts';
import { date, dayTime, dict, href, plural, RECTOR_BOT, shortDate, type Dict, type Locale } from '@/lib/i18n';
import { courses, TONGUES, type Tongue } from '@/lib/tongues';

/** Son va so'z: xitoychada orasi ochilmaydi */
const count = (l: Locale, n: number, forms: string[]) => `${num(n)}${l === 'cn' ? '' : ' '}${plural(l, n, forms)}`;
const num = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0');

function More({ to, children }: { to: string; children: string }) {
  return <Link href={to} className="btn-line group">{children}<ArrowRight size={19} aria-hidden className="go transition-transform duration-200 group-hover:translate-x-1" /></Link>;
}

/** Tilning harfi: bosilsa, shu tildagi dasturlar ochiladi */
function TongueTile({ t, tone, l, d, className = '' }: { t: Tongue; tone: Tone; l: Locale; d: Dict; className?: string }) {
  return (
    <Link href={href(l, `/dasturlar?language=${t}`)} className={`tile transition-colors duration-150 hover:bg-ink hover:text-white active:bg-ink active:text-white ${TONE[tone]} ${className}`}>
      <Letter c={letterOf(t)} className="-translate-y-[8%]" />
      <span className="absolute inset-x-[7cqw] bottom-[6cqh] truncate text-[clamp(0.75rem,9cqw,1.0625rem)] leading-tight font-semibold first-letter:uppercase">{d.tongue[t]}</span>
    </Link>
  );
}

const Cover = ({ p, sizes }: { p: Post; sizes: string }) => (p.cover ? <Img src={p.cover} alt="" sizes={sizes} className="object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100" /> : <Logo className="size-1/3 opacity-90" />);
/** Eng yangi xabar: surati ustida sarlavhasi */
function Main({ p, l }: { p: Post; l: Locale }) {
  return (
    <article className="on-dark group relative col-span-2 row-span-2 flex flex-col justify-end text-white">
      <div className="tile absolute! inset-0 bg-pine"><Cover p={p} sizes="(min-width: 768px) 50vw, 100vw" /></div>
      <div className="relative bg-linear-to-t from-pine-deep via-pine-deep/85 via-60% to-transparent px-[var(--gut)] pt-28 pb-7 lg:pb-10">
        <time dateTime={p.publishedAt} title={date(l, p.publishedAt)} className="font-semibold text-mint">{shortDate(l, p.publishedAt)}</time>
        <h3 className="mt-2 text-[clamp(1.6rem,3vw,3.1rem)] leading-[1.06] font-extrabold tracking-[-0.03em]"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-4 underline decoration-transparent decoration-3 underline-offset-[0.14em] transition-colors duration-150 group-hover:decoration-mint after:absolute after:inset-0">{p.title}</Link></h3>
      </div>
    </article>
  );
}
/** Qolgan xabarlar: surat va rangli bo'lak yonma-yon, qatorma-qator o'rin almashadi */
function Story({ p, l, tone, flip, className = '' }: { p: Post; l: Locale; tone: Tone; flip?: boolean; className?: string }) {
  return (
    <article className={`group relative col-span-2 grid grid-cols-2 ${className}`}>
      <div className={`tile aspect-square bg-pine ${flip ? 'order-last' : ''}`}><Cover p={p} sizes="(min-width: 768px) 25vw, 50vw" /></div>
      <div className={`flex min-w-0 flex-col justify-between gap-3 p-4 transition-colors duration-150 group-hover:bg-mint group-active:bg-mint sm:p-6 xl:p-7 ${TONE[tone]}`}>
        <time dateTime={p.publishedAt} title={date(l, p.publishedAt)} className="text-sm font-semibold sm:text-base">{shortDate(l, p.publishedAt)}</time>
        <h3 className="text-[clamp(1rem,1.65vw,1.6rem)] leading-[1.16] font-bold tracking-[-0.022em]"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-6 after:absolute after:inset-0">{p.title}</Link></h3>
      </div>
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
  const [s, programs, life, soon, ann, office] = await Promise.all([
    site(l), api<Program[]>('/programs', l), api<Post[]>('/posts/life', l), api<Post[]>('/posts/calendar', l, { size: 4 }),
    api<PostList>('/posts', l, { kind: 'announcement', size: 12 }), api<Page>('/pages/rektorat', l),
  ]);
  const st = s.settings.stats, student = s.settings.services.find((x) => x.key === 'student'), rector = office.staff[0], hours = rector && contacts(rector.note ?? '').hours;
  const langs = TONGUES.filter((t) => programs.some((p) => p.language === t.code)).length;
  const line = [count(l, langs, d.count.langs), count(l, courses(programs).length, d.count.programs), count(l, st.students, d.count.students)].join(l === 'cn' ? '，' : ', ') + (l === 'cn' ? '。' : '.');
  const tasks = [
    { to: '/qabul-20262027', name: d.admission, hint: d.quick.admission },
    ...(student ? [{ to: student.url, name: d.svc.student!, hint: d.quick.student }] : []),
    { to: '/xalqaro-talabalar-va-oeqituvcilar-ucun', name: d.forIntl, hint: d.quick.intl },
    { to: '/murojaat', name: d.quick.rector, hint: d.quick.rectorHint },
  ];
  // Katta joyda suratli xabar turadi: eng yangisining surati bo'lmasa, keyingisi oldinga o'tadi
  const lead = life.find((p) => p.cover) ?? life[0], stories = lead ? life.filter((p) => p !== lead).slice(0, 4) : [];
  // Kuni belgilangan e'lonlar taqvimda turadi, bu yerda takrorlanmaydi
  const notes = ann.items.filter((p) => !p.eventAt).slice(0, soon.length ? 3 : 4);
  const fact = (n: string, t: string, tone: Tone, star?: string) => <div className={`relative col-span-2 row-span-2 flex flex-col justify-between gap-6 overflow-hidden p-[clamp(1rem,2.4vw,2.75rem)] ${TONE[tone]}`}>{star && <Star id={star} size={90} width={1.5} className="text-link/70" />}<dd className={`relative ${n.length > 6 ? 'text-[clamp(1.6rem,4.1vw,4.5rem)]' : 'text-[clamp(1.85rem,5.4vw,5.75rem)]'} leading-[0.95] font-extrabold tracking-[-0.05em] whitespace-nowrap tabular-nums`}>{n}</dd><dt className="relative order-last text-base leading-snug font-semibold sm:text-lg lg:text-xl">{t}</dt></div>;
  const tile = { l, d };
  return (
    <>
      <section className="mosaic">
        <div className="say on-dark col-span-full bg-pine text-white md:col-span-5 md:row-span-3 lg:col-span-4">
          <h1 className="h-fit" style={{ ...fit(d.motto), '--top': '6.3vw', '--cap': '7rem' } as CSSProperties}>{d.motto}</h1>
          <p className="mt-5 max-w-[34ch] text-lg text-white/85 lg:text-[1.375rem] lg:leading-snug">{line}</p>
          <Link href={href(l, '/dasturlar')} className="btn-mint group mt-8 min-h-14 w-fit px-7 text-lg">{d.pickProgram}<ArrowRight size={21} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" /></Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="tile col-span-full row-span-2 bg-pine-deep md:col-span-3"><img src="/campus-1200.webp" srcSet="/campus-640.webp 640w, /campus-1200.webp 1200w, /campus-2400.webp 2400w" sizes="(min-width: 768px) 60vw, 100vw" alt="" fetchPriority="high" className="object-[50%_52%]" /></div>
        <TongueTile t="zh" tone="mint" {...tile} className="md:max-lg:hidden" />
        <TongueTile t="de" tone="sky" {...tile} className="md:max-lg:hidden" />
        <TongueTile t="ru" tone="sand" {...tile} />
        <TongueTile t="ar" tone="link" {...tile} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="tile col-span-2 row-span-2 bg-pine-deep"><img src="/surat/milliy-1400.webp" srcSet="/surat/milliy-700.webp 700w, /surat/milliy-1400.webp 1400w" sizes="(min-width: 768px) 40vw, 80vw" alt="" className="object-[60%_30%]" /></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="tile col-span-2 bg-pine-deep max-md:hidden"><img src="/surat/qabul-1400.webp" srcSet="/surat/qabul-700.webp 700w, /surat/qabul-1400.webp 1400w" sizes="40vw" alt="" className="object-[45%_55%]" /></div>
        <TongueTile t="ko" tone="leaf" {...tile} />
        <StarTile id="bosh" />
        <TongueTile t="es" tone="sky" {...tile} />
        <TongueTile t="ja" tone="mint" {...tile} className="md:max-lg:hidden" />
      </section>

      <nav aria-label={d.useful} className="@container border-b-[3px] border-ink">
        <ul className="grid grid-cols-2 @max-[17rem]:grid-cols-1 @min-[60rem]:grid-cols-4">
          {tasks.map((t) => (
            <li key={t.to} className="border-line even:border-l-2 nth-[n+3]:border-t-2 @min-[60rem]:border-t-0! @min-[60rem]:not-first:border-l-2">
              <Link href={href(l, t.to)} className="group flex h-full flex-col justify-between gap-5 p-4 transition-colors duration-150 hover:bg-mint active:bg-mint sm:p-6 lg:py-8 lg:nth-1:pl-[var(--gut)]">
                <span><span className="block text-lg leading-[1.15] font-bold tracking-[-0.02em] sm:text-2xl">{t.name}</span><span className="mt-2 block text-[0.9375rem] leading-snug text-muted group-hover:text-ink sm:text-base">{t.hint}</span></span>
                <ArrowRight size={24} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1.5" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Tongues l={l} d={d} programs={programs} />

      <section>
        <div className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-9 lg:pb-12"><h2 className="h-big">{d.life}</h2><More to={href(l, '/yangiliklar')}>{d.allNews}</More></div>
        {lead ? (
          <div className="grid grid-cols-2 md:grid-cols-4">
            <Main p={lead} l={l} />
            {stories.map((p, i) => <Story key={p.slug} p={p} l={l} tone={(['sand', 'leaf', 'sky', 'mint'] as const)[i]!} flip={i === 1} className={i === 2 ? 'max-md:[&>:first-child]:order-none' : i === 3 ? 'max-md:[&>:first-child]:order-last' : ''} />)}
          </div>
        ) : <p className="wrap text-muted">{d.noPosts}</p>}
      </section>

      <section className="wrap @container py-20 lg:py-32">
        <div className={`grid gap-x-16 gap-y-16 ${soon.length ? '@min-[64rem]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]' : ''}`}>
          {soon.length > 0 && (
            <div>
              <h2 className="h-big mb-9 lg:mb-12">{d.soon}</h2>
              <ul className="border-t-[3px] border-ink">
                {soon.map((p) => {
                  const at = dayTime(l, p.eventAt!), [name, what] = split(p.title);
                  return (
                    <li key={p.slug} className="group relative grid grid-cols-[4.75rem_minmax(0,1fr)] items-start gap-x-4 border-b-2 border-ink py-5 transition-colors duration-150 hover:bg-mint @min-[36rem]:grid-cols-[11.5rem_minmax(0,1fr)_auto] @min-[36rem]:items-center @min-[36rem]:gap-x-6 @min-[36rem]:pr-4">
                      <time dateTime={p.eventAt!} className="flex flex-col gap-x-2.5 @min-[36rem]:flex-row @min-[36rem]:items-baseline"><span className="text-[clamp(2.75rem,4.4vw,4.5rem)] leading-[0.9] font-extrabold tracking-[-0.05em] tabular-nums">{at.day}</span><span className="text-[0.9375rem] font-semibold">{at.month}</span></time>
                      <div>
                        <h3 className="text-lg leading-[1.2] font-bold tracking-[-0.015em] text-pretty @min-[36rem]:text-xl"><Link href={href(l, `/news/${p.slug}`)} className="after:absolute after:inset-0">{name}</Link></h3>
                        {what && <p className="mt-1 text-[0.9375rem] text-muted group-hover:text-ink">{what}</p>}
                      </div>
                      <p className="col-start-2 mt-1 text-lg font-bold tabular-nums @min-[36rem]:col-start-3 @min-[36rem]:mt-0">{at.time}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div>
            <h2 className={`mb-9 lg:mb-12 ${soon.length ? 'h-sec lg:pt-3' : 'h-big'}`}>{d.announcements}</h2>
            {notes.length ? (
              <ul className={`wall hues ${soon.length ? '' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
                {notes.map((p) => (
                  <li key={p.slug} className="card-link group relative flex flex-col justify-between gap-6 p-5 sm:p-6">
                    <h3 className="text-lg leading-snug font-bold tracking-[-0.015em] text-pretty"><Link href={href(l, `/news/${p.slug}`)} className="line-clamp-4 after:absolute after:inset-0">{p.title}</Link></h3>
                    <time dateTime={p.publishedAt} className="text-[0.9375rem] font-medium text-muted group-hover:text-ink">{shortDate(l, p.publishedAt)}</time>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted">{d.noPosts}</p>}
            <p className="mt-7"><More to={href(l, '/yangiliklar?kind=announcement')}>{d.allAnn}</More></p>
          </div>
        </div>
      </section>

      {rector && (
        <section className="mosaic">
          <div className="tile col-span-3 row-span-3 bg-leaf">{rector.photo && <Img src={rector.photo} alt="" sizes="(min-width: 768px) 38vw, 75vw" className="object-[50%_15%]" />}</div>
          <div className="row-span-3 grid grid-rows-3 md:order-last"><LetterTile c="Ş" tone="sand" /><LetterTile c="é" tone="mint" /><StarTile id="rektor" /></div>
          <div className="say col-span-full justify-center! bg-sky md:col-span-4 md:row-span-3">
            <h2 className="h-fit" style={{ ...fit(d.quick.rector), '--top': '4.4vw', '--cap': '4.75rem' } as CSSProperties}>{d.quick.rector}</h2>
            <p className="mt-6 text-xl leading-snug font-bold">{rector.name}</p><p className="mt-1 text-lg text-ink/80">{rector.role}</p>
            {hours && <p className="mt-3 text-lg"><span className="text-ink/80">{d.hours}: </span><span className="font-semibold">{hours}</span></p>}
            <p className="mt-8 flex flex-wrap gap-2"><Link href={href(l, '/murojaat')} className="btn-main">{d.appeal}</Link><a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-line"><Send size={18} aria-hidden />{d.bot}</a></p>
          </div>
        </section>
      )}

      <Services d={d} items={s.settings.services} />

      <section className="bleed" aria-label={d.about}>
        <dl className="mosaic">
          <div className="on-dark relative col-span-full row-span-2 flex flex-col justify-between gap-6 bg-pine p-[clamp(1rem,2.4vw,2.75rem)] text-white md:col-span-4">
            <dt className="h-big font-extrabold tracking-[-0.035em]">{d.since.replace('{year}', String(st.founded))}</dt>
            <dd className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6"><p className="max-w-[32ch] text-lg text-white/85 lg:text-xl">{d.sinceText}</p><Link href={href(l, '/universitet-haqida')} className="btn-mint">{d.about}</Link></dd>
          </div>
          {fact(num(st.students), d.facts.students, 'mint')}{fact(`${num(st.partners)}+`, d.facts.partners, 'sand')}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="tile col-span-full row-span-2 bg-pine-deep md:order-last md:col-span-4"><img src="/bino-1200.webp" srcSet="/bino-640.webp 640w, /bino-1200.webp 1200w, /bino-2400.webp 2400w" sizes="(min-width: 768px) 50vw, 100vw" alt="" loading="lazy" decoding="async" className="object-[50%_60%]" /></div>
          {fact('201–250', `QS 2026, ${d.linguistics}`, 'sky')}{fact('301–350', `QS 2026, ${d.modernLangs}`, 'deep', 'qs')}
        </dl>
      </section>
    </>
  );
}
