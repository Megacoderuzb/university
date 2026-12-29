import type { Metadata } from 'next';
import { Cookie, FileText, Lock, Target, UserCheck } from 'lucide-react';
import { PageHead } from '@/components/heads';
import { loc, type LP } from '@/lib/api';
import { dict } from '@/lib/i18n';
import { privacyText } from '@/lib/privacy';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(await loc((await params).locale)).privacy });

const ICONS = [FileText, Target, Lock, Cookie, UserCheck];
/** Matndagi pochta manzili bosiladigan bo'ladi */
const linkMail = (t: string) => t.split(/([\w.]+@[\w.]+\w)/).map((x, i) => (i % 2 ? <a key={i} href={`mailto:${x}`}>{x}</a> : x));

export default async function Privacy({ params }: LP) {
  const l = await loc((await params).locale), d = dict(l);
  return (
    <>
      <PageHead l={l} d={d} title={d.privacy} crumbs={[{ name: d.privacy }]} shot="hujjat" />
      <div className="wrap pt-10 lg:pt-14">
        <div className="wall hues md:grid-cols-2">
          {privacyText(l).map(([h, p], i) => { const Icon = ICONS[i]!; return <section key={h} className="bg-[var(--hue)] p-6 first:md:col-span-2 sm:p-9"><Icon size={34} strokeWidth={1.5} aria-hidden /><h2 className="mt-8 text-[1.75rem] leading-tight">{h}</h2><div className="prose mt-3"><p>{linkMail(p)}</p></div></section>; })}
        </div>
      </div>
    </>
  );
}
