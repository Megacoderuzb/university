import type { Metadata } from 'next';
import Link from 'next/link';
import { Gallery } from '@/components/gallery';
import { Share } from '@/components/share';
import { read, Text } from '@/components/text';
import { Img, PageHead } from '@/components/ui';
import { api, loc, type LP, type PostFull } from '@/lib/api';
import { date, dayTime, dict, href } from '@/lib/i18n';
import { story } from '@/lib/prose';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = loc(locale); return { l, p: await api<PostFull>(`/posts/${encodeURIComponent(decodeURIComponent(slug))}`, l) }; };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await load(params);
  return { title: p.title, description: p.excerpt, openGraph: { type: 'article', title: p.title, publishedTime: p.publishedAt, ...(p.cover && { images: [p.cover] }) } };
}

export default async function Article({ params }: P) {
  const { l, p } = await load(params), d = dict(l);
  const kinds = { news: d.news, event: d.events, announcement: d.announcements };
  const base = process.env.SITE_URL ?? 'http://localhost:3000', url = base + href(l, `/news/${p.slug}`);
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: p.title, datePublished: p.publishedAt, inLanguage: l === 'cn' ? 'zh' : l, mainEntityOfPage: url, image: p.cover ? [base + p.cover] : undefined, publisher: { '@type': 'CollegeOrUniversity', name: d.uni, logo: `${base}/logo.webp` } };
  const { html, shots } = story(p.body), doc = read(html, l, p.title), poster = p.kind !== 'news' && p.cover, wide = !!p.cover && !poster, at = p.eventAt && dayTime(l, p.eventAt);
  // Surat matnning o'zi bo'lsa (skaner qilingan e'lon), u kesilmasdan chiqadi
  const pics = doc.blocks.length ? shots.filter((x) => x !== p.cover) : [], sheet = doc.blocks.length ? [] : shots;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <PageHead l={l} d={d} title={p.title} crumbs={[{ name: kinds[p.kind], to: `/yangiliklar?kind=${p.kind}` }]}>
        <p className={`mt-5 text-white/85 ${wide ? 'pb-10 sm:pb-20' : ''}`}><time dateTime={p.publishedAt}>{date(l, p.publishedAt)}</time></p>
      </PageHead>
      <article className={`wrap ${wide ? '' : 'pt-10 lg:pt-14'}`}>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_min(20rem,30%)]">
          <div className="min-w-0">
            {wide && <Img src={p.cover!} alt="" eager sizes="(min-width: 1024px) 820px, 100vw" className="relative -mt-10 mb-9 max-h-[42rem] w-full rounded-2xl bg-mist object-contain sm:-mt-20" />}
            {at && p.eventAt && (
              <dl className="mb-9 flex max-w-[70ch] flex-wrap gap-x-12 gap-y-4 rounded-xl bg-pine px-6 py-5 text-white">
                <div><dt className="text-sm text-white/75">{d.when}</dt><dd className="mt-1 font-display text-2xl leading-tight">{date(l, p.eventAt)}</dd></div>
                <div><dt className="text-sm text-white/75">{d.time}</dt><dd className="mt-1 font-display text-2xl leading-tight tabular-nums">{at.time}</dd></div>
              </dl>
            )}
            <Text doc={doc} d={d} untranslated={p.untranslated} />
            {sheet.map((src) => <Img key={src} src={src} alt={p.title} sizes="(min-width: 1024px) 820px, 100vw" className="mb-6 h-auto w-full rounded-xl" />)}
            {pics.length > 0 && <Gallery shots={pics} name={p.title} d={{ photos: d.photos, close: d.close, prev: d.prev, next: d.next }} />}
            <Share d={{ share: d.share, copyLink: d.copyLink, copied: d.copied, print: d.print }} url={url} title={p.title} />
          </div>
          <div className={`space-y-10 ${wide ? 'lg:pt-12' : ''}`}>
            {poster && !sheet.length && <a href={poster} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-mist"><Img src={poster} alt={p.title} sizes="(min-width: 1024px) 320px, 100vw" className="h-auto w-full" /></a>}
            {p.more.length > 0 && (
              <section aria-labelledby="boshqa">
                <h2 id="boshqa" className="border-b border-line pb-3 font-sans text-lg font-semibold">{d.more}</h2>
                <ul className="divide-y divide-line">
                  {p.more.map((m) => (
                    <li key={m.slug} className="group relative flex gap-4 py-4">
                      {m.kind === 'news' && m.cover && <Img src={m.cover} alt="" sizes="96px" className="h-16 w-24 shrink-0 rounded-md bg-mist object-cover" />}
                      <div className="min-w-0"><Link href={href(l, `/news/${m.slug}`)} className="qlink line-clamp-3 text-[0.9375rem] leading-snug font-medium break-words after:absolute after:inset-0">{m.title}</Link>{m.excerpt && p.more.some((x) => x !== m && x.title === m.title) && <p className="mt-1 line-clamp-2 text-sm text-muted">{m.excerpt}</p>}<time dateTime={m.eventAt ?? m.publishedAt} className="mt-1 block text-sm text-muted">{date(l, m.eventAt ?? m.publishedAt)}</time></div>
                    </li>
                  ))}
                </ul>
                <Link href={href(l, `/yangiliklar?kind=${p.kind}`)} className="tlink mt-3 inline-flex min-h-11 items-center">{p.kind === 'news' ? d.allNews : p.kind === 'announcement' ? d.allAnn : d.events}</Link>
              </section>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
