import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Lines, Portrait } from '@/components/team';
import { Body } from '@/components/text';
import { Crumbs, PersonRow } from '@/components/ui';
import { api, loc, type LP, type Person } from '@/lib/api';
import { contacts } from '@/lib/contacts';
import { dict, href, position } from '@/lib/i18n';

type P = LP<{ id: string }>;
const load = async (params: P['params']) => { const { locale, id } = await params, l = loc(locale); if (!/^\d{1,9}$/.test(id)) notFound(); return { l, p: await api<Person>(`/people/${id}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).p.name });

export default async function PersonPage({ params }: P) {
  const { l, p } = await load(params), d = dict(l), chair = p.positions.find((x) => x.href.startsWith('/chair/')), reach = contacts(p.phone ?? '');
  // Boshqa davlat raqami bo'lsa, yozilgan holicha
  const phones = p.phone && !reach.phones.length ? [{ tel: p.phone.replace(/[^+\d]/g, ''), text: p.phone }] : reach.phones;
  return (
    <>
      <div className="border-b border-line bg-mist">
        <div className="wrap pt-8 pb-10 sm:pt-10 sm:pb-16">
          <Crumbs l={l} d={d} items={[{ name: d.staffT, to: '/staff' }, { name: p.name }]} />
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <Portrait src={p.photo} sizes="128px" className="aspect-square w-28 sm:w-full" />
            <div>
              <h1 className="text-[clamp(min(1.9rem,9vw),3.6vw,3rem)] leading-[1.1] tracking-[-0.015em]">{p.name}</h1>
              {p.positions.length > 0 && <ul className="mt-5 space-y-3">{p.positions.map((x) => <li key={x.href + x.position} className="leading-snug">{x.position && <p className="font-semibold">{position(d, x.position)}</p>}<Link href={href(l, x.href)} className="tlink mt-0.5 inline-block py-0.5">{x.unit}</Link></li>)}</ul>}
              <Lines c={{ ...reach, phones, emails: p.email ? [p.email] : [] }} d={d} className="mt-5 text-base" />
            </div>
          </div>
        </div>
      </div>
      {(p.bio || p.mates.length > 0) && (
        <div className="wrap space-y-14 pt-10 lg:pt-14">
          {p.bio && <Body html={p.bio} l={l} d={d} untranslated={p.untranslated} name={p.name} />}
          {p.mates.length > 0 && (
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                <h2 className="h-sec">{d.mates}</h2>
                {chair && <Link href={href(l, chair.href)} className="tlink group inline-flex min-h-11 items-center gap-2">{d.allMates}<ArrowRight size={18} aria-hidden className="go" /></Link>}
              </div>
              <ul className="grid gap-x-10 gap-y-1 sm:cols-2 lg:cols-3">{p.mates.map((m) => <PersonRow key={m.id} m={m} l={l} />)}</ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
