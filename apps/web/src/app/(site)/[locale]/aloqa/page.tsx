import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Phone, Send } from 'lucide-react';
import { AdmissionHelp } from '@/components/admission';
import { PageHead } from '@/components/heads';
import { Subpages } from '@/components/subpages';
import { yandex } from '@/components/campus';
import { Img, whole } from '@/components/ui';
import { loc, site, tree, type LP, type Site } from '@/lib/api';
import { dial } from '@/lib/contacts';
import { dict, href, type Dict, type Locale } from '@/lib/i18n';
import { live } from '@/lib/live';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(await loc((await params).locale)).contact });
type Building = Site['settings']['buildings'][number];

function Place({ b, l, d, main }: { b: Building; l: Locale; d: Dict; main?: boolean }) {
  const name = b.name[l] ?? b.name.uz ?? '', maps = [['Google Maps', b.map], ['Yandex Maps', yandex(b.map)]] as const;
  return (
    <li className={`${main ? 'grid items-stretch bg-leaf sm:col-span-full lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : 'flex flex-col bg-[var(--hue)]'}`}>
      {b.photo && <div className={`overflow-hidden bg-mist ${main ? 'aspect-[16/9] size-full' : 'aspect-[3/2]'}`}><Img src={b.photo} alt={name} eager={main} sizes={main ? '(min-width: 1024px) 700px, 100vw' : '(min-width: 1024px) 400px, 100vw'} className="size-full object-cover" /></div>}
      <div className={main ? 'self-center p-6 sm:p-8 lg:p-12' : 'p-6 sm:p-7'}>
        <h3 className={`disp leading-[1.05] ${main ? 'text-[clamp(1.9rem,3.6vw,3.5rem)]' : 'text-[1.75rem]'}`}>{name}</h3>
        <address className="mt-3 space-y-2 not-italic">
          <p className={main ? 'max-w-[36ch] text-lg' : ''}>{whole(b.address[l] ?? b.address.uz)}</p>
          <p><a className="tlink inline-flex min-h-11 items-center gap-2 font-medium" href={dial(b.phone.replace(/[^+\d]/g, ''))}><Phone size={17} aria-hidden />{b.phone}</a></p>
        </address>
        <p className="mt-2 flex flex-wrap gap-2">{maps.map(([n, url]) => url && <a key={n} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${n}: ${name}`} className="btn-line"><MapPin size={16} aria-hidden />{n}</a>)}</p>
      </div>
    </li>
  );
}

export default async function Contact({ params }: LP) {
  const l = await loc((await params).locale), d = dict(l), [{ settings: s }, pages] = await Promise.all([site(l), tree(l)]);
  const title = (slug: string) => pages.find((p) => p.slug === slug)?.title;
  const more = ([['/rektorat', title('rektorat')], ['/boelimlar', title('boelimlar')], ['/fakultetlar-va-kafedralar', d.facultiesAll], ['/staff', d.staffT], ['/oequv-binolari', title('oequv-binolari')]] as const).flatMap(([to, t]) => (t ? [{ title: t, to: href(l, to) }] : []));
  return (
    <>
      <PageHead l={l} d={d} title={d.contact} crumbs={[{ name: d.contact }]} shot="bino" big>
        <div className="mt-8 grid gap-x-10 gap-y-7 min-[100rem]:grid-cols-2">
          <section><h2 className="text-base font-semibold! tracking-normal! text-onsoft">{d.hotline}</h2><p className="mt-1"><a className="qlink font-display text-[clamp(1.6rem,2.7vw,2.5rem)] leading-tight inline-block tabular-nums hover:text-onhi" href={dial(s.hotline.phone.replace(/[^+\d]/g, ''))}>{s.hotline.phone}</a></p>{s.hotline.ext && <p className="mt-1.5 text-onsoft">{d.ext}: {s.hotline.ext}</p>}</section>
          <section><h2 className="text-base font-semibold! tracking-normal! text-onsoft">{d.emails}</h2><ul className="mt-1">{s.emails.map((e) => <li key={e}><a className="qlink inline-block py-1.5 underline decoration-current/40 hover:text-onhi" href={`mailto:${e}`}>{e}</a></li>)}</ul></section>
          <div className="flex flex-wrap gap-2 min-[100rem]:col-span-full">
            <Link href={href(l, '/murojaat')} className="btn-mint">{d.appeal}</Link>
            <a href={live().links.rectorBot} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Send size={17} aria-hidden />{d.bot}</a>
          </div>
        </div>
      </PageHead>
      <div className="wrap space-y-16 pt-12 lg:space-y-24 lg:pt-16">
        <section aria-labelledby="binolar">
          <h2 id="binolar" className="h-big mb-9">{d.buildings}</h2>
          <ul className="wall hues sm:grid-cols-2 lg:grid-cols-3">{s.buildings.map((b, i) => <Place key={i} b={b} l={l} d={d} main={!i} />)}</ul>
        </section>
        <div className="grid gap-x-16 gap-y-12 panes lg:grid-cols-[minmax(0,1fr)_min(26rem,42%)]">
          <Subpages d={d} title={d.whoTo} list={more} />
          <AdmissionHelp a={s.admission} l={l} d={d} />
        </div>
      </div>
    </>
  );
}
