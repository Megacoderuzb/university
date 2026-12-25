import type { Program, Ref } from './api';

/** Universitetda dasturi bor tillar, har biri o'z nomi bilan. `faculty`, `chair`: shu tilni o'qitadigan bo'linmalar manzili */
export const TONGUES: { code: string; name: string; lang: string; faculty?: RegExp; chair?: RegExp }[] = [
  { code: 'en', name: 'English', lang: 'en', faculty: /^(ingliz|tarjimonlik)-/ }, { code: 'ru', name: 'Русский', lang: 'ru', faculty: /^rus-/ },
  { code: 'de', name: 'Deutsch', lang: 'de', chair: /^(nemis|roman-german)-/ }, { code: 'fr', name: 'Français', lang: 'fr', chair: /^(fransuz|roman-german)-/ },
  { code: 'ar', name: 'العربية', lang: 'ar', chair: /^arab-/ }, { code: 'zh', name: '中文', lang: 'zh-CN', chair: /^xitoy-/ },
  { code: 'es', name: 'Español', lang: 'es', chair: /^ispan-/ }, { code: 'ja', name: '日本語', lang: 'ja', chair: /^yapon-/ },
  { code: 'ko', name: '한국어', lang: 'ko', chair: /^koreys-/ }, { code: 'it', name: 'Italiano', lang: 'it', chair: /^italyan-/ },
  { code: 'tr', name: 'Türkçe', lang: 'tr', chair: /^turk-/ },
];

export type Course = Omit<Program, 'form'> & { forms: Program['form'][] };
/** Bir dasturning kunduzgi, kechki va sirtqi shakllari bazada alohida qator: bu yerda bitta dastur */
export function courses(programs: Program[]): Course[] {
  const all = new Map<string, Course>();
  for (const { form, ...p } of programs) {
    const key = `${p.level} ${p.code} ${p.name}`, c = all.get(key);
    if (c) { c.forms.push(form); c.standard ??= p.standard; c.plan ??= p.plan; } else all.set(key, { ...p, forms: [form] });
  }
  return [...all.values()];
}

/** Shu tilni o'qitadigan fakultet yoki kafedralar */
export function units(t: (typeof TONGUES)[number], faculties: (Ref & { chairs: Ref[] })[]): { name: string; to: string }[] {
  return [
    ...faculties.filter((f) => t.faculty?.test(f.slug)).map((f) => ({ name: f.name, to: `/faculty/${f.slug}` })),
    ...faculties.flatMap((f) => f.chairs).filter((c) => t.chair?.test(c.slug)).map((c) => ({ name: c.name, to: `/chair/${c.slug}` })),
  ];
}

/** Fakultet yoki kafedrada o'qitiladigan tillar */
export const taughtAt = (faculty: string | null, chairs: string[]) => TONGUES.filter((t) => (faculty && t.faculty?.test(faculty)) || chairs.some((c) => t.chair?.test(c)));
