'use client';
import { useState } from 'react';
import { upload } from '@/components/admin/editor';
import { Drop, errorText, Head } from '@/components/admin/form';
import { Card, useSettings } from '@/components/admin/settings';
import { Notice } from '@/components/admin/shell';
import { picture, SHOTS } from '@/lib/shots';

const NAMES: Record<(typeof SHOTS)[number], [name: string, where: string]> = {
  bosh: ['Boş bino, köçadan', 'Boş sahifadagi asosiy surat'], korpus: ['Boş bino, hovlidan', 'Boş sahifa'], darvoza: ['Universitet darvozasi', 'Boş sahifa va “Universitet haqida”'],
  qabul: ['Qabul', '“Qabul” bölimi sahifalari'], talim: ['Dars jarayoni', 'Ta’lim, kontrakt va grantlar'], doska: ['Doska oldida', 'Fakultet va maktab sahifalari'], ilm: ['Ilmiy iş', 'Ilmiy faoliyat sahifalari'], anjuman: ['Anjuman', 'Rektorat, konferensiya va tadbirlar'],
  xalqaro: ['Xalqaro hamkorlik', 'Xalqaro aloqalar sahifalari'], sayohat: ['Sayohat', 'Roman-german filologiyasi fakulteti'], talaba: ['Talabalar', '“Talabalarga” bölimi'], milliy: ['Milliy madaniyat', 'Madaniy-ma’rifiy sahifalar'], teatr: ['Teatr', 'Klub va tögaraklar'], sport: ['Sport', 'Sport va soğlik'],
  kafedra: ['Kafedra', 'Fakultet va kafedralar'], kompyuter: ['Kompyuter xonasi', 'Raqamli xizmatlar'], hujjat: ['Hujjatlar', 'Nizom, moliya va bölimlar'], yotoqxona: ['Yotoqxona', 'Turar joy va şaroitlar'], bino: ['Bino, kiriş', '“Universitet” bölimi'], kampus: ['Hudud, tepadan', 'Öquv binolari'], oldi: ['Öquv binosi', 'Universitet tarixi'], yashil: ['Yaşil hudud', 'Yaşil universitet sahifalari'],
};

export default function ShotsPage() {
  const store = useSettings(), { s } = store, [busy, setBusy] = useState(''), [bad, setBad] = useState('');
  if (!s) return <Notice text={store.error} />;
  const add = async (k: string, [f]: File[]) => {
    setBusy(k); setBad('');
    try { const m = await upload(f!); if (m.mime.startsWith('image/')) store.set('shots', { ...s.shots, [k]: m.url }); else setBad('Rasm tanlang'); } catch (e) { setBad(errorText(e)); }
    setBusy('');
  };
  return (
    <div>
      <Head title="Sayt suratlari" view="/" />
      <Card store={store} k="shots" bar hint="Boş sahifa va içki sahifalar tepasida çiqadigan suratlar. Eng kamida 1600 piksel kenglikdagi, yotiq surat yuklang: telefon uçun kiçik nusxasi özi tayyorlanadi. Bitta sahifaga alohida surat “Sahifalar”da qöyiladi, bino suratlari esa “Sayt sozlamalari”da.">
        <Notice text={bad} />
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{SHOTS.map((k) => { const [name, where] = NAMES[k], pic = picture(k, s.shots), own = k in s.shots; return (
          <li key={k} className="flex flex-col gap-3 rounded-lg bg-paper p-4">
            <img src={pic.src} srcSet={pic.srcSet} sizes="22rem" alt="" loading="lazy" className="aspect-[16/10] w-full rounded-md bg-mist object-cover" />
            <div className="flex-1"><h2 className="font-semibold">{name}{own && <span className="ml-2 rounded bg-leaf px-2 py-0.5 text-sm font-normal">almaştirilgan</span>}</h2><p className="text-sm text-muted">{where}</p></div>
            <Drop label="Boşqa surat qöyiş" accept="image/*" busy={busy === k} onFiles={(f) => add(k, f)} />
            {own && <button type="button" className="tlink min-h-11 self-start text-sm" onClick={() => { const { [k]: _, ...rest } = s.shots; store.set('shots', rest); }}>Aslini qaytariş</button>}
          </li>); })}</ul>
      </Card>
    </div>
  );
}
