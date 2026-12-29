import { live, type Locale } from './live';

const UZ: Record<string, string> = { RU: 'Rossiya', KZ: 'Qozoğiston', ES: 'Ispaniya', KR: 'Koreya Respublikasi', TR: 'Turkiya', JP: 'Yaponiya', IT: 'Italiya', CN: 'Xitoy', DE: 'Germaniya', FR: 'Fransiya', SK: 'Slovakiya', ID: 'Indoneziya', TJ: 'Tojikiston', BR: 'Braziliya', BY: 'Belarus', US: 'AQŞ', GB: 'Buyuk Britaniya', SE: 'Şvetsiya', KG: 'Qirğiziston', CY: 'Kipr', MX: 'Meksika', BE: 'Belgiya', DZ: 'Jazoir', CO: 'Kolumbiya', TM: 'Turkmaniston', IR: 'Eron', IN: 'Hindiston', MY: 'Malayziya', PL: 'Polşa' };
const NEW: [RegExp, string][] = [[/[Oo][‘ʻ'’]/g, 'ö'], [/[Gg][‘ʻ'’]/g, 'ğ'], [/Sh/g, 'Ş'], [/sh/g, 'ş'], [/Ch/g, 'Ç'], [/ch/g, 'ç']];
/** Davlat nomi sayt tilida. Yuqorida yo'g'i brauzer lug'atidan olinib, yangi alifboga o'giriladi */
export function country(code: string, l: Locale): string {
  const of = (lang: string) => new Intl.DisplayNames([lang], { type: 'region', style: 'short' }).of(code) ?? code;
  return l === 'uz' ? UZ[code] ?? NEW.reduce((s, [a, b]) => s.replace(a, b), of('uz')).replace(/^ö/, 'Ö') : of(l === 'cn' ? 'zh' : l);
}

export type Land = { code: string; name: string; list: [name: string, site: string][] };
/** Hamkorlar davlatlar bo'yicha, hamkori ko'pi oldinda. Ro'yxat admin paneldagi «Hamkorlar» sahifasida */
export function lands(l: Locale): Land[] {
  const all = new Map<string, Land['list']>();
  for (const p of live().partners) all.set(p.country, [...(all.get(p.country) ?? []), [p.name, p.site]]);
  return [...all].map(([code, list]) => ({ code, name: country(code, l), list })).sort((a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name, l === 'cn' ? 'zh' : l));
}
