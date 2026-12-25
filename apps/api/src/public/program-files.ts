import { normalize } from '../common/text.js';
import type { I18n } from '../db/schema.js';

type Doc = { title: I18n; url: string };
type Course = { level: 'bachelor' | 'master'; form: string; language: string | null; name: I18n };

/** Dastur fayllari shu sahifalardagi hujjatlar ro'yxatidan nomi bo'yicha topiladi: u yerga yangi fayl qo'shilsa, dasturda ham o'zi almashadi */
const LISTS = {
  bachelor: { standard: 'bakalavriat-talim-yonalishlari-malaka-talablari', plan: 'bakalavriat-oquv-rejalari' },
  master: { standard: 'magistratura-mutaxassisliklari', plan: 'magistratura-oquv-rejalari' },
} as const;
export const FILE_PAGES: string[] = Object.values(LISTS).flatMap((x) => Object.values(x));

/** Bitta reja bir necha tilga yozilgan bo'lishi mumkin: "Lingvistika (roman-german tillari)" */
const TONGUES: Record<string, string> = {
  ingliz: 'en', nemis: 'de', fransuz: 'fr', ispan: 'es', italyan: 'it', rus: 'ru', arab: 'ar', xitoy: 'zh', yapon: 'ja', koreys: 'ko', turk: 'tr',
  'roman-german': 'en de fr es it', sharq: 'ar zh ja ko tr',
};
/** Eski saytda "Lingvistika (şarq tillari)" deb qo'yilgan bu fayl aslida rus tili rejasi */
const WRONG = /\/17441948051152\.pdf$/;

/** "60230100 Işçi öquv reja - Lingvistika (rus tili)" → ["lingvistika", "rus tili"] */
function parts(title = ''): [name: string, tongues: string] {
  const m = /^(?:\d{8} )?(?:ishchi oquv reja - )?([^(:]*?)(?: malaka talabi)?(?: ?[(:] ?([^)]*)\)?)?$/.exec(normalize(title));
  return [m?.[1] ?? '', m?.[2] ?? ''];
}

export function programFiles(p: Course, docs: Map<string, Doc[]>): { standard: string | null; plan: string | null } {
  const [name] = parts(p.name.uz);
  // Ro'yxat oxiridagisi eng yangi fayl
  const find = (page: string) => docs.get(page)?.findLast((d) => {
    const [n, t] = parts(d.title.uz);
    return name && n === name && !WRONG.test(d.url) && (!t || (!!p.language && t.split(/[ ,]+/).some((w) => TONGUES[w]?.split(' ').includes(p.language!))));
  })?.url ?? null;
  // O'quv rejalar kunduzgi shakl uchun tuzilgan
  return { standard: find(LISTS[p.level].standard), plan: p.form === 'day' ? find(LISTS[p.level].plan) : null };
}
