import type { Metadata } from 'next';
import Link from 'next/link';
import { Gallery } from '@/components/gallery';
import { PageHead } from '@/components/heads';
import { Share } from '@/components/share';
import { read, Text } from '@/components/text';
import { Img } from '@/components/ui';
import { api, loc, type LP, type PostFull } from '@/lib/api';
import { date, dayTime, dict, href } from '@/lib/i18n';
import { story } from '@/lib/prose';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = await loc(locale); return { l, p: await api<PostFull>(`/posts/${encodeURIComponent(decodeURIComponent(slug))}`, l) }; };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await load(params);
  return { title: p.title, description: p.excerpt, openGraph: { type: 'article', title: p.title, publishedTime: p.publishedAt, ...(p.cover && { images: [p.cover] }) } };
}

export default async function Article({ params }: P) {
  const { l, p } = await load(params), d = dict(l);
  const kinds = { news: d.news, event: d.events, announcement: d.announcements, statement: d.statements };
  const base = process.env.SITE_URL ?? 'http://localhost:3000', url = base + href(l, `/news/${p.slug}`);
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: p.title, datePublished: p.publishedAt, inLanguage: l === 'cn' ? 'zh' : l, mainEntityOfPage: url, image: p.cover ? [base + p.cover] : undefined, publisher: { '@type': 'CollegeOrUniversity', name: d.uni, logo: `${base}/logo.webp` } };
  const { html, shots } = story(p.body), doc = read(html, l, p.title), poster = p.kind !== 'news' && p.cover, wide = !!p.cover && !poster, at = p.eventAt && dayTime(l, p.eventAt);
  // Surat matnning o'zi bo'lsa (skaner qilingan e'lon), u kesilmasdan chiqadi
  const pics = doc.blocks.length ? shots.filter((x) => x !== p.cover) : [], sheet = doc.blocks.length ? [] : shots;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <PageHead l={l} d={d} title={p.title} crumbs={[{ name: kinds[p.kind], to: `/yangiliklar?kind=${p.kind}` }]} cover={wide ? p.cover! : undefined}>
        <p className="mt-5 text-lg font-semibold text-onhi"><time dateTime={p.publishedAt}>{date(l, p.publishedAt)}</time></p>
      </PageHead>
      <article className="wrap pt-10 lg:pt-16">
        <div className="grid gap-x-16 gap-y-14 panes lg:grid-cols-[minmax(0,1fr)_min(24rem,32%)]">
          <div className="min-w-0">
            {at && p.eventAt && (
              <dl className="mb-9 flex max-w-[72ch] flex-wrap gap-x-14 gap-y-5 r-panel bg-mint p-6 sm:p-8">
                <div><dt className="font-semibold">{d.when}</dt><dd className="mt-1 text-[clamp(1.6rem,2.6vw,2.5rem)] leading-tight disp">{date(l, p.eventAt)}</dd></div>
                <div><dt className="font-semibold">{d.time}</dt><dd className="mt-1 text-[clamp(1.6rem,2.6vw,2.5rem)] leading-tight disp tabular-nums">{at.time}</dd></div>
              </dl>
            )}
            <Text doc={doc} d={d} untranslated={p.untranslated} />
            {sheet.map((src) => <Img key={src} src={src} alt={p.title} sizes="(min-width: 1024px) 820px, 100vw" className="mb-6 h-auto w-full rounded-xl" />)}
            {pics.length > 0 && <Gallery shots={pics} name={p.title} d={{ photos: d.photos, close: d.close, prev: d.prev, next: d.next }} />}
            <Share d={{ share: d.share, copyLink: d.copyLink, copied: d.copied, print: d.print }} url={url} title={p.title} />
          </div>
          <div className="space-y-10">
            {poster && !sheet.length && <a href={poster} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-mist"><Img src={poster} alt={p.title} sizes="(min-width: 1024px) 320px, 100vw" className="h-auto w-full" /></a>}
            {p.more.length > 0 && (
              <section aria-labelledby="boshqa">
                <h2 id="boshqa" className="pt-4 pb-4 text-2xl leading-tight">{d.more}</h2>
                <ul className="wall">
                  {p.more.map((m) => (
                    <li key={m.slug} className="card-link group relative flex items-stretch">
                      {m.kind === 'news' && m.cover && <Img src={m.cover} alt="" sizes="120px" className="min-h-28 w-28 shrink-0 bg-pine object-cover" />}
                      <div className="min-w-0 self-center p-4"><Link href={href(l, `/news/${m.slug}`)} className="line-clamp-4 text-[0.9375rem] leading-snug font-bold break-words after:absolute after:inset-0">{m.title}</Link>{m.excerpt && p.more.some((x) => x !== m && x.title === m.title) && <p className="mt-1 line-clamp-2 text-sm text-muted">{m.excerpt}</p>}<time dateTime={m.eventAt ?? m.publishedAt} className="mt-1 block text-sm text-muted">{date(l, m.eventAt ?? m.publishedAt)}</time></div>
                    </li>
                  ))}
                </ul>
                <Link href={href(l, `/yangiliklar?kind=${p.kind}`)} className="tlink mt-3 inline-flex min-h-11 items-center">{p.kind === 'news' ? d.allNews : p.kind === 'announcement' ? d.allAnn : p.kind === 'statement' ? d.allStatements : d.events}</Link>
              </section>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
