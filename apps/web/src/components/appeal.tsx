'use client';
import { Copy, Send } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { AppealText } from '@/lib/appeal-text';
import { date, href, RECTOR_BOT, type Locale } from '@/lib/i18n';

type Done = { number: number; code: string; dueAt: string };
type Status = { number: number; status: keyof AppealText['states']; createdAt: string; dueAt: string; answer: string | null };

async function post(url: string, body: unknown): Promise<{ status: number; data: unknown }> {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => null) };
}

export function AppealDesk({ l, t, bot }: { l: Locale; t: AppealText; bot: string }) {
  const [tab, setTab] = useState<'send' | 'track'>('send');
  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {(['send', 'track'] as const).map((k) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={tab === k ? 'btn-main' : 'btn-line'}>{t[k]}</button>)}
        <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="btn-line"><Send size={17} aria-hidden />{bot}</a>
      </div>
      {/* Yozilgan matn yo'qolmasligi uchun forma yashiriladi, o'chirilmaydi */}
      <div hidden={tab !== 'send'}><SendForm l={l} t={t} /></div>
      <div hidden={tab !== 'track'}><TrackForm l={l} t={t} /></div>
    </div>
  );
}

function SendForm({ l, t }: { l: Locale; t: AppealText }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [bad, setBad] = useState<string[]>([]), [done, setDone] = useState<Done | null>(null), [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setError(''); setBad([]);
    try {
      const r = await post('/api/appeals', { ...f, consent: f.consent === 'on', locale: l });
      if (r.status === 201) { setDone(r.data as Done); setCopied(false); }
      else if (r.status === 429) setError(t.many);
      else if (r.status === 400) {
        const names = Object.keys((r.data as { fields?: object } | null)?.fields ?? {});
        setBad(names); setError(t.fix);
        (form.current?.elements.namedItem(names[0] ?? '') as HTMLElement | null)?.focus?.();
      } else setError(t.fail);
    } catch { setError(t.fail); } finally { setBusy(false); }
  }
  if (done) return (
    <div role="status" className="max-w-xl rounded-xl border-2 border-link p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">{t.done}</h2>
      <dl className="mt-5 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2.5">
        <dt className="text-muted">{t.number}</dt><dd className="text-xl font-semibold tabular-nums">{done.number}</dd>
        <dt className="text-muted">{t.code}</dt><dd className="font-mono text-xl font-semibold tracking-wider break-all">{done.code}</dd>
        <dt className="text-muted">{t.due}</dt><dd>{date(l, done.dueAt)}</dd>
      </dl>
      <p className="mt-5 font-medium">{t.keep}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="btn-main" onClick={() => navigator.clipboard.writeText(`${t.number}: ${done.number}\n${t.code}: ${done.code}`).then(() => setCopied(true), () => {})}><Copy size={17} aria-hidden />{copied ? t.copied : t.copy}</button>
        <button type="button" className="btn-line" onClick={() => setDone(null)}>{t.again}</button>
      </div>
    </div>
  );
  const err = (n: string) => ({ 'aria-invalid': bad.includes(n) || undefined, 'aria-describedby': bad.includes(n) ? `${n}-err` : undefined });
  const wrapF = (n: string, label: string, el: ReactNode, wide = false) => (
    <div className={wide ? 'sm:col-span-2' : ''}><label className="label" htmlFor={n}>{label}</label>{el}{bad.includes(n) && <p id={`${n}-err`} className="mt-1 text-sm font-medium text-[#a3231f]">{t.bad}</p>}</div>
  );
  return (
    <form ref={form} onSubmit={submit} className="grid max-w-3xl gap-x-6 gap-y-5 sm:grid-cols-2">
      {wrapF('type', t.type, <select id="type" name="type" className="field" {...err('type')}>{Object.entries(t.types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>)}
      {wrapF('addressee', t.to, <select id="addressee" name="addressee" className="field" {...err('addressee')}>{Object.entries(t.tos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>)}
      {wrapF('fullName', t.name, <input id="fullName" name="fullName" required minLength={5} maxLength={200} autoComplete="name" className="field" {...err('fullName')} />, true)}
      {wrapF('address', t.address, <><input id="address" name="address" required minLength={5} maxLength={400} autoComplete="street-address" className="field" {...err('address')} /><p className="mt-1.5 text-sm text-muted">{t.why}</p></>, true)}
      {wrapF('phone', t.phone, <input id="phone" name="phone" type="tel" required maxLength={20} autoComplete="tel" placeholder="+998" className="field" {...err('phone')} />)}
      {wrapF('email', t.email, <input id="email" name="email" type="email" maxLength={200} autoComplete="email" className="field" {...err('email')} />)}
      {wrapF('text', t.text, <textarea id="text" name="text" required minLength={20} maxLength={10000} rows={8} className="field" {...err('text')} />, true)}
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3"><input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-[#0a6b5c]" /><span>{t.consent} <Link href={href(l, '/maxfiylik')} className="tlink wrap-anywhere">{t.policy}</Link></span></label>
        {error && <p role="alert" className="mt-4 font-medium text-[#a3231f]">{error}</p>}
        <button disabled={busy} className="btn-main mt-6 w-full sm:w-auto">{busy ? t.sending : t.submit}</button>
      </div>
    </form>
  );
}

function TrackForm({ l, t }: { l: Locale; t: AppealText }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [r, setR] = useState<Status | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); setR(null);
    try {
      const x = await post('/api/appeals/status', Object.fromEntries(new FormData(e.currentTarget)));
      if (x.status === 200) setR(x.data as Status); else setError(x.status === 429 ? t.many : x.status < 500 ? t.wrong : t.fail);
    } catch { setError(t.fail); } finally { setBusy(false); }
  }
  return (
    <div className="max-w-xl">
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="number">{t.number}</label><input id="number" name="number" inputMode="numeric" required className="field" /></div>
        <div><label className="label" htmlFor="code">{t.code}</label><input id="code" name="code" required maxLength={12} autoComplete="off" autoCapitalize="characters" className="field font-mono uppercase" /></div>
        <div className="sm:col-span-2">{error && <p role="alert" className="mb-4 font-medium text-[#a3231f]">{error}</p>}<button disabled={busy} className="btn-main">{t.check}</button></div>
      </form>
      {r && (
        <div role="status" className="mt-8 border-t border-line pt-6">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2"><dt className="text-muted">{t.state}</dt><dd className="font-semibold">{t.states[r.status]}</dd><dt className="text-muted">{t.sent}</dt><dd>{date(l, r.createdAt)}</dd>{!r.answer && <><dt className="text-muted">{t.due}</dt><dd>{date(l, r.dueAt)}</dd></>}</dl>
          {r.answer && <><h2 className="mt-6 text-xl font-semibold">{t.answer}</h2><p className="mt-2 leading-relaxed whitespace-pre-line">{r.answer}</p></>}
        </div>
      )}
    </div>
  );
}
