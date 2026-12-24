'use client';
import { Check, Link2, Printer } from 'lucide-react';
import { useState } from 'react';
import type { Dict } from '@/lib/i18n';

export function Share({ d, url, title }: { d: Pick<Dict, 'share' | 'copyLink' | 'copied' | 'print'>; url: string; title: string }) {
  const [done, setDone] = useState(false);
  const u = encodeURIComponent(url), b = 'inline-flex min-h-11 items-center gap-2 rounded-md px-3 transition-colors duration-150 hover:bg-tint hover:text-link active:bg-press';
  const copy = async () => { try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2500); } catch { /* ruxsat berilmagan */ } };
  return (
    <div className="no-print mt-10 flex max-w-[70ch] flex-wrap items-center gap-x-1 border-y border-line py-2 text-sm">
      <span className="mr-2 text-muted">{d.share}:</span>
      <a className={b} target="_blank" rel="noopener noreferrer" href={`https://t.me/share/url?url=${u}&text=${encodeURIComponent(title)}`}>Telegram</a>
      <a className={b} target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}>Facebook</a>
      <button type="button" className={b} onClick={copy}>{done ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />}<span aria-live="polite">{done ? d.copied : d.copyLink}</span></button>
      <button type="button" className={b} onClick={() => print()}><Printer size={16} aria-hidden />{d.print}</button>
    </div>
  );
}
