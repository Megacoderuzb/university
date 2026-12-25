/** BOSH HARFLAR bilan yozilgan ism, sarlavha va atamalarni oddiy ko'rinishga keltiradi */

/** Kichik harfga tushmaydigan qisqartma va atoqli otlar */
const KEEP = new Map(`
  UzSWLU UzSWLUda ÖzDJTU ÖzDJTUda O‘zDJTU УзГУМЯ УзДЖТУ УзГУМЯ-да ИТИ АРМ TXT TOMTT CHTO‘IK HEMIS QS SDG IIB УВД ОВД OTM ОАВ OAV СМИ PÖ TINGK AKT KPI AI II III IV VI VII VIII IX XI XII XIX XX XXI
  PhD DSc IELTS TOEFL APTIS CEFR TESOL TEFL TOPIK HSK JLPT KOICA JICA GKS KOPIA DAAD FIBAA AQŞ США USA UK BMT ООН YUNESKO ЮНЕСКО UNESCO PIRLS PISA Moodle Erasmus I
  Özbekiston Özbekistonda Özbekistonning Özbekistondagi O‘zbekiston Respublikasi Respublikasining Toşkent Uçtepa Universiada Navröz Turkiya Turkiyada Turkiyadagi
  Ўзбекистон Ўзбекистонда Республикаси Республикасининг
  Узбекистан Узбекистана Узбекистане Республики Республика Учтепинского Ташкент Ташкента Ташкенте Файнберга
  Uzbekistan Uzbek English Russian Chinese Korean German French Arabic Japanese Spanish Italian Turkish Uchtepa Tashkent Faynberg
`.trim().split(/\s+/).map((w) => [w.toUpperCase(), w])).set('ENGLIŞ', 'English');
/** Qisqartma: birinchi harfidan boshqa joyida ham bosh harf bor (UzSWLU, QS) */
const acronym = (w: string) => /.\p{Lu}/u.test(KEEP.get(w.toUpperCase()) ?? '');
const PHRASES: [RegExp, string][] = [
  [/(uzbekistan|uzbek) state world languages university/gi, 'Uzbekistan State World Languages University'],
  [/uzbek state university of world languages/gi, 'Uzbek State University of World Languages'], [/republic of uzbekistan/gi, 'Republic of Uzbekistan'],
  [/ministry of higher education, science and innovation/gi, 'Ministry of Higher Education, Science and Innovation'],
  [/ministry of higher and secondary special education/gi, 'Ministry of Higher and Secondary Special Education'],
  [/cabinet of ministers/gi, 'Cabinet of Ministers'], [/youth union/gi, 'Youth Union'], [/\bno\. (?=\d)/g, 'No. '],
  [/vazirlar mahkamasi/g, 'Vazirlar Mahkamasi'], [/кабинета министров/g, 'Кабинета Министров'], [/молод[её]жного союза/g, 'Молодёжного союза'],
  [/shukron city/gi, 'Shukron City'], [/ustoz media/gi, 'Ustoz Media'], [/TXT group/g, 'TXT Group'], [/en francais/g, 'en français'],
  [/узбек(ист)?анского государственного/g, 'Узбек$1анского государственного'], [/узбекск(ий|ого|ом|им) (?=государственн)/g, 'Узбекск$1 '],
];
const WORD = /[\p{L}\p{M}\d’‘ʻʼ'`]+(?:-[\p{L}\p{M}\d’‘ʻʼ'`]+)*/gu;
const isUp = (w: string) => w === w.toUpperCase() && w !== w.toLowerCase();
const cap = (w: string) => w.replace(/\p{L}/u, (c) => c.toUpperCase());

const KIN = /^(?:qizi|öğli|uğli|o[‘’ʻ']g[‘’ʻ']li|qi‘zi‘|kizi|ugli|ogli|qyzy|кизи|қизи|кызы|угли|ўғли|оглы)$/iu;
const FATHER = /(?:[oe]v(?:na|iç|ich)|[ое]в(?:на|ич)|(?:^|\s)(?:qizi|öğli|кизи|угли))$/iu;
/** RADJABOV SARDOR BAXTIYOROVIÇ → Radjabov Sardor Baxtiyoroviç. Otasining ismi o'rniga yozilgan XXX tushib qoladi. Oddiy yozilgan ismga tegmaydi. */
export function personName(name: string): string {
  const s = name.replace(/&#0?39;/g, '’').replace(/(?:^|\s)XXX(?=\s|$)/g, '').replace(/\s+/g, ' ').trim();
  if (!isUp(s)) return s.replace(/ (?:Uğli|Öğli)$/, ' öğli').replace(/ Qizi$/, ' qizi');
  return s.replace(/-(?=qizi$|öğli$)/iu, ' ').split(' ').map((w) => (KIN.test(w) ? w.toLowerCase().replace('uğli', 'öğli') : w.toLowerCase().replace(/(^|-)\p{L}/gu, (c) => c.toUpperCase()))).join(' ');
}

const letters = (w: string[]) => w.join('').match(/\p{L}/gu)?.length ?? 0;
/** Baqirib yozilganmi. Guruh kodi (FKOR 2125) va qisqartmalar hisobga kirmaydi. */
export function loud(text: string): boolean {
  if (/^\s*(?!GROUP|ГРУППА)\p{Lu}+[ -]?\d+\s*$/u.test(text)) return false;
  const all = (text.match(WORD) ?? []).filter((w) => !acronym(w) && /\p{L}/u.test(w)), up = all.filter(isUp);
  return up.some((w) => letters([w]) > 4) && letters(up) > letters(all) / 2;
}

/** Bitta matnning bo'laklari ketma-ket beriladi: gap boshi bo'lakdan bo'lakka eslab qolinadi */
export function calmer(): (text: string) => string {
  let start = true;
  return (text) => {
    let out = '', from = 0;
    const between = (s: string) => { if (/[.!?…]["”»)]?\s*$|[«“„]\s*$/.test(s)) start = true; out += s; };
    for (const m of text.matchAll(WORD)) {
      between(text.slice(from, m.index));
      from = m.index + m[0].length;
      const w = m[0], known = KEEP.get(w.toUpperCase());
      if (known && isUp(w)) out += known;
      else if (!isUp(w) || /^\p{Lu}\d+$/u.test(w)) out += w;
      else out += start && !/^\d/.test(w) ? cap(w.toLowerCase()) : w.toLowerCase();
      start = false;
    }
    between(text.slice(from));
    return PHRASES.reduce((s, [re, to]) => s.replace(re, to), out);
  };
}
export function calm(text: string): string {
  const t = text.replace(/^(?:\p{Lu} ){3,}\p{Lu}$/u, (x) => x.replace(/ /g, '')); // «N I Z O M»
  if (!loud(t)) return text;
  const date = /^\d{1,2}\.\d{1,2}\.\d{2,4}\s+/.exec(t)?.[0];
  if (date) return date + calm(t.slice(date.length));
  return isUp(t) && FATHER.test(t.trim()) && t.trim().split(/\s+/).length < 5 && !/[^\p{L}\s’‘ʻʼ'`-]/u.test(t) ? personName(t) : calmer()(t);
}
