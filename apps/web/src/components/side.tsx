import Link from 'next/link';

/** Yon ustundagi qo'shni sahifalar kartasi: turgan sahifa belgilanadi */
export function SideNav({ title, to, items }: { title: string; to?: string; items: { title: string; to: string; on: boolean }[] }) {
  return (
    <nav aria-label={title} className="no-print rounded-2xl bg-mist p-3 sm:p-4">
      <h2 className="px-3 pt-2 pb-2.5 font-sans leading-snug font-semibold">{to ? <Link href={to} className="qlink hover:text-link">{title}</Link> : title}</h2>
      <ul className="space-y-0.5 text-[0.9375rem]">{items.map((i) => <li key={i.to}><Link href={i.to} aria-current={i.on ? 'page' : undefined} className="near">{i.title}</Link></li>)}</ul>
    </nav>
  );
}
