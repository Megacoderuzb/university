/** Xodim kartasidagi erkin yozilgan izohdan ish vaqti, telefon va emailni ajratadi: "Duşanba: 15.00-17.00 Telefon: (+998 71) 230-13-40 (Içki raqam 1009) E-mail: …" */
export type Contact = { hours: string; phones: { tel: string; text: string }[]; ext: string; emails: string[]; rest: string; place?: string };

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PHONE = /(?<!\d)(?:\(?\+?\s?998[\s()–-]*)?\(?(\d{2})\)?[\s–-]*(\d{3})[\s–-]*(\d{2})[\s–-]*(\d{2})(?!\d)/g;
const EXT = /[(（]\s*(?:içki raqam\p{L}*|внутренний номер|extension|(?:校内)?分机号?)\s*[:：]?\s*([\d, ]*\d)\s*[)）]/iu;
const HOURS = /(?:(?<day>\p{L}[\p{L}\p{M}’'ʼ, –-]*)[:：]?\s*)?(?<!\d)(\d{1,2})[.:](\d{2})\s*[-–—]\s*(\d{1,2})[.:](\d{2})(?!\d)/u;
const LABELS = /(?:iş vaqti|qabul (?:vaqti|kunlari)|рабочее время|время работы|(?:при[её]мные дни|дни при[её]ма)|(?:work(?:ing)?|office) hours|reception days|[工接][作待][时時][间間])\s*(?:[:：]|$)|(?<!\p{L})(?:telefon|t[eе]l|тел(?:ефон)?|phone|e-?mail)(?!\p{L})\.?\s*[:：]?|(?:电话|電話|电子邮[件箱]|電子郵件)\s*[:：]?/giu;

export function contacts(note: string): Contact {
  // "8:30 dan 16:30 gaça", "с 8:30 до 16:30" ham oraliq
  let s = note.replace(/\s+/g, ' ').replace(/(?:(?:s[oо]at|с)\s+)?(\d{1,2}[.:]\d{2})\s*(?:dan|до)\s+(\d{1,2}[.:]\d{2})(?:\s*ga(?:ça)?(?!\p{L}))?/giu, '$1-$2');
  const cut = (re: RegExp) => { const m = s.match(re) ?? []; s = s.replace(re, ' '); return m; };
  const ext = EXT.exec(s)?.[1]?.replace(/\s*,\s*/g, ', ') ?? '';
  s = s.replace(EXT, ' ');
  const emails = cut(EMAIL).map((x) => x.replace(/\.$/, ''));
  const phones = [...s.matchAll(PHONE)].map(([, a, b, c, e]) => ({ tel: `+998${a}${b}${c}${e}`, text: `+998 ${a} ${b} ${c} ${e}` }));
  s = s.replace(PHONE, ' ').replace(LABELS, ' ');
  const h = HOURS.exec(s), day = h?.groups?.day?.replace(/[\s,–-]+$/, '').trim();
  const hours = h ? `${day ? `${day}, ` : ''}${h[2]}:${h[3]}–${h[4]}:${h[5]}` : '';
  if (h) s = s.replace(h[0], ' ');
  s = s.replace(/\s+/g, ' ').replace(/^[\s,;:.–-]+|[\s,;:–-]+$/g, '');
  return { hours, phones, ext, emails, rest: /\p{sc=Han}|(?:\p{L}.*){3}/u.test(s) ? s : '' };
}

/** Telefon orqali terganda ichki raqam ikki soniyadan keyin o'zi teriladi */
export const dial = (tel: string, ext = '') => `tel:${tel}${/^\d+$/.test(ext) ? `,${ext}` : ''}`;
