import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { PageHead } from '@/components/heads';
import { Lines } from '@/components/team';
import { Body } from '@/components/text';
import { PEOPLE, PersonCard } from '@/components/ui';
import { api, loc, type LP, type Person } from '@/lib/api';
import { contacts } from '@/lib/contacts';
import { dict, href, position } from '@/lib/i18n';

type P = LP<{ id: string }>;
const load = async (params: P['params']) => { const { locale, id } = await params, l = await loc(locale); if (!/^\d{1,9}$/.test(id)) notFound(); return { l, p: await api<Person>(`/people/${id}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).p.name });

export default async function PersonPage({ params }: P) {
  const { l, p } = await load(params), d = dict(l), chair = p.positions.find((x) => x.href.startsWith('/chair/')), reach = contacts(p.phone ?? '');
  // Boshqa davlat raqami bo'lsa, yozilgan holicha
  const phones = p.phone && !reach.phones.length ? [{ tel: p.phone.replace(/[^+\d]/g, ''), text: p.phone }] : reach.phones;
  return (
    <>
      <PageHead l={l} d={d} title={p.name} crumbs={[{ name: d.staffT, to: '/staff' }, { name: p.name }]} portrait={{ src: p.photo, name: p.name }}>
        {p.positions.length > 0 && <ul className="mt-5 space-y-3">{p.positions.map((x) => <li key={x.href + x.position} className="leading-snug">{x.position && <p className="text-lg font-semibold">{position(d, x.position)}</p>}<Link href={href(l, x.href)} className="qlink mt-0.5 inline-block py-0.5 text-onsoft decoration-current/40 hover:text-onhi">{x.unit}</Link></li>)}</ul>}
        <Lines c={{ ...reach, phones, emails: p.email ? [p.email] : [] }} d={d} dark className="mt-6 text-base" />
      </PageHead>
      {(p.bio || p.mates.length > 0) && (
        <div className="wrap space-y-14 pt-10 lg:pt-14">
          {p.bio && <Body html={p.bio} l={l} d={d} untranslated={p.untranslated} name={p.name} />}
          {p.mates.length > 0 && (
            <section>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                <h2 className="h-sec">{d.mates}</h2>
                {chair && <Link href={href(l, chair.href)} className="tlink group inline-flex min-h-11 items-center gap-2">{d.allMates}<ArrowRight size={18} aria-hidden className="go" /></Link>}
              </div>
              <ul className={PEOPLE}>{p.mates.map((m) => <PersonCard key={m.id} m={m} l={l} d={d} />)}</ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
