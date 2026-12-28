import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import '../../globals.css';
import { AccessRestore } from '@/components/access';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { LookProvider } from '@/components/look';
import { Reader } from '@/components/reader';
import { loc, site } from '@/lib/api';
import { dict, href, HTML_LANG, LOCALES } from '@/lib/i18n';
import { look } from '@/lib/look';

type P = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const l = loc((await params).locale), d = dict(l), path = (await headers()).get('x-path') ?? '/';
  return {
    alternates: { canonical: href(l, path, 'koshin'), languages: { ...Object.fromEntries(LOCALES.map((x) => [HTML_LANG[x], href(x, path, 'koshin')])), 'x-default': path }, types: { 'application/rss+xml': [{ url: `/rss/${l}`, title: d.news }] } },
    // Sinov domeni va /v2, /v3 qidiruvga chiqmasin: mazmuni asosiy manzildagining nusxasi
    robots: process.env.NOINDEX || look() !== 'koshin' ? { index: false, follow: false } : undefined,
    metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
    title: { default: d.uni, template: `%s | ${d.short}` }, description: d.aboutText,
    icons: { icon: '/logo.webp' }, openGraph: { siteName: d.uni, type: 'website', images: ['/campus-1200.webp'] },
  };
}

export default async function Layout({ children, params }: P) {
  await connection(); // CSP nonce har so'rovda yangi bo'lishi uchun
  const l = loc((await params).locale), d = dict(l), view = look(), s = await site(l);
  return (
    <html lang={HTML_LANG[l]} data-look={view}>
      <body>
        <AccessRestore />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollegeOrUniversity', name: d.uni, alternateName: d.short, url: process.env.SITE_URL, logo: `${process.env.SITE_URL ?? ''}/logo.webp`, foundingDate: '1949', telephone: s.settings.hotline.phone, email: s.settings.emails[0], address: s.settings.buildings[0]?.address[l] ?? s.settings.buildings[0]?.address.uz, sameAs: Object.values(s.settings.social) }).replace(/</g, '\\u003c') }} />
        <svg width="0" height="0" aria-hidden className="absolute"><clipPath id="ravoq" clipPathUnits="objectBoundingBox"><path d="M0 1V.577C0 .3 .2526 .2 .5 .004 .7474 .2 1 .3 1 .577V1Z" /></clipPath></svg>
        <a href="#main" className="sr-only z-50 bg-mint p-3 text-pine-deep focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{d.skip}</a>
        <LookProvider look={view}>
        <Header l={l} d={d} menu={s.menu} hotline={s.settings.hotline} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer l={l} d={d} s={s.settings} />
        <Reader d={d} />
        </LookProvider>
      </body>
    </html>
  );
}
