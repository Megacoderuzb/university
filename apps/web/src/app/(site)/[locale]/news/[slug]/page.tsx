import type { Metadata } from 'next';
import { Share } from '@/components/share';
import { Body } from '@/components/text';
import { Crumbs, Img, PostCard } from '@/components/ui';
import { api, loc, type LP, type PostFull } from '@/lib/api';
import { date, dict, href } from '@/lib/i18n';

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
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <article className="wrap pt-8 lg:pt-12">
        <Crumbs l={l} d={d} items={[{ name: kinds[p.kind], to: `/yangiliklar?kind=${p.kind}` }]} />
        <h1 className="max-w-[34ch] text-[clamp(1.6rem,3.2vw,2.6rem)] leading-tight font-semibold tracking-[-0.015em] break-words">{p.title}</h1>
        <p className="mt-4 text-muted"><time dateTime={p.publishedAt}>{date(l, p.publishedAt)}</time></p>
        <div className="mt-8 grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {p.cover && <Img src={p.cover} alt="" eager sizes="(min-width: 1024px) 660px, 100vw" className="h-auto w-full rounded-xl bg-mist" />}
          <div className={p.cover ? '' : 'lg:col-span-2'}><Body html={p.body} l={l} d={d} untranslated={p.untranslated} /><Share d={{ share: d.share, copyLink: d.copyLink, copied: d.copied, print: d.print }} url={url} title={p.title} /></div>
        </div>
      </article>
      {p.more.length > 0 && <section className="wrap pt-20"><h2 className="h-sec mb-7">{d.more}</h2><div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{p.more.map((m) => <PostCard key={m.slug} p={m} l={l} />)}</div></section>}
    </>
  );
}
