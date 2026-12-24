import type { Metadata } from 'next';
import { AppealDesk } from '@/components/appeal';
import { PageHead } from '@/components/ui';
import { appealText } from '@/lib/appeal-text';
import { loc, site, type LP } from '@/lib/api';
import { dict } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: appealText(loc((await params).locale)).title });

export default async function Reception({ params }: LP) {
  const l = loc((await params).locale), t = appealText(l), h = (await site(l)).settings.hotline;
  return (
    <>
      <PageHead l={l} d={dict(l)} title={t.title} crumbs={[{ name: t.title }]}>
        <p className="mt-4 max-w-[65ch] leading-relaxed">{t.intro}</p>
        <p className="mt-2 max-w-[65ch]">{t.hotline} <a className="tlink whitespace-nowrap" href={`tel:${h.phone.replace(/\s/g, '')}`}>{h.phone}</a></p>
      </PageHead>
      <div className="wrap pt-10"><AppealDesk l={l} t={t} bot={dict(l).bot} /></div>
    </>
  );
}
