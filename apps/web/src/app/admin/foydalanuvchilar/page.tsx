'use client';
import { useState, type FormEvent } from 'react';
import { Notice, useMe, when } from '@/components/admin/shell';
import { call, useData } from '@/lib/admin';

type U = { id: string; email: string; fullName: string; role: string; active: boolean; totpEnabled: boolean };
const ROLES: Record<string, string> = { admin: 'Administrator', editor: 'Muharrir', reception: 'Qabulxona' };
const ACTIONS: Record<string, string> = { login: 'tizimga kirdi', login_failed: 'kira olmadi', password_changed: 'parolni özgartirdi', totp_enabled: 'ikki bosqiçli kirişni yoqdi', post_created: 'xabar yaratdi', post_updated: 'xabarni özgartirdi', post_deleted: 'xabarni öçirdi', page_created: 'sahifa yaratdi', page_updated: 'sahifani özgartirdi', media_uploaded: 'fayl yukladi', user_created: 'foydalanuvçi qöşdi', user_updated: 'foydalanuvçini özgartirdi', appeal_viewed: 'murojaatni oçdi', appeal_in_review: 'murojaatni körib çiqişga oldi', appeal_extended: 'murojaat muddatini uzaytirdi', appeal_answered: 'murojaatga javob berdi', appeal_rejected: 'murojaatni körmasdan qoldirdi' };
export default function UsersPage() {
  const { me } = useMe(), { data, error, reload } = useData<U[]>('/admin/users'), log = useData<{ id: number; action: string; entityId: string | null; entity: string | null; ip: string | null; createdAt: string; user: string | null }[]>('/admin/users/audit').data;
  const [msg, setMsg] = useState({ ok: false, text: '' });
  const run = async (f: () => Promise<unknown>, ok: string) => { try { await f(); setMsg({ ok: true, text: ok }); reload(); return true; } catch (e) { const x = (e as { fields?: Record<string, string> }).fields; setMsg({ ok: false, text: (x && Object.values(x)[0]) || (e as Error).message }); return false; } };
  const add = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = e.currentTarget; if (await run(() => call('POST', '/admin/users', Object.fromEntries(new FormData(f))), 'Foydalanuvçi qöşildi.')) f.reset(); };
  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-semibold">Foydalanuvçilar</h1><Notice text={error} /><Notice ok={msg.ok} text={msg.text} />
      {data && <ul className="divide-y divide-line rounded-lg bg-paper">{data.map((u) => <li key={u.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"><div className={u.active ? '' : 'opacity-60'}><p className="font-medium">{u.fullName}</p><p className="text-sm text-muted">{u.email}, {ROLES[u.role]}{u.totpEnabled ? ', ikki bosqiçli kiriş yoqilgan' : ''}{u.active ? '' : ', bloklangan'}</p></div>{u.id !== me.id && <button type="button" className="btn-line" onClick={() => run(() => call('PATCH', `/admin/users/${u.id}`, { active: !u.active }), 'Saqlandi.')}>{u.active ? 'Bloklaş' : 'Blokdan çiqariş'}</button>}</li>)}</ul>}
      <form onSubmit={add} className="grid max-w-3xl gap-4 rounded-lg bg-paper p-5 sm:grid-cols-2"><h2 className="text-xl font-semibold sm:col-span-2">Yangi foydalanuvçi</h2>
        <div><label className="label" htmlFor="fn">Ism, familiya</label><input id="fn" name="fullName" required minLength={3} className="field" /></div><div><label className="label" htmlFor="em">Elektron poçta</label><input id="em" name="email" type="email" required className="field" /></div>
        <div><label className="label" htmlFor="rl">Huquqi</label><select id="rl" name="role" className="field"><option value="editor">Muharrir: yangilik va sahifalar</option><option value="reception">Qabulxona: murojaatlar</option><option value="admin">Administrator: hammasi</option></select></div><div><label className="label" htmlFor="pw">Vaqtinçalik parol (kamida 12 belgi)</label><input id="pw" name="password" type="password" autoComplete="new-password" required minLength={12} className="field" /></div>
        <button className="btn-main justify-self-start">Qöşiş</button></form>
      {log && <section><h2 className="mb-3 text-xl font-semibold">Oxirgi amallar</h2><ul className="divide-y divide-line rounded-lg bg-paper text-sm">{log.map((x) => <li key={x.id} className="grid gap-x-5 px-5 py-2.5 sm:grid-cols-[8rem_1fr_9rem]"><span className="text-muted tabular-nums">{when(x.createdAt)}</span><span>{x.user ?? 'Öçirilgan foydalanuvçi'} {ACTIONS[x.action] ?? x.action}{x.entityId && x.entity !== 'user' && x.entity !== 'media' ? ` (№${x.entityId})` : ''}</span><span className="text-muted">{x.ip}</span></li>)}</ul></section>}
    </div>
  );
}
