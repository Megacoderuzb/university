'use client';
import { useParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Often } from '@/components/often';
import { dict, href, isLocale } from '@/lib/i18n';

/** Universitetda o'rgatiladigan tillarda «sahifa topilmadi» */
const LOST = [['en', 'Page not found'], ['de', 'Seite nicht gefunden'], ['ar', 'الصفحة غير موجودة'], ['fr', 'Page introuvable'], ['zh-CN', '找不到页面'], ['es', 'Página no encontrada'], ['ja', 'ページが見つかりません'], ['it', 'Pagina non trovata'], ['ko', '페이지를 찾을 수 없습니다'], ['tr', 'Sayfa bulunamadı'], ['ru', 'Страница не найдена']] as const;

export default function NotFound() {
  const p = String(useParams().locale ?? 'uz'), l = isLocale(p) ? p : 'uz', d = dict(l);
  return (
    <>
      <div className="on-dark overflow-hidden bg-pine text-white">
        <div className="wrap grid items-center gap-x-16 gap-y-10 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="h-page">{d.notFound}</h1><p className="mt-4 max-w-[46ch] text-lg text-white/85">{d.notFoundText}</p>
            <form action={href(l, '/qidiruv')} role="search" className="relative mt-8 max-w-xl">
              <input name="q" type="search" aria-label={d.search} placeholder={d.searchPh} className="field h-15 rounded-full pr-32 pl-6" maxLength={100} /><button className="btn-main absolute top-2 right-2"><Search size={18} aria-hidden />{d.find}</button>
            </form>
          </div>
          <p aria-hidden className="flex flex-wrap items-baseline gap-x-7 gap-y-2 font-tongue text-[clamp(1.15rem,2vw,1.6rem)] leading-snug text-mint max-lg:hidden">{LOST.map(([lang, t]) => <bdi key={lang} lang={lang}>{t}</bdi>)}</p>
        </div>
      </div>
      <div className="wrap pt-12 lg:pt-16"><Often l={l} d={d} /></div>
    </>
  );
}
