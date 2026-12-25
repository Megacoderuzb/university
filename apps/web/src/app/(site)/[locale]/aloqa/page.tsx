import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Send } from 'lucide-react';
import { PageHead } from '@/components/ui';
import { loc, site, type LP } from '@/lib/api';
import { dict, href, RECTOR_BOT } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).contact });

export default async function Contact({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), s = (await site(l)).settings;
  return (
    <>
      <PageHead l={l} d={d} title={d.contact} crumbs={[{ name: d.contact }]} />
      <div className="wrap grid gap-x-16 gap-y-14 pt-10 lg:grid-cols-[minmax(0,1fr)_min(20rem,35%)] lg:pt-14">
        <section>
          <h2 className="h-sec mb-4">{d.buildings}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {s.buildings.map((b, i) => (
              <li key={i} className="grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[1fr_1.3fr]">
                <h3 className="font-sans text-lg font-semibold">{b.name[l] ?? b.name.uz}</h3>
                <div className="space-y-1.5"><p>{b.address[l] ?? b.address.uz}</p><p><a className="tlink" href={`tel:${b.phone.replace(/\s/g, '')}`}>{b.phone}</a></p>
                  <p><a className="tlink inline-flex items-center gap-1.5" href={b.map} target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden />{d.map}</a></p></div>
              </li>
            ))}
          </ul>
        </section>
        <aside className="space-y-10">
          <section><h2 className="mb-2 text-xl font-semibold">{d.hotline}</h2><p><a className="tlink" href={`tel:${s.hotline.phone.replace(/\s/g, '')}`}>{s.hotline.phone}</a></p><p className="text-muted">{d.ext}: {s.hotline.ext}</p></section>
          <section><h2 className="mb-2 text-xl font-semibold">{d.emails}</h2><ul className="space-y-1.5">{s.emails.map((e) => <li key={e}><a className="tlink" href={`mailto:${e}`}>{e}</a></li>)}</ul></section>
          <div className="grid gap-2">
            <Link href={href(l, '/murojaat')} className="btn-main">{d.appeal}</Link>
            <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-line"><Send size={17} aria-hidden />{d.bot}</a>
          </div>
        </aside>
      </div>
    </>
  );
}
