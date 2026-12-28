import type { Program, Ref } from './api';

/** Universitetda dasturi bor tillar, nomi lug'atda (d.tongue). `faculty`, `chair`: shu tilni o'qitadigan bo'linmalar manzili */
export const TONGUES: { code: Tongue; faculty?: RegExp; chair?: RegExp }[] = [
  { code: 'en', faculty: /^(ingliz|tarjimonlik)-/ }, { code: 'ru', faculty: /^rus-/ },
  { code: 'de', chair: /^(nemis|roman-german)-/ }, { code: 'fr', chair: /^(fransuz|roman-german)-/ },
  { code: 'ar', chair: /^arab-/ }, { code: 'zh', chair: /^xitoy-/ },
  { code: 'es', chair: /^ispan-/ }, { code: 'ja', chair: /^yapon-/ },
  { code: 'ko', chair: /^koreys-/ }, { code: 'it', chair: /^italyan-/ },
  { code: 'tr', chair: /^turk-/ },
];
export type Tongue = 'en' | 'ru' | 'de' | 'fr' | 'ar' | 'zh' | 'es' | 'ja' | 'ko' | 'it' | 'tr';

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
/** Ruscha "Английский язык" ro'yxatda va koshinda qisqa: "Английский" */
export const brief = (name: string) => name.replace(/ язык$/, '');
/** Tilning o'z tilidagi nomi */
export const NATIVE: Record<Tongue, string> = { en: 'English', ru: 'Русский', de: 'Deutsch', fr: 'Français', ar: 'العربية', zh: '中文', es: 'Español', ja: '日本語', ko: '한국어', it: 'Italiano', tr: 'Türkçe' };
