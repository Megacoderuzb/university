import type { Program } from './api';

/** Universitetda dasturi bor tillar, har biri o'z nomi bilan */
export const TONGUES = [
  { code: 'en', name: 'English', lang: 'en' }, { code: 'ru', name: 'Русский', lang: 'ru' },
  { code: 'de', name: 'Deutsch', lang: 'de' }, { code: 'fr', name: 'Français', lang: 'fr' },
  { code: 'ar', name: 'العربية', lang: 'ar' }, { code: 'zh', name: '中文', lang: 'zh-CN' },
  { code: 'es', name: 'Español', lang: 'es' }, { code: 'ja', name: '日本語', lang: 'ja' },
  { code: 'ko', name: '한국어', lang: 'ko' }, { code: 'it', name: 'Italiano', lang: 'it' },
  { code: 'tr', name: 'Türkçe', lang: 'tr' },
];

/** Bir dasturning kunduzgi va kechki shakllari bazada alohida qator: sanoqda bitta dastur */
export const distinct = (programs: Program[]) => [...new Map(programs.map((p) => [`${p.level} ${p.code} ${p.name}`, p])).values()];
