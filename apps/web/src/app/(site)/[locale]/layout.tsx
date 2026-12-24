import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import '../../globals.css';
import { AccessRestore } from '@/components/access';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { loc, site } from '@/lib/api';
import { dict, HTML_LANG } from '@/lib/i18n';

type P = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = dict(loc((await params).locale));
  return {
    metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
    title: { default: d.uni, template: `%s | ${d.short}` }, description: d.aboutText,
    icons: { icon: '/logo.webp' }, openGraph: { siteName: d.uni, type: 'website', images: ['/logo.webp'] },
  };
}

export default async function Layout({ children, params }: P) {
  await connection(); // CSP nonce har so'rovda yangi bo'lishi uchun
  const l = loc((await params).locale), d = dict(l), s = await site(l);
  return (
    <html lang={HTML_LANG[l]}>
      <body>
        <AccessRestore />
        <a href="#main" className="sr-only z-50 bg-mint p-3 text-pine-deep focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{d.skip}</a>
        <Header l={l} d={d} menu={s.menu} hotline={s.settings.hotline} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer l={l} d={d} s={s.settings} />
      </body>
    </html>
  );
}
