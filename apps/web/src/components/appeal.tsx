'use client';
import { Check, CheckCircle2, Copy, Send } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import type { AppealText } from '@/lib/appeal-text';
import { date, href, RECTOR_BOT, type Locale } from '@/lib/i18n';
import { Img } from './ui';

export type Official = { key: keyof AppealText['tos']; name: string; role: string; photo: string | null };
type Ticket = { number: number; code: string };
type Done = Ticket & { dueAt: string };
type Status = { number: number; status: keyof AppealText['states']; createdAt: string; dueAt: string; answeredAt: string | null; answer: string | null };
type Common = { l: Locale; t: AppealText };

async function post(url: string, body: unknown): Promise<{ status: number; data: unknown }> {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => null) };
}

const TABS = ['send', 'track'] as const;
/** `children`: yon ustun, u server tomonida chiqadi */
export function AppealDesk({ l, t, bot, officials, children }: Common & { bot: string; officials: Official[]; children: ReactNode }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('send'), [ticket, setTicket] = useState<Ticket | null>(null);
  useEffect(() => { if (location.hash === '#javob') setTab('track'); }, []);
  const open = (k: (typeof TABS)[number]) => { setTab(k); history.replaceState(null, '', k === 'track' ? '#javob' : location.pathname); };
  const keys = (e: KeyboardEvent) => { if (!/^Arrow(Left|Right)$/.test(e.key)) return; const k = tab === 'send' ? 'track' : 'send'; open(k); document.getElementById(`tab-${k}`)?.focus(); };
  return (
    <>
      <div className="border-b border-line bg-mist">
        <div role="tablist" aria-label={t.title} onKeyDown={keys} className="wrap flex gap-x-8">
          {TABS.map((k) => <button key={k} id={`tab-${k}`} type="button" role="tab" aria-selected={tab === k} aria-controls={k} tabIndex={tab === k ? 0 : -1} onClick={() => open(k)} className="relative -mb-px min-h-13 border-b-[3px] border-transparent text-left leading-tight font-medium text-muted transition-colors duration-150 hover:text-link aria-selected:border-link aria-selected:text-ink sm:text-lg">{t[k]}</button>)}
        </div>
      </div>
      <div className="wrap grid gap-x-16 gap-y-14 pt-10 lg:grid-cols-[minmax(0,1fr)_min(20rem,32%)] lg:pt-14">
        {/* Yozilgan matn yo'qolmasligi uchun forma yashiriladi, o'chirilmaydi */}
        <div className="min-w-0">
          <div id="send" role="tabpanel" aria-labelledby="tab-send" hidden={tab !== 'send'}><SendForm l={l} t={t} bot={bot} officials={officials} onTrack={(x) => { setTicket(x); open('track'); }} /></div>
          <div id="track" role="tabpanel" aria-labelledby="tab-track" hidden={tab !== 'track'}><TrackForm key={ticket?.code} l={l} t={t} ticket={ticket} /></div>
        </div>
        <div>{children}</div>
      </div>
    </>
  );
}

const FIELDS = ['type', 'addressee', 'text', 'fullName', 'address', 'phone', 'email', 'consent'] as const;
type Field = (typeof FIELDS)[number];
/** Serverdagi qoidalarning o'zi (api: appeals.module.ts), xato maydonni yubormasdan ko'rsatish uchun */
const OK: Record<Field, (v: string) => boolean> = {
  type: Boolean, addressee: Boolean, consent: Boolean, text: (v) => v.length >= 20, address: (v) => v.length >= 5,
  fullName: (v) => v.length >= 5 && /\S\s+\S/.test(v), phone: (v) => /^\+?[\d\s()-]{7,20}$/.test(v), email: (v) => !v || /^\S+@\S+\.\S{2,}$/.test(v),
};
const MAX = 10_000;
const Num = ({ n }: { n: number }) => <span aria-hidden className="min-w-[1ch] font-display text-[3.5rem] leading-[0.82] text-link max-sm:text-[2.75rem]">{n}</span>;
const RADIO = 'size-5 shrink-0 scroll-mt-40 accent-[#0a6b5c]';
const CARD = 'flex cursor-pointer rounded-lg border border-[#8fa39c] transition-colors duration-150 hover:border-link hover:bg-tint has-checked:border-link has-checked:bg-mist has-checked:shadow-[inset_0_0_0_1px_var(--color-link)]';

function SendForm({ l, t, bot, officials, onTrack }: Common & { bot: string; officials: Official[]; onTrack: (x: Ticket) => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [bad, setBad] = useState<Field[]>([]), [size, setSize] = useState(0), [done, setDone] = useState<Done | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const mark = (names: Field[]) => { setBad(names); setError(t.fix); form.current?.querySelector<HTMLElement>(`[name="${names[0]}"]`)?.focus(); };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()])), wrong = FIELDS.filter((k) => !OK[k](f[k] ?? ''));
    if (wrong.length) return mark(wrong);
    setBusy(true); setError(''); setBad([]);
    try {
      const r = await post('/api/appeals', { ...f, consent: true, locale: l });
      if (r.status === 201) { setDone(r.data as Done); setSize(0); }
      else if (r.status === 429) setError(t.many);
      else if (r.status === 400) { const got = Object.keys((r.data as { fields?: object } | null)?.fields ?? {}), names = FIELDS.filter((k) => got.includes(k)); if (names.length) mark(names); else setError(t.fail); }
      else setError(t.fail);
    } catch { setError(t.fail); } finally { setBusy(false); }
  }
  if (done) return <Receipt l={l} t={t} done={done} onTrack={onTrack} onAgain={() => setDone(null)} />;

  const at = (n: Field) => ({ 'aria-invalid': bad.includes(n) || undefined, 'aria-describedby': [bad.includes(n) && `${n}-err`, n === 'text' && 'text-size', n === 'address' && 'why'].filter(Boolean).join(' ') || undefined });
  const err = (n: Field) => bad.includes(n) && <p id={`${n}-err`} className="mt-1.5 text-sm font-medium text-[#a3231f]">{t.bad[n]}</p>;
  const input = (n: Field, label: string, rest: React.InputHTMLAttributes<HTMLInputElement>, wide = '') => <div className={wide}><label className="label" htmlFor={n}>{label}</label><input id={n} name={n} className="field scroll-mt-40" {...rest} {...at(n)} />{err(n)}</div>;
  return (
    <form ref={form} noValidate onSubmit={submit} onChange={(e) => { const n = (e.target as EventTarget as HTMLInputElement).name as Field; if (bad.includes(n)) setBad(bad.filter((x) => x !== n)); }}>
      <section className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 sm:gap-x-6">
        <Num n={1} /><h2 className="text-2xl leading-[1.15] sm:text-[1.75rem]">{t.what}</h2>
        <div className="@container mt-6 space-y-8 max-sm:col-span-2 sm:col-start-2">
          <fieldset {...at('type')}><legend className="label">{t.type}</legend>
            <div className="grid gap-2.5 @min-[36rem]:grid-cols-3">
              {Object.entries(t.types).map(([k, [name, text, term]]) => (
                <label key={k} className={`${CARD} gap-3 p-4`}>
                  <input type="radio" name="type" value={k} className={`${RADIO} mt-0.5`} />
                  <span className="flex flex-col leading-snug"><span className="text-lg leading-snug font-semibold">{name}</span><span className="mt-1 text-[0.9375rem] text-pretty">{text}</span><span className="mt-auto pt-2 text-sm text-muted">{term}</span></span>
                </label>
              ))}
            </div>
            {err('type')}
          </fieldset>
          <fieldset {...at('addressee')}><legend className="label">{t.to}</legend>
            <div className="grid gap-2.5 @min-[36rem]:grid-cols-2">
              {officials.map((o) => (
                <label key={o.key} className={`${CARD} items-center gap-3.5 p-3`}>
                  <input type="radio" name="addressee" value={o.key} className={RADIO} />
                  {o.photo && <Img src={o.photo} alt="" sizes="56px" className="size-14 shrink-0 rounded-md bg-mist object-cover object-top" />}
                  <span className="leading-snug">{o.name && <span className="block font-medium">{o.name}</span>}<span className={`block text-pretty ${o.name ? 'text-sm text-muted' : ''}`}>{o.role}</span></span>
                </label>
              ))}
              <a href={RECTOR_BOT} target="_blank" rel="noopener noreferrer" className="flex min-h-20 items-center gap-3.5 rounded-lg bg-mist p-3 pl-4 font-medium transition-colors duration-150 hover:bg-press hover:text-link"><Send size={20} aria-hidden className="shrink-0 text-link" />{bot}</a>
            </div>
            {err('addressee')}
          </fieldset>
          <div>
            <label className="label" htmlFor="text">{t.text}</label>
            <textarea id="text" name="text" maxLength={MAX} rows={9} className="field scroll-mt-40" onInput={(e) => setSize(e.currentTarget.value.trim().length)} {...at('text')} />
            <p id="text-size" className="mt-1.5 flex justify-between gap-4 text-sm text-muted tabular-nums"><span>{size < 20 && t.least}</span><span>{size.toLocaleString('ru-RU')} / {MAX.toLocaleString('ru-RU')}</span></p>
            {err('text')}
          </div>
        </div>
      </section>
      <section className="mt-12 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-t border-line pt-10 sm:gap-x-6">
        <Num n={2} /><h2 className="text-2xl leading-[1.15] sm:text-[1.75rem]">{t.who}</h2>
        <div className="@container mt-6 max-sm:col-span-2 sm:col-start-2">
          <div className="grid gap-x-6 gap-y-5 @min-[32rem]:grid-cols-2">
            {input('fullName', t.name, { maxLength: 200, autoComplete: 'name' }, '@min-[32rem]:col-span-2')}
            <div className="@min-[32rem]:col-span-2">{input('address', t.address, { maxLength: 400, autoComplete: 'street-address' })}<p id="why" className="mt-1.5 text-sm text-muted">{t.why}</p></div>
            {input('phone', t.phone, { type: 'tel', maxLength: 20, autoComplete: 'tel', placeholder: '+998 90 123 45 67' })}
            {input('email', t.email, { type: 'email', maxLength: 200, autoComplete: 'email' })}
          </div>
          <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <label className="mt-8 flex cursor-pointer items-start gap-3"><input type="checkbox" name="consent" className={`${RADIO} mt-0.5`} {...at('consent')} /><span>{t.consent} <Link href={href(l, '/maxfiylik')} target="_blank" className="tlink wrap-anywhere">{t.policy}</Link></span></label>
          {err('consent')}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button disabled={busy} className="btn-main min-h-13 px-8 text-lg max-sm:w-full">{busy ? t.sending : t.submit}</button>
            {error && (bad.length > 0 || error !== t.fix) && <p role="alert" className="font-medium text-[#a3231f]">{error}</p>}
          </div>
        </div>
      </section>
    </form>
  );
}

/** Raqam va kod faqat shu yerda bir marta ko'rinadi, shuning uchun ekran shu joyga suriladi */
function Receipt({ l, t, done, onTrack, onAgain }: Common & { done: Done; onTrack: (x: Ticket) => void; onAgain: () => void }) {
  const box = useRef<HTMLDivElement>(null), [copied, setCopied] = useState(false);
  useEffect(() => { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: 'start' }); }, []);
  return (
    <div ref={box} role="status" tabIndex={-1} className="on-dark scroll-mt-28 rounded-xl bg-pine p-6 text-white outline-none sm:p-10">
      <CheckCircle2 size={40} strokeWidth={1.5} aria-hidden className="text-mint" />
      <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{t.done}</h2>
      <dl className="mt-8 grid gap-x-12 gap-y-6 sm:grid-cols-[auto_auto_1fr]">
        <div><dt className="text-white/75">{t.number}</dt><dd className="mt-1 text-3xl font-semibold tabular-nums">{done.number}</dd></div>
        <div><dt className="text-white/75">{t.code}</dt><dd className="mt-1 font-mono text-3xl font-semibold tracking-wider break-all text-mint">{done.code}</dd></div>
        <div><dt className="text-white/75">{t.due}</dt><dd className="mt-1 text-lg leading-9">{date(l, done.dueAt)}</dd></div>
      </dl>
      <p className="mt-6 max-w-[60ch]">{t.keep}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" className="btn-mint" onClick={() => navigator.clipboard.writeText(`${t.number}: ${done.number}\n${t.code}: ${done.code}`).then(() => setCopied(true), () => {})}>{copied ? <Check size={18} aria-hidden /> : <Copy size={17} aria-hidden />}{copied ? t.copied : t.copy}</button>
        <button type="button" className="btn border border-white/40 hover:border-mint hover:text-mint" onClick={() => onTrack(done)}>{t.track}</button>
        <button type="button" className="btn border border-white/40 hover:border-mint hover:text-mint" onClick={onAgain}>{t.again}</button>
      </div>
    </div>
  );
}

function TrackForm({ l, t, ticket }: Common & { ticket: Ticket | null }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [r, setR] = useState<Status | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); setR(null);
    try {
      const x = await post('/api/appeals/status', Object.fromEntries(new FormData(e.currentTarget)));
      if (x.status === 200) setR(x.data as Status); else setError(x.status === 429 ? t.many : x.status < 500 ? t.wrong : t.fail);
    } catch { setError(t.fail); } finally { setBusy(false); }
  }
  return (
    <div className="@container max-w-3xl">
      <p className="mb-6 max-w-[60ch]">{t.trackHint}</p>
      <form onSubmit={submit} className="grid items-end gap-5 @min-[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
        <div><label className="label" htmlFor="number">{t.number}</label><input id="number" name="number" inputMode="numeric" required defaultValue={ticket?.number} className="field" /></div>
        <div><label className="label" htmlFor="code">{t.code}</label><input id="code" name="code" required maxLength={12} autoComplete="off" autoCapitalize="characters" spellCheck={false} defaultValue={ticket?.code} className="field font-mono tracking-wider uppercase" /></div>
        <button disabled={busy} className="btn-main px-8">{t.check}</button>
      </form>
      {error && <p role="alert" className="mt-4 font-medium text-[#a3231f]">{error}</p>}
      {r && <Progress l={l} t={t} r={r} />}
    </div>
  );
}

/** Murojaat yo'li: qabul qilindi, ko'rib chiqilmoqda, javob berildi */
function Progress({ l, t, r }: Common & { r: Status }) {
  const closed = r.status === 'answered' || r.status === 'rejected', now = closed ? 2 : r.status === 'new' ? 0 : 1;
  const steps = [
    { name: t.states.new, text: date(l, r.createdAt) },
    { name: r.status === 'extended' ? t.states.extended : t.states.in_review, text: closed ? '' : `${t.due}: ${date(l, r.dueAt)}` },
    { name: r.status === 'rejected' ? t.states.rejected : t.states.answered, text: r.answeredAt ? date(l, r.answeredAt) : '' },
  ];
  return (
    <div role="status" className="mt-10 border-t border-line pt-8">
      <ol className="grid gap-y-0 @min-[36rem]:grid-cols-3">
        {steps.map((s, i) => (
          <li key={i} aria-current={i === now ? 'step' : undefined} className={`relative pb-7 pl-10 last:pb-0 @min-[36rem]:pt-11 @min-[36rem]:pr-5 @min-[36rem]:pb-0 @min-[36rem]:pl-0 ${i > now ? 'text-muted' : ''}`}>
            {i < 2 && <span aria-hidden className={`absolute top-7 bottom-0 left-[0.8rem] w-0.5 @min-[36rem]:top-[0.8rem] @min-[36rem]:right-0 @min-[36rem]:bottom-auto @min-[36rem]:left-7 @min-[36rem]:h-0.5 @min-[36rem]:w-auto ${i < now ? 'bg-link' : 'bg-line'}`} />}
            <span aria-hidden className={`absolute top-0 left-0 grid size-7 place-items-center rounded-full border-2 ${i < now || (closed && i === 2) ? 'border-link bg-link text-white' : i === now ? 'border-link bg-paper' : 'border-line bg-paper'}`}>{i < now || (closed && i === 2) ? <Check size={16} strokeWidth={3} /> : i === now && <span className="size-2.5 rounded-full bg-link" />}</span>
            <p className="leading-snug font-semibold">{s.name}</p>{s.text && <p className="mt-0.5 text-sm">{s.text}</p>}
          </li>
        ))}
      </ol>
      {r.answer && <div className="mt-9 rounded-xl bg-mist p-5 sm:p-7"><h2 className="text-2xl leading-tight">{t.answer}</h2><p className="mt-3 max-w-[65ch] leading-relaxed whitespace-pre-line">{r.answer}</p></div>}
    </div>
  );
}
