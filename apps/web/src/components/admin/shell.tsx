'use client';
import { FileText, Inbox, LogOut, Newspaper, UserCog, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { call, setCsrf, type Me } from '@/lib/admin';

const Ctx = createContext<{ me: Me; refresh: () => Promise<void> } | null>(null);
export const useMe = () => useContext(Ctx)!;
const NAV = [
  { to: '/admin/yangiliklar', name: 'Yangiliklar', icon: Newspaper, roles: ['admin', 'editor'] },
  { to: '/admin/sahifalar', name: 'Sahifalar', icon: FileText, roles: ['admin', 'editor'] },
  { to: '/admin/murojaatlar', name: 'Murojaatlar', icon: Inbox, roles: ['admin', 'reception'] },
  { to: '/admin/foydalanuvchilar', name: 'Foydalanuvçilar', icon: Users, roles: ['admin'] },
  { to: '/admin/hisob', name: 'Hisobim', icon: UserCog, roles: ['admin', 'editor', 'reception'] },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname(), router = useRouter(), login = path === '/admin/kirish';
  const [me, setMe] = useState<Me | null>(null), [error, setError] = useState('');
  const refresh = async () => { const m = await call<Me>('GET', '/auth/me'); setCsrf(m.csrfToken); setMe(m); };
  useEffect(() => { if (!login) refresh().catch((e) => (e.status === 401 ? router.replace('/admin/kirish') : setError(e.message))); }, [login]);
  if (login) return children;
  if (!me) return <p className="p-10">{error || 'Yuklanmoqda…'}</p>;
  const items = NAV.filter((n) => n.roles.includes(me.role));
  const here = NAV.find((n) => path.startsWith(n.to));
  return (
    <Ctx value={{ me, refresh }}>
      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
        <aside className="on-dark flex flex-col bg-pine-deep text-white lg:sticky lg:top-0 lg:h-dvh">
          <Link href="/" className="hidden px-6 py-6 font-display text-lg font-semibold lg:block">ÖzDJTU sayti</Link>
          <nav className="flex overflow-x-auto lg:flex-1 lg:flex-col lg:px-3">
            {items.map(({ to, name, icon: I }) => <Link key={to} href={to} aria-current={here?.to === to ? 'page' : undefined} className={`flex min-h-12 shrink-0 items-center gap-3 px-4 lg:rounded-md lg:px-3 ${here?.to === to ? 'bg-pine font-medium text-mint' : 'transition-colors duration-150 hover:bg-pine'}`}><I size={18} aria-hidden />{name}</Link>)}
          </nav>
          <div className="hidden p-6 text-sm lg:block"><p>{me.fullName}</p><button type="button" className="mt-2 flex min-h-11 items-center gap-2 hover:text-mint" onClick={() => call('POST', '/auth/logout').finally(() => { location.href = '/admin/kirish'; })}><LogOut size={16} aria-hidden />Çiqiş</button></div>
        </aside>
        <main className="min-w-0 p-5 sm:p-8">
          {!me.totpEnabled && me.role !== 'editor' && here?.to !== '/admin/hisob' && <p className="mb-6 rounded-md bg-paper px-4 py-3">Hisobingizda ikki bosqiçli kiriş yoqilmagan. <Link className="tlink" href="/admin/hisob">Yoqiş</Link></p>}
          {!here || here.roles.includes(me.role) ? children : <p>Bu bölim uçun ruxsatingiz yöq.</p>}
        </main>
      </div>
    </Ctx>
  );
}

export const Notice = ({ ok, text }: { ok?: boolean; text: string }) => text ? <p role={ok ? 'status' : 'alert'} className={`rounded-md px-4 py-3 font-medium ${ok ? 'bg-[#d8f3ea] text-pine' : 'bg-[#fbe3e1] text-[#8c1d19]'}`}>{text}</p> : null;
export const when = (s: string) => new Date(s).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' });
export function Steps({ page, total, size, go }: { page: number; total: number; size: number; go: (p: number) => void }) {
  const last = Math.max(1, Math.ceil(total / size));
  return last > 1 ? <div className="mt-5 flex items-center gap-3"><button type="button" className="btn-line" disabled={page <= 1} onClick={() => go(page - 1)}>Oldingi</button><span>{page} / {last}</span><button type="button" className="btn-line" disabled={page >= last} onClick={() => go(page + 1)}>Keyingi</button></div> : null;
}
