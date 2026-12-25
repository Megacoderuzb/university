import { contacts, type Contact } from './contacts.ts';
import { plain, type Doc } from './prose.ts';

/**
 * Kafedra matni ko'pincha mudirning aloqa qatorlari bilan boshlanadi: "Kafedra mudiri: …", "Qabul vaqti: …", "Tel.: …".
 * Ular matndan ajratilib, mudirning kartasiga o'tadi. Tanilmagan birinchi xatboshidayoq to'xtaydi, u va undan keyingisi matnda qoladi.
 */
export type Intro = Contact & { name: string; place: string };

const label = (list: string) => new RegExp(`^(?:${list})\\s*(?:[:：–—-]\\s*|(?=\\d|$)|(?<=[间間])\\s*)`, 'iu');
const HEAD = label('(?:the )?head of (?:the )?department|kafedra mudir(?:i|asi)|заведующ(?:ий|ая) кафедрой|[教系](?:研室)?主任|dekan|декан(?: факультета)?|dean|院长');
const POST = label('lavozimi(?: va unvoni)?|должность(?: и (?:звание|уч[её]ная степень))?|position(?: and (?:degree|title))?|职务|职位');
const DEGREE = label('ilmiy darajasi(?: va unvoni)?|уч[её]ная степень(?: и звание)?|academic degree(?: and title)?|学位职称');
const HOURS = label('qabul (?:vaqt(?:i|lari|lar)|kunlari)|iş vaqti|(?:время|часы|дни(?: и время)?) при[её]ма|при[её]мн(?:ые (?:дни|часы)|ое время)|при[её]м|reception (?:hours|time|days(?: and times)?)|days of reception|(?:office|working) hours|接待(?:\\s*营业)?时间|工作时间');
const PHONE = label('tel(?:efon)?\\.?(?: raqami?)?|тел(?:ефон)?\\.?|phone(?: number)?|tel\\. number|(?:联系)?电话');
const MAIL = label('e-?mail(?: address)?|elektron po[cç]h?ta|эл(?:ектронная|\\.)? ?почта|(?:电子)?邮[箱件]');
const PLACE = label('kafedra joylaşgan bino|расположение(?: кафедры)?|здание, в котором расположена кафедра|(?:department )?location|department located building|the building where the department is located is(?: the)?|办公地点|地址');

/** "Kafedra mudiri" so'zi kartada bor, darajadan tushib qoladi */
const JOB = /(?:^|[,，、]\s*)(?:(?:department )?head of (?:the )?department|kafedra mudir(?:i|asi)|заведующ(?:ий|ая) кафедрой|[教系](?:研室)?主任)\s*(?=[,，、.。]|$)[,，、]?/giu;
const TITLES = /PhD|DSc|doktori|nomzodi|доктор|кандидат|д\.ф\.н|doctor|candidate of|professor|dotsent|öqituvçi|доцент|博士|教授/iu;
const NAME = /^(?:(?:\p{Lu}[\p{L}\p{M}’‘ʻʼ'.-]*|qizi|öğli|o‘g‘li|ogli)(?:\s+|$)){2,5}$|^[\p{sc=Han}·・]{5,30}$/u;

/** Chetidagi tinish belgilari; ochilgani yo'q qavs ham */
const tidy = (s: string) => { const t = s.replace(/^[\s,，(（]+|(?:(?<!\b[ap]\.m)[.。]|[\s,，])+$/g, ''); return /[(（]/.test(t) ? t : t.replace(/[)）]$/, ''); };
const upper = (s: string) => s && s[0]!.toUpperCase() + s.slice(1);
const fact = (s: string) => upper(tidy(s.replace(JOB, ',')).replace(/\s+([,)])/g, '$1'));
/** "Duşanba-Payşanba (14:00-16:00)" → "Duşanba–Payşanba, 14:00–16:00" */
const hours = (s: string) => comma(upper(tidy(s.replace(/[~－]/g, '-').replace(/[(（]\s*(?=(?:from |с )?\d)/g, ', ').replace(/[)）]$/, '').replace(/[:：]\s*(?=\d{1,2}:\d\d\s*[-–—])/g, ', ').replace(/[:：,，\s]+, /g, ', ').replace(/\s*[-–—]\s*/g, '–').replace(/\s{2,}/g, ' ').replace(/(\d) gaça$/, '$1'))));
const comma = (s: string) => { const t = s.replace(/(?<=\p{L}),? (?=\d{1,2}:\d\d(?: [AP]M)?–)/gu, ', '); return /\p{sc=Han}/u.test(t) ? t.replace(/, /g, '，') : t; };
const none = (): Intro => ({ name: '', rest: '', hours: '', phones: [], ext: '', emails: [], place: '' });

export function intro(doc: Doc): { card: Intro; doc: Doc } {
  const card = none();
  let used = 0, waiting = false;
  /** Bitta qator. `next`: keyingi qator, yorliqsiz ism shunga qarab taniladi */
  const take = (line: string, next: string): boolean => {
    const after = (re: RegExp) => { const m = re.exec(line); return m && line.slice(m[0].length).trim(); };
    const person = (s: string) => { const m = /^([^,，(（]+)(?:[,，(（]\s*(.*))?$/.exec(s); if (!m) return false; card.name = m[1]!.trim(); waiting = false; if (m[2]) card.rest ||= fact(m[2]); return true; };
    const head = after(HEAD);
    if (head !== null) { if (head) return head.length < 160 && person(head); waiting = true; return true; }
    const post = after(POST) ?? after(DEGREE);
    if (post !== null) { if (post.length > 160) return false; card.rest ||= fact(post); return true; }
    const time = after(HOURS);
    if (time) { if (time.length > 90 || !/\d/.test(time)) return false; card.hours = hours(time); return true; }
    const phone = after(PHONE);
    if (phone) { const c = contacts(`tel: ${phone}`); if (!c.phones.length || phone.replace(/\D/g, '').length % 9 > 3) return false; card.phones.push(...c.phones); return true; }
    const mail = after(MAIL) ?? (/^\S+@\S+$/.test(line) ? line : null);
    if (mail) { const c = contacts(mail.replace(/\s+@/, '@')); if (!c.emails.length || c.rest) return false; card.emails.push(...c.emails); return true; }
    const place = after(PLACE);
    if (place) { if (place.length > 120) return false; card.place = fact(place); return true; }
    if (waiting && line.length < 160 && (NAME.test(line.split(/[,，(（]/)[0]!.trim()))) return person(line);
    if (!card.name && !used && NAME.test(line) && [POST, DEGREE, HOURS].some((re) => re.test(next))) return person(line);
    if (card.name && !card.rest && line.length < 130 && TITLES.test(line) && !/\d/.test(line)) { card.rest = fact(line); return true; }
    return false;
  };
  const parts = doc.blocks.slice(0, 14).map((b) => (/^<(p|h[2-4])\b/.test(b) ? b.split(/<br\s*\/?>/i).map(plain).filter(Boolean) : null));
  for (let i = 0; i < parts.length && parts[i]; i++) {
    const before = structuredClone(card), was = waiting;
    if (!parts[i]!.every((line, n) => take(line, parts[i]![n + 1] ?? parts[i + 1]?.[0] ?? ''))) { Object.assign(card, before); waiting = was; break; }
    used = i + 1;
  }
  if (!card.name || waiting) return { card: none(), doc };
  const gone = new Set(doc.blocks.slice(0, used).flatMap((b) => /^<h2 id="([^"]+)"/.exec(b)?.[1] ?? []));
  return { card, doc: { blocks: doc.blocks.slice(used), toc: doc.toc.filter((h) => !gone.has(h.id)) } };
}
