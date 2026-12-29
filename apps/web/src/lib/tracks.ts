import type { Program } from './api';
import type { Dict, Locale } from './i18n';
import { intakes, type Intake } from './intake';
import { pageText } from './page-text';
import { courses, TONGUES } from './tongues';

/** "Lingvistika (nemis tili)", "Adabiyotşunoslik: rus adabiyoti": yo'nalish nomi va tili */
export const cut = (name: string) => { const [, field = name, a, b] = /^(.+?)\s*(?:[（(]([^()（）]*)[)）]|[:：]\s*(.+))$/.exec(name) ?? []; return { field, part: a ?? b ?? '' }; };
export type Form = Program['form'];
/** Dastur tanlash kartasi. `field`: yo'nalish, `part`: tili yoki tarmog'i, `intake`: shu yilgi qabul raqamlari */
export type Track = { id: string; level: Program['level']; code: string; field: string; part: string; lang: string; forms: Form[]; intake?: Intake; files: [name: string, url: string][] };

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Bazadagi dasturlar va qabul raqamlari birlashadi. Bazada hali yo'q, lekin qabul e'lon qilingan yo'nalish ham chiqadi */
export function tracks(programs: Program[], l: Locale, d: Dict): Track[] {
  const list: Track[] = courses(programs).map((c) => {
    const lang = c.language && c.language in d.tongue ? c.language : '', { field, part } = cut(c.name);
    return { id: `${c.code}-${lang || 'x'}-${part}`, level: c.level, code: c.code, field, part: up(lang && c.code !== '70230104' ? d.tongue[lang as keyof typeof d.tongue] : part), lang, forms: c.forms, files: ([[d.standardDoc, c.standard], [d.planDoc, c.plan]] as const).flatMap(([n, u]) => (u ? [[n, u] as [string, string]] : [])), intake: intakes().find((x) => x.code === c.code && (x.lang ?? '') === lang) };
  });
  for (const x of intakes()) {
    if (list.some((t) => t.intake === x)) continue;
    const kin = list.find((t) => t.code === x.code);
    list.push({ id: `${x.code}-${x.lang ?? 'x'}`, level: 'bachelor', code: x.code, field: kin?.field ?? pageText(l).field[x.code] ?? x.code, part: x.lang ? up(d.tongue[x.lang as keyof typeof d.tongue]) : '', lang: x.lang ?? '', forms: ['day', ...(x.evening ? ['evening' as const] : [])], intake: x, files: [] });
  }
  return list;
}
/** Qabul bor yo'nalishlar, admin paneldagi tartibda */
export const openTracks = (all: Track[]) => all.filter((t) => t.intake).sort((a, b) => a.intake!.at - b.intake!.at);
/** O'rganiladigan tillar va har birida nechta yo'nalish borligi: bosh sahifa, dasturlar va fakultetlar sahifasida bitta sanoq */
export const taughtLangs = (all: Track[]) => TONGUES.map((t) => ({ ...t, n: all.filter((x) => x.lang === t.code).length })).filter((t) => t.n);
