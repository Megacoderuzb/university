'use client';
import { useState, type FormEvent } from 'react';
import { Notice } from '@/components/admin/shell';
import { Logo } from '@/components/logo';
import { call } from '@/lib/admin';

export default function Login() {
  const [error, setError] = useState(''), [code, setCode] = useState(false), [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await call<{ needCode: boolean }>('POST', '/auth/login', { ...f, code: f.code || undefined });
      if (r.needCode) setCode(true); else { location.href = '/admin'; return; }
    } catch (x) { setError((x as Error).message); }
    setBusy(false);
  }
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-xl bg-paper p-8">
        <Logo className="size-14" /><h1 className="text-2xl font-semibold">Boşqaruv paneliga kiriş</h1>
        <div><label className="label" htmlFor="email">Elektron poçta</label><input id="email" name="email" type="email" required autoComplete="username" className="field" /></div>
        <div><label className="label" htmlFor="password">Parol</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
        {code && <div><label className="label" htmlFor="code">Ilovadagi 6 xonali kod</label><input id="code" name="code" inputMode="numeric" pattern="\d{6}" required autoFocus autoComplete="one-time-code" className="field text-lg tracking-widest" /></div>}
        <Notice text={error} /><button className="btn-main w-full" disabled={busy}>Kiriş</button>
      </form>
    </main>
  );
}
