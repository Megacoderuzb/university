'use client';
import { useState, type FormEvent } from 'react';
import { Notice, useMe } from '@/components/admin/shell';
import { call } from '@/lib/admin';

export default function Account() {
  const { me, refresh } = useMe();
  const [pw, setPw] = useState({ ok: false, text: '' }), [tf, setTf] = useState({ ok: false, text: '' }), [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const change = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = e.currentTarget; try { await call('POST', '/auth/password', Object.fromEntries(new FormData(f))); f.reset(); setPw({ ok: true, text: 'Parol almaştirildi. Boşqa qurilmalardagi seanslar yopildi.' }); } catch (x) { setPw({ ok: false, text: (x as { fields?: { next?: string } }).fields?.next ?? (x as Error).message }); } };
  const confirmCode = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); try { await call('POST', '/auth/totp/confirm', Object.fromEntries(new FormData(e.currentTarget))); setSetup(null); await refresh(); setTf({ ok: true, text: 'Ikki bosqiçli kiriş yoqildi.' }); } catch (x) { setTf({ ok: false, text: (x as Error).message }); } };
  return (
    <div className="max-w-xl space-y-8">
      <h1 className="text-3xl font-semibold">Hisobim</h1>
      <section className="space-y-4 rounded-lg bg-paper p-6"><h2 className="text-xl font-semibold">Ikki bosqiçli kiriş</h2>
        <p>{me.totpEnabled ? 'Yoqilgan. Har kirişda telefoningizdagi ilova bergan kod söraladi.' : 'Parol öğirlansa ham hisobingizga kira olişmaydi: har kirişda telefondagi kod ham kerak böladi. Google Authenticator yoki şunga öxşaş ilova örnating.'}</p>
        {!me.totpEnabled && !setup && <button type="button" className="btn-main" onClick={() => call<{ secret: string; uri: string }>('POST', '/auth/totp/start').then(setSetup, (x: Error) => setTf({ ok: false, text: x.message }))}>Yoqiş</button>}
        {setup && <form onSubmit={confirmCode} className="space-y-4"><p>Ilovada “kalitni qölda kiritiş”ni tanlab, şu kalitni yozing (yoki telefonda <a className="tlink" href={setup.uri}>şu havolani</a> oçing):</p><p className="rounded-md bg-mist p-3 font-mono break-all">{setup.secret.match(/.{1,4}/g)!.join(' ')}</p><div><label className="label" htmlFor="c">Ilovadagi 6 xonali kod</label><input id="c" name="code" inputMode="numeric" pattern="\d{6}" required autoComplete="one-time-code" className="field" /></div><button className="btn-main">Tasdiqlaş</button></form>}
        <Notice ok={tf.ok} text={tf.text} /></section>
      <form onSubmit={change} className="space-y-4 rounded-lg bg-paper p-6"><h2 className="text-xl font-semibold">Parolni almaştiriş</h2>
        <div><label className="label" htmlFor="cu">Amaldagi parol</label><input id="cu" name="current" type="password" required autoComplete="current-password" className="field" /></div><div><label className="label" htmlFor="ne">Yangi parol (kamida 12 belgi)</label><input id="ne" name="next" type="password" required minLength={12} autoComplete="new-password" className="field" /></div>
        <Notice ok={pw.ok} text={pw.text} /><button className="btn-main">Almaştiriş</button></form>
      <button type="button" className="btn-line lg:hidden" onClick={() => call('POST', '/auth/logout').finally(() => { location.href = '/admin/kirish'; })}>Çiqiş</button>
    </div>
  );
}
