'use client';
import { BookOpen, CalendarCheck, Contact, FileText, GraduationCap, Handshake, Image, Images, Inbox, Landmark, Languages, LayoutDashboard, ListTree, LogOut, Menu, Network, Newspaper, Search, Settings, UserCog, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { call, setCsrf, type Me } from '@/lib/admin';
import { DialogHost } from './dialog';

const Ctx = createContext<{ me: Me; refresh: () => Promise<void> } | null>(null);
export const useMe = () => useContext(Ctx)!;
const ALL = ['admin', 'editor', 'reception'], EDIT = ['admin', 'editor'], ADMIN = ['admin'];
const NAV = [
  { group: '', to: '/admin', name: 'Boş sahifa', icon: LayoutDashboard, roles: ALL },
  { group: 'Kontent', to: '/admin/yangiliklar', name: 'Yangiliklar', icon: Newspaper, roles: EDIT },
  { group: 'Kontent', to: '/admin/sahifalar', name: 'Sahifalar', icon: FileText, roles: EDIT },
  { group: 'Kontent', to: '/admin/yozuvlar', name: 'Sayt yozuvlari', icon: Languages, roles: ADMIN },
  { group: 'Kontent', to: '/admin/suratlar', name: 'Sayt suratlari', icon: Image, roles: ADMIN },
  { group: 'Kontent', to: '/admin/fayllar', name: 'Fayllar', icon: Images, roles: EDIT },
  { group: 'Universitet', to: '/admin/qabul', name: 'Qabul va kontrakt', icon: CalendarCheck, roles: ADMIN },
  { group: 'Universitet', to: '/admin/xodimlar', name: 'Xodimlar', icon: Contact, roles: EDIT },
  { group: 'Universitet', to: '/admin/fakultetlar', name: 'Fakultetlar', icon: Landmark, roles: EDIT },
  { group: 'Universitet', to: '/admin/kafedralar', name: 'Kafedralar', icon: BookOpen, roles: EDIT },
  { group: 'Universitet', to: '/admin/dasturlar', name: 'Ta’lim dasturlari', icon: GraduationCap, roles: EDIT },
  { group: 'Universitet', to: '/admin/tuzilma', name: 'Tuzilma', icon: Network, roles: ADMIN },
  { group: 'Universitet', to: '/admin/hamkorlar', name: 'Xalqaro hamkorlar', icon: Handshake, roles: ADMIN },
  { group: 'Boşqaruv', to: '/admin/murojaatlar', name: 'Murojaatlar', icon: Inbox, roles: ['admin', 'reception'] },
  { group: 'Boşqaruv', to: '/admin/menyu', name: 'Menyu bölimlari', icon: ListTree, roles: ADMIN },
  { group: 'Boşqaruv', to: '/admin/qidiruv', name: 'Qidiruv sözlari', icon: Search, roles: ADMIN },
  { group: 'Boşqaruv', to: '/admin/sozlamalar', name: 'Sayt sozlamalari', icon: Settings, roles: ADMIN },
  { group: 'Boşqaruv', to: '/admin/foydalanuvchilar', name: 'Foydalanuvçilar', icon: Users, roles: ADMIN },
  { group: 'Boşqaruv', to: '/admin/hisob', name: 'Hisobim', icon: UserCog, roles: ALL },
];
const GROUPS = [...new Set(NAV.map((n) => n.group))];

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname(), router = useRouter(), login = path === '/admin/kirish';
  const [me, setMe] = useState<Me | null>(null), [error, setError] = useState(''), [open, setOpen] = useState(false);
  const refresh = async () => { const m = await call<Me>('GET', '/auth/me'); setCsrf(m.csrfToken); setMe(m); };
  useEffect(() => { if (!login) refresh().catch((e) => (e.status === 401 ? router.replace('/admin/kirish') : setError(e.message))); }, [login]);
  useEffect(() => setOpen(false), [path]);
  if (login) return children;
  if (!me) return <p className="p-10">{error || 'Yuklanmoqda…'}</p>;
  const items = NAV.filter((n) => n.roles.includes(me.role));
  const here = NAV.find((n) => path === n.to || (n.to !== '/admin' && path.startsWith(n.to + '/')));
  return (
    <Ctx value={{ me, refresh }}>
      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
        <aside className="on-dark flex flex-col bg-pine-deep text-white lg:sticky lg:top-0 lg:h-dvh">
          <div className="flex items-center justify-between px-5 py-3 lg:px-6 lg:py-5"><Link href="/" className="font-display text-lg font-semibold">ÖzDJTU sayti</Link>
            <button type="button" className="flex min-h-11 items-center gap-2 lg:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(!open)}><Menu size={20} aria-hidden />Menyu</button></div>
          <div id="admin-nav" className={`${open ? 'block' : 'hidden'} min-h-0 lg:flex lg:flex-1 lg:flex-col`}>
            <nav className="px-3 pb-3 lg:flex-1 lg:overflow-y-auto">
              {GROUPS.map((g) => { const list = items.filter((n) => n.group === g); return list.length > 0 && <div key={g} className="mb-3">{g && <p className="px-3 pt-2 pb-1 text-sm text-white/75">{g}</p>}
                {list.map(({ to, name, icon: I }) => <Link key={to} href={to} aria-current={here?.to === to ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 ${here?.to === to ? 'bg-pine font-medium text-mint' : 'transition-colors duration-150 hover:bg-pine'}`}><I size={18} aria-hidden />{name}</Link>)}</div>; })}
            </nav>
            <div className="border-t border-white/15 px-6 py-4 text-sm"><p>{me.fullName}</p><button type="button" className="mt-1 flex min-h-11 items-center gap-2 hover:text-mint" onClick={() => call('POST', '/auth/logout').finally(() => { location.href = '/admin/kirish'; })}><LogOut size={16} aria-hidden />Çiqiş</button></div>
          </div>
        </aside>
        <main className="min-w-0 px-5 pt-5 sm:px-8 sm:pt-8 [&:not(:has(.sticky.bottom-0))]:pb-8">
          {!me.totpEnabled && me.role !== 'editor' && here?.to !== '/admin/hisob' && <p className="mb-6 rounded-md bg-paper px-4 py-3">Hisobingizda ikki bosqiçli kiriş yoqilmagan. <Link className="tlink" href="/admin/hisob">Yoqiş</Link></p>}
          {!here || here.roles.includes(me.role) ? children : <p>Bu bölim uçun ruxsatingiz yöq.</p>}
        </main>
        <DialogHost />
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
