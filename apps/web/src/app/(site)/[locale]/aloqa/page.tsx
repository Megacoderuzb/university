import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Phone, Send } from 'lucide-react';
import { AdmissionHelp } from '@/components/admission';
import { Subpages } from '@/components/subpages';
import { Img, PageHead } from '@/components/ui';
import { loc, site, tree, type LP, type Site } from '@/lib/api';
import { dial } from '@/lib/contacts';
import { dict, href, RECTOR_BOT, type Dict, type Locale } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).contact });
type Building = Site['settings']['buildings'][number];

/** Google havolasida koordinata bo'lsa, xuddi shu joy Yandex xaritasida ham ochiladi */
const yandex = (map: string) => { const m = /[?&]q(?:uery)?=(-?\d+\.\d+),(-?\d+\.\d+)/.exec(map); return m && `https://yandex.uz/maps/?ll=${m[2]}%2C${m[1]}&pt=${m[2]}%2C${m[1]}&z=17`; };

function Place({ b, l, d, main }: { b: Building; l: Locale; d: Dict; main?: boolean }) {
  const name = b.name[l] ?? b.name.uz ?? '', maps = [['Google Maps', b.map], ['Yandex Maps', yandex(b.map)]] as const;
  return (
    <li className={main ? 'grid items-center gap-x-12 gap-y-6 sm:col-span-full lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : 'flex flex-col gap-y-5'}>
      {b.photo && <div className={`overflow-hidden rounded-xl bg-mist ${main ? 'aspect-[16/9]' : 'aspect-[3/2]'}`}><Img src={b.photo} alt={name} eager={main} sizes={main ? '(min-width: 1024px) 700px, 100vw' : '(min-width: 1024px) 400px, 100vw'} className="size-full scale-[1.02] object-cover" /></div>}
      <div>
        <h3 className={`font-display font-normal leading-tight ${main ? 'text-[clamp(1.75rem,3vw,2.25rem)]' : 'text-2xl'}`}>{name}</h3>
        <address className="mt-3 space-y-2 not-italic">
          <p className={main ? 'max-w-[36ch] text-lg' : ''}>{b.address[l] ?? b.address.uz}</p>
          <p><a className="tlink inline-flex min-h-11 items-center gap-2 font-medium" href={dial(b.phone.replace(/[^+\d]/g, ''))}><Phone size={17} aria-hidden />{b.phone}</a></p>
        </address>
        <p className="mt-2 flex flex-wrap gap-2">{maps.map(([n, url]) => url && <a key={n} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${n}: ${name}`} className="btn-line"><MapPin size={16} aria-hidden />{n}</a>)}</p>
      </div>
    </li>
  );
}

export default async function Contact({ params }: LP) {
  const l = loc((await params).locale), d = dict(l), [{ settings: s }, pages] = await Promise.all([site(l), tree(l)]);
  const title = (slug: string) => pages.find((p) => p.slug === slug)?.title;
  const more = ([['/rektorat', title('rektorat')], ['/boelimlar', title('boelimlar')], ['/fakultetlar-va-kafedralar', d.facultiesAll], ['/staff', d.staffT], ['/oequv-binolari', title('oequv-binolari')]] as const).flatMap(([to, t]) => (t ? [{ title: t, to: href(l, to) }] : []));
  return (
    <>
      <PageHead l={l} d={d} title={d.contact} crumbs={[{ name: d.contact }]}>
        <div className="mt-9 grid gap-x-12 gap-y-8 border-t border-line pt-7 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr]">
          <section><h2 className="font-sans text-base text-muted">{d.hotline}</h2><p className="mt-1"><a className="qlink font-display text-[clamp(1.6rem,3vw,2.1rem)] leading-tight whitespace-nowrap tabular-nums hover:text-link" href={dial(s.hotline.phone.replace(/[^+\d]/g, ''))}>{s.hotline.phone}</a></p>{s.hotline.ext && <p className="mt-1.5 text-muted">{d.ext}: {s.hotline.ext}</p>}</section>
          <section><h2 className="font-sans text-base text-muted">{d.emails}</h2><ul className="mt-1">{s.emails.map((e) => <li key={e}><a className="tlink inline-block py-1.5" href={`mailto:${e}`}>{e}</a></li>)}</ul></section>
          <div className="flex flex-wrap items-start gap-2 self-start sm:max-lg:col-span-full lg:flex-col lg:items-stretch">
            <Link href={href(l, '/murojaat')} className="btn-main">{d.appeal}</Link>
            <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-line"><Send size={17} aria-hidden />{d.bot}</a>
          </div>
        </div>
      </PageHead>
      <div className="wrap space-y-16 pt-12 lg:space-y-24 lg:pt-16">
        <section aria-labelledby="binolar">
          <h2 id="binolar" className="h-sec mb-7">{d.buildings}</h2>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-14">{s.buildings.map((b, i) => <Place key={i} b={b} l={l} d={d} main={!i} />)}</ul>
        </section>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_min(26rem,42%)]">
          <Subpages d={d} title={d.whoTo} list={more} />
          <AdmissionHelp a={s.admission} l={l} d={d} />
        </div>
      </div>
    </>
  );
}
