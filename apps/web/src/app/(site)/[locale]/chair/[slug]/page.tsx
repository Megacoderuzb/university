import type { Metadata } from 'next';
import { PageHead } from '@/components/heads';
import { SideNav } from '@/components/side';
import { Lead } from '@/components/team';
import { hasToc, read, Text, TocSide, TocTop } from '@/components/text';
import { TongueLinks } from '@/components/tongues';
import { PEOPLE, PersonCard, Tabs } from '@/components/ui';
import { api, loc, type Chair, type LP } from '@/lib/api';
import { dict, href, position } from '@/lib/i18n';
import { intro } from '@/lib/intro';
import { facultyShot } from '@/lib/shots';
import { taughtAt } from '@/lib/tongues';

type P = LP<{ slug: string }>;
const load = async (params: P['params']) => { const { locale, slug } = await params, l = await loc(locale); return { l, c: await api<Chair>(`/chairs/${encodeURIComponent(slug)}`, l) }; };
export const generateMetadata = async ({ params }: P): Promise<Metadata> => ({ title: (await load(params)).c.name });

const HEAD = 'Kafedra mudiri', POSTS = ['Professor', 'Dotsent', 'Katta öqituvçi', 'Assistent', 'Stajer-öqituvçi'];

export default async function ChairPage({ params }: P) {
  const { l, c } = await load(params), d = dict(l), text = read(c.body, l, c.name, c.faculty?.name ?? ''), known = c.staff.find((m) => m.position === HEAD), rest = c.staff.filter((m) => m !== known);
  // Matnda boshqa mudir yozilgan bo'lsa, uning telefoni va qabul vaqti hozirgi mudirning kartasiga o'tmaydi
  const { card, doc } = !known || c.named ? intro(text) : { card: null, doc: text }, aside = c.near.length > 1 || hasToc(doc);
  const head = known ? { name: known.name, photo: known.photo, href: `/teacher/${known.id}`, email: known.email } : card?.name ? { name: card.name, photo: null } : null;
  // Lavozimlar kattasidan boshlab, guruhda lavozim takrorlanmaydi
  const groups = [...POSTS.map((post) => ({ title: d.posts[post] ?? post, list: rest.filter((m) => m.position === post).map((m) => ({ ...m, position: '' })) })), { title: d.otherStaff, list: rest.filter((m) => !POSTS.includes(m.position)) }].filter((g) => g.list.length);
  const taught = taughtAt(null, [c.slug]);
  return (
    <>
      <PageHead l={l} d={d} title={c.name} crumbs={[{ name: d.facultiesAll, to: '/fakultetlar-va-kafedralar' }, ...(c.faculty ? [{ name: c.faculty.name, to: `/faculty/${c.faculty.slug}` }] : []), { name: c.name }]} shot={facultyShot(c.faculty?.slug ?? '').shot} tongues={taught.map((t) => t.code)}>
        <TongueLinks list={taught} l={l} d={d} />
      </PageHead>
      <Tabs name={c.name} list={[...(head ? [['mudir', position(d, HEAD)] as [string, string]] : []), ...(doc.blocks.length ? [['haqida', d.aboutChair] as [string, string]] : []), ...(groups.length ? [['xodimlar', d.people] as [string, string]] : [])]} />
      <div className={`wrap grid gap-x-14 gap-y-14 pt-10 lg:pt-14 ${aside ? 'panes lg:grid-cols-[minmax(0,1fr)_min(20rem,31%)]' : ''}`}>
        <div className="min-w-0 space-y-14">
          {head && <div id="mudir" className="scroll-mt-24"><Lead m={{ ...head, role: position(d, HEAD), contact: card ?? undefined }} l={l} d={d} small /></div>}
          {doc.blocks.length > 0 && <section id="haqida" className="scroll-mt-24">{!/^<h/.test(doc.blocks[0]!) && <h2 className="h-sec mb-6">{d.aboutChair}</h2>}<TocTop doc={doc} d={d} /><Text doc={doc} d={d} untranslated={c.untranslated} short={groups.length > 0} /></section>}
          {groups.length > 0 && (
            <section id="xodimlar" className="scroll-mt-24">
              <h2 className="h-sec mb-7">{d.people}</h2>
              <div className="space-y-10">
                {groups.map((g) => (
                  <div key={g.title}>
                    <h3 className="mb-4 flex items-baseline justify-between gap-3 pt-3 text-2xl title">{g.title}<span className="tabular-nums">{g.list.length}</span></h3>
                    <ul className={PEOPLE}>{g.list.map((m) => <PersonCard key={m.id} m={m} l={l} d={d} />)}</ul>
                  </div>
                ))}
              </div>
            </section>
          )}
          {!doc.blocks.length && !c.staff.length && <p className="text-muted">{d.empty}</p>}
        </div>
        {aside && (
          <div className="space-y-6">
            {c.faculty && c.near.length > 1 && (
              <SideNav title={c.faculty.name} to={href(l, `/faculty/${c.faculty.slug}`)} items={c.near.map((x) => ({ title: x.name, to: href(l, `/chair/${x.slug}`), on: x.slug === c.slug }))} more={d.all} />
            )}
            <TocSide doc={doc} d={d} />
          </div>
        )}
      </div>
    </>
  );
}
