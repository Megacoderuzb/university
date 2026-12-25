'use client';
import { useState } from 'react';
import type { T4 } from '@/lib/admin';
import { LOCALE_NAME, type Locale } from '@/lib/i18n';
import { RichText } from './editor';
import { LangTabs } from './form';

export function LangFields({ title, body, onTitle, onBody, onError, titleLabel = 'Sarlavha', bodyLabel = 'Matn' }: { titleLabel?: string; bodyLabel?: string; title: T4; body: T4; onTitle: (t: T4) => void; onBody: (t: T4) => void; onError: (m: string) => void }) {
  const [l, setL] = useState<Locale>('uz');
  return (
    <div className="space-y-5">
      <LangTabs l={l} set={setL} filled={title} />
      <div><label className="label" htmlFor="title">{titleLabel}</label><input id="title" className="field text-lg" value={title[l] ?? ''} maxLength={400} onChange={(e) => onTitle({ ...title, [l]: e.target.value })} /></div>
      <div><span className="label">{bodyLabel}</span><RichText key={l} label={`${bodyLabel}, ${LOCALE_NAME[l]}`} value={body[l] ?? ''} onChange={(h) => onBody({ ...body, [l]: h })} onError={onError} /></div>
    </div>
  );
}
