import type { Metadata } from 'next';
import Link from 'next/link';
import { Lead } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { TongueLinks } from '@/components/tongues';
import { PageHead, PersonRow } from '@/components/ui';
import { api, loc, type Chair, type LP } from '@/lib/api';
import { dict, href, position } from '@/lib/i18n';
import { intro } from '@/lib/intro';
import { taughtAt } from '@/lib/tongues';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = loc(locale); return { l, c: await api<Chair>(`/chairs/${encodeURIComponent(slug)}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).c.name });

const HEAD = 'Kafedra mudiri', POSTS = ['Professor', 'Dotsent', 'Katta öqituvçi', 'Assistent', 'Stajer-öqituvçi'];

export default async function ChairPage({ params }: P) {
  const { l, c } = await load(params), d = dict(l), text = read(c.body, l, c.name, c.faculty?.name ?? ''), known = c.staff.find((m) => m.position === HEAD), rest = c.staff.filter((m) => m !== known);
  // Matnda boshqa mudir yozilgan bo'lsa, uning telefoni va qabul vaqti hozirgi mudirning kartasiga o'tmaydi
  const { card, doc } = !known || c.named ? intro(text) : { card: null, doc: text }, aside = c.near.length > 1 || hasToc(doc);
  const head = known ? { name: known.name, photo: known.photo, href: `/teacher/${known.id}`, email: known.email } : card?.name ? { name: card.name, photo: null } : null;
  // Lavozimlar kattasidan boshlab, guruhda lavozim takrorlanmaydi
  const groups = [...POSTS.map((post) => ({ title: d.posts[post] ?? post, list: rest.filter((m) => m.position === post).map((m) => ({ ...m, position: '' })) })), { title: d.otherStaff, list: rest.filter((m) => !POSTS.includes(m.position)) }].filter((g) => g.list.length);
  return (
    <>
      <PageHead l={l} d={d} title={c.name} crumbs={[{ name: d.facultiesAll, to: '/fakultetlar-va-kafedralar' }, ...(c.faculty ? [{ name: c.faculty.name, to: `/faculty/${c.faculty.slug}` }] : []), { name: c.name }]}>
        <TongueLinks list={taughtAt(null, [c.slug])} l={l} d={d} />
      </PageHead>
      <div className={`wrap grid gap-x-14 gap-y-14 pt-10 lg:pt-14 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_min(17rem,30%)]' : ''}`}>
        <div className="min-w-0 space-y-14">
          {head && <Lead m={{ ...head, role: position(d, HEAD), contact: card ?? undefined }} l={l} d={d} />}
          {doc.blocks.length > 0 && <section>{!/^<h/.test(doc.blocks[0]!) && <h2 className="h-sec mb-6">{d.aboutChair}</h2>}<TocTop doc={doc} d={d} /><Text doc={doc} d={d} untranslated={c.untranslated} short={groups.length > 0} /></section>}
          {groups.length > 0 && (
            <section>
              <h2 className="h-sec mb-7">{d.people}</h2>
              <div className="space-y-10">
                {groups.map((g) => (
                  <div key={g.title}>
                    <h3 className="flex items-baseline justify-between gap-4 border-b border-line pb-2 font-semibold text-link">{g.title}<span className="font-normal text-muted tabular-nums">{g.list.length}</span></h3>
                    <ul className="mt-3 grid gap-x-8 sm:cols-2">{g.list.map((m) => <PersonRow key={m.id} m={m} l={l} />)}</ul>
                  </div>
                ))}
              </div>
            </section>
          )}
          {!doc.blocks.length && !c.staff.length && <p className="text-muted">{d.empty}</p>}
        </div>
        {aside && (
          <div className="space-y-10">
            {c.faculty && c.near.length > 1 && (
              <nav aria-label={c.faculty.name} className="no-print">
                <h2 className="mb-3 font-sans leading-snug font-semibold"><Link href={href(l, `/faculty/${c.faculty.slug}`)} className="qlink hover:text-link">{c.faculty.name}</Link></h2>
                <ul className="border-l border-line text-[0.95rem]">{c.near.map((x) => <li key={x.slug}><Link href={href(l, `/chair/${x.slug}`)} aria-current={x.slug === c.slug ? 'page' : undefined} className="side-link">{x.name}</Link></li>)}</ul>
              </nav>
            )}
            <TocSide doc={doc} d={d} />
          </div>
        )}
      </div>
    </>
  );
}
