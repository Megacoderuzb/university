import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import '../../globals.css';
import { AccessRestore } from '@/components/access';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { LiveProvider } from '@/components/live';
import { Reader } from '@/components/reader';
import { loc, site } from '@/lib/api';
import { dict, href, HTML_LANG, LOCALES } from '@/lib/i18n';
import { live } from '@/lib/live';
import { picture } from '@/lib/shots';

type P = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const l = await loc((await params).locale), d = dict(l), path = (await headers()).get('x-path') ?? '/';
  return {
    alternates: { canonical: href(l, path), languages: { ...Object.fromEntries(LOCALES.map((x) => [HTML_LANG[x], href(x, path)])), 'x-default': path }, types: { 'application/rss+xml': [{ url: `/rss/${l}`, title: d.news }] } },
    // Sinov domeni qidiruvga chiqmasin: mazmuni asl saytnikining nusxasi
    robots: process.env.NOINDEX ? { index: false, follow: false } : undefined,
    metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
    title: { default: d.uni, template: `%s | ${d.short}` }, description: d.aboutText,
    icons: { icon: '/logo-128.webp' }, openGraph: { siteName: d.uni, type: 'website', images: [picture('bosh', live().shots).src] },
  };
}

export default async function Layout({ children, params }: P) {
  await connection(); // CSP nonce har so'rovda yangi bo'lishi uchun
  const l = await loc((await params).locale), d = dict(l), s = await site(l);
  return (
    <html lang={HTML_LANG[l]}>
      <body>
        <AccessRestore />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollegeOrUniversity', name: d.uni, alternateName: d.short, url: process.env.SITE_URL, logo: `${process.env.SITE_URL ?? ''}/logo.webp`, foundingDate: String(s.settings.stats.founded), telephone: s.settings.hotline.phone, email: s.settings.emails[0], address: s.settings.buildings[0]?.address[l] ?? s.settings.buildings[0]?.address.uz, sameAs: Object.values(s.settings.social) }).replace(/</g, '\\u003c') }} />
        <a href="#main" className="sr-only z-50 bg-mint p-3 text-pine-deep focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{d.skip}</a>
        <LiveProvider d={d} links={live().links} shots={live().shots}>
        <Header l={l} d={d} menu={s.menu} hotline={s.settings.hotline} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer l={l} d={d} s={s.settings} />
        <Reader d={d} />
        </LiveProvider>
      </body>
    </html>
  );
}
