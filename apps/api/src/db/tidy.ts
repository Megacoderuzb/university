import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { readFile } from 'node:fs/promises';
import { calm, calmer, loud, personName } from '../common/calm.js';
import { normalize, searchText, stripHtml } from '../common/text.js';
import { ADMISSION, DOCTORAL_ADMISSION, DOCTORAL_FIELDS, INDEPENDENT_RESEARCH, PROGRAM_PAGES, REGISTER } from './admission.js';
import type { Tx } from './fixes.js';
import { chairs, faculties, facultyStaff, pages, people, posts, settings, type DocLink, type I18n, type Locale, type PersonCard } from './schema.js';
import { CARBON_METHOD, DOCUMENTS, INTERNATIONAL, ROLES, ROLES_CN } from './texts.js';
import { DEANS, RECTORATE, unitName } from './unit-names.js';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const each = (v: I18n, f: (t: string, l: Locale) => string): I18n => Object.fromEntries(Object.entries(v).map(([l, t]) => [l, f(t, l as Locale)]));
/** Teg ichiga (havola, manzil) tegmasdan faqat matnni o'zgartiradi */
const nodes = (html: string, f: (t: string) => string) => html.split(/(<[^>]+>)/).map((x, i) => (i % 2 ? x : f(x))).join('');

/** Bir so'z ichida aralashib ketgan lotin va kirill harflari: ko'rinishi bir xil, lekin qidiruv topmaydi, ovoz o'qiy olmaydi */
const CYR = 'аеосрхуіАВЕКМНОРСТХІ', LAT = 'aeocpxyiABEKMHOPCTXI';
const swap = (w: string, from: string, to: string) => w.replace(/./gu, (c) => to[from.indexOf(c)] ?? c);
const oneScript = (t: string, l: Locale) => t.replace(/[\p{L}\p{M}’‘ʻʼ'`]+/gu, (w) => {
  if (!/[a-zöğşç]/i.test(w) || !/[\u0400-\u04FF]/.test(w)) return w;
  const lat = swap(w.replace(/[ьЬ]/g, ''), CYR, LAT), cyr = swap(w, LAT, CYR), latOk = !/[\u0400-\u04FF]/.test(lat), cyrOk = !/[a-zöğşç]/i.test(cyr);
  return latOk && (l !== 'ru' || !cyrOk) ? lat : cyrOk ? cyr : w;
})
  // Lotin yozuvidagi ism oldidagi kirill bosh harf (M.О.Obidova) va til darajasi (А1)
  .replace(/(?<!\p{L})([АВЕКМНОРСТХ])(?=\.(?:\s?\p{Lu}\.)?\s?[A-ZÖĞŞÇ])|(?<![\p{L}\d])([АВС])(?=[12](?!\d))/gu, (c) => swap(c, CYR, LAT));

/** An'anaviy ierogliflar soddalashtirilgan yozuvga: saytning qolgan xitoycha matni shu yozuvda */
const OLD_HAN = '學電茲語國賽間烏積資話郵別際績獲訊築數樓園綠時長參獨協並這與創優異舉辦講榮該獎現環極務專業諾習項響晉級決還亞來脫穎勵禮紀紮實發潛體師驕悅們熱賀願後術動輝';
const NEW_HAN = '学电兹语国赛间乌积资话邮别际绩获讯筑数楼园绿时长参独协并这与创优异举办讲荣该奖现环极务专业诺习项响晋级决还亚来脱颖励礼纪扎实发潜体师骄悦们热贺愿后术动辉';
const simplified = (t: string) => swap(t, OLD_HAN, NEW_HAN);

/** O'zbekcha matn ichida kirill yozuvida qolgan gaplar. Ruscha iboralar va nashr etilgan maqola nomlari (« ») shundayligicha qoladi */
const KIRILL: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ç', ш: 'ş', ъ: '’', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'ö', қ: 'q', ғ: 'ğ', ҳ: 'h' };
export const latin = (t: string) => t.replace(/[\u0400-\u04FF]/g, (c, i: number) => {
  const low = c.toLowerCase(), before = t[i - 1] ?? '';
  const r = low === 'е' ? (/[аеёиоуэюяўъь]/i.test(before) || !/\p{L}/u.test(before) ? 'ye' : 'e') : KIRILL[low] ?? c;
  if (c === low) return r;
  return r.length > 1 && !/\p{Lu}/u.test(t[i + 1] ?? '') ? r[0]!.toUpperCase() + r.slice(1) : r.toUpperCase();
});
const uzbekCyrillic = (t: string) => /[ўқғҳЎҚҒҲ]|(?<!\p{L})(?:ва|билан|учун|йил|бўйича|мақола|устозлар|базасида|Ўриндош|та)(?!\p{L})/u.test(t);

/** Yopishib qolgan so'zlar va gaplar, bir xil tutuq belgisi */
function clean(t: string, l: Locale): string {
  if (l === 'cn') return simplified(t).replace(/\*\*/g, '');
  let s = oneScript(t, l);
  if (l === 'uz' && uzbekCyrillic(s) && !/^\s*\d+\. \p{Lu}\./u.test(s)) s = latin(s.replace(/Хужалик/g, 'Хўжалик').replace(/Махаллий/g, 'Маҳаллий'));
  // Sayt yangi alifboda, eski yozuvdagi «o‘», «g‘» kirill «о» bilan yozilgani uchun o'girilmay qolgan
  if (l === 'uz') {
    s = s.replace(/(?<!obr|CHT)([oOgG])(?:\s?[‘ʻ]|[’'])(?=\p{L}|\.\p{Lu})|(?<!\p{L})(G)’(?=\.)/gu, (_, a: string, b: string) => ({ o: 'ö', O: 'Ö', g: 'ğ', G: 'Ğ' })[a ?? b]!)
      .replace(/obro‘/g, 'obrö').replace(/(?<=\b[Mm]a|MA)’ (?=naviy|NAVIY|rif|RIF)/g, '’').replace(/BAĞRIKENGLIK VA YoŞLAR/g, 'Bağrikenglik va yoşlar');
  }
  if (l === 'ru') s = s.replace(/№\s?(?=\d)/g, '№\u00a0').replace(/УзДЖТУ/gi, 'УзГУМЯ');
  return s
    .replace(/Mirziyoev/g, 'Mirziyoyev')
    .replace(/(?<=\p{L})[ʼ`'](?=\p{L})/gu, '’')
    .replace(/(?<=\p{Ll}{3})([.,;:!?])(?=\p{Lu}\p{Ll})/gu, '$1 ')
    .replace(/(?<![\d.\p{L}])(\d{1,2}\.)(?=\p{Lu}\p{Ll}{2})/gu, '$1 ');
}
const line = (t: string, l: Locale) => (l === 'cn' && /[\u4E00-\u9FFF]/.test(t) ? clean(t, l) : calm(clean(t, l)));

/** Tarjima dasturidan qolib ketgan gap: «Here’s the translation of your message into Chinese:» */
const ROBOT = /^(?:here[’']?s? (?:is )?the translation\b.*|.*вот перевод предоставленного.*|(?:当然，?)?以下是.{0,24}(?:翻译|译文|中文版本|翻译成中文)|中文翻译)\s*[:：]$/i;

function body(html: string, l: Locale): string {
  let s = html;
  if (l === 'cn') s = s.replace(/<(p|h[2-4])>((?:(?!<\/\1>)[\s\S])*)<\/\1>/g, (all, _tag, inner: string) => (ROBOT.test(stripHtml(inner)) ? '' : all)).trim();
  // Bitta so'z bir necha <strong> ga bo'lingan: «УЗБЕ</strong><strong>К»
  s = s.replace(/<\/(strong|em|u)>(\s*)<\1>/g, '$2');
  s = nodes(s, (t) => clean(t, l));
  if (l === 'cn') return s;
  // «Dekan:</strong>Adilbek»: tegdan keyin yopishib qolgan so'z
  s = s.replace(/([:.,;])(<\/(?:strong|em|u)>)(?=[\p{L}(])/gu, '$1$2 ');
  const quiet = (inner: string) => { const f = calmer(); return inner.split(/(<[^>]+>|&[a-z#0-9]+;)/i).map((x, i) => (i % 2 ? x : f(x))).join(''); };
  const block = (all: string, open: string, inner: string, close: string) => {
    const t = stripHtml(inner);
    if (!loud(t)) return all;
    const done = calm(t);
    // Ism (familiya, ism, ota ismi) boshqacha yoziladi: u teglarsiz bitta bo'lak bo'lsagina almashtiriladi
    return open + (done !== calmer()(t) && inner.includes(t) ? inner.replace(t, done) : quiet(inner)) + close;
  };
  return s
    .replace(/(<(h[2-4]|p|td|th|li)\b[^>]*>)((?:(?!<(?:h[2-4]|p|td|th|li|ul|ol|table)\b|<\/\2>)[\s\S])*)(<\/\2>)/g, (all, open: string, _t, inner: string, close: string) => block(all, open, inner, close))
    .replace(/(<strong>)([^<]+)(<\/strong>)/g, (all, open: string, inner: string, close: string) => block(all, open, inner, close));
}

/** Matnlarda uchragan, umumiy qoidaga tushmaydigan xatolar: birinchi qator hamma sahifaga, qolgani bitta sahifaga */
type Fix = [from: string | RegExp, to: string];
const EVERYWHERE: Fix[] = [
  [/davlatuniversiteti/g, 'davlat universiteti'], [/UNIVERSITYTO/g, 'UNIVERSITY TO'], [/Pоступление/g, 'Поступление'], [/TILILARI/g, 'TILLARI'],
  // Alifbo o'girilganda ş, ç, ö havolalarning ichida ham almashib ketgan, shuning uchun ular ochilmaydi
  [/t\.me\/UzDJTUTijoratlaştiriş/g, 't.me/UzDJTUTijoratlashtirish'], [/t\.me\/qoşmatalimmdasturi/g, 't.me/qoshmatalimmdasturi'],
  [/yoşlarakademiyasi_uzdjtu/g, 'yoshlarakademiyasi_uzdjtu'], [/yoşlarittifoqi_uzdjtu/g, 'yoshlarittifoqi_uzdjtu'],
  [/r\.urişevna@mail\.ru/g, 'r.urishevna@mail.ru'], [/Şarona84@mail\.ru/g, 'Sharona84@mail.ru'],
];
const EXACT: Record<string, Fix[]> = {
  'ozbekiston-davlat-jahon-tillari-universiteti-kengashi': [['boTgan', 'bölgan'], ['maTumotlami', 'ma’lumotlarni'], [/(\p{L}{3,})lami(?=[\s,.;:<])/gu, '$1larni']],
  'ingliz-tili-tarjima-nazariyasi-kafedrasi': [['DepartmentKhushnuda', 'Department Khushnuda'], ['etdiJoriy', 'etdi. Joriy']],
  'ingliz-tilini-oqitish-metodikasi-3-kafedrasi': [[/Методика<\/strong><strong>преподавания<\/strong><strong>английского<\/strong><strong>языка<\/strong>/, 'Методика преподавания английского языка </strong>']],
  'zamonaviy-axborot-texnologiyalari-va-suniy-intellekt-kafedrasi': [[/o ‘zaki/g, 'oğzaki']],
  'hozirgi-zamon-rus-tili-kafedrasi': [['ПРЕПОДАВАЕМЫЕ В КАФЕДРЕ', 'ПРЕПОДАВАЕМЫЕ НА КАФЕДРЕ'], ['РАБОТА В КАФЕДРЫ', 'РАБОТА КАФЕДРЫ']],
  'nemis-tili': [['>/backend/web/files/image/less/video2.mp4<', '>Video (MP4)<']],
  'jismoniy-madaniyat-va-sport-kafedrasi': [['НАУЧНО-ПЕДАГОГИЧЕСКИЙ ОРГАН', 'НАУЧНО-ПЕДАГОГИЧЕСКИЙ ПОТЕНЦИАЛ'], ['ДОСТИЖЕНИЯ ОТДЕЛА', 'ДОСТИЖЕНИЯ КАФЕДРЫ'], ['SCIENTIFIC-PEDAGOGICAL AUTHORITY', 'ACADEMIC QUALIFICATIONS']],
  'brm-7-arzon-va-toza-energiya': [['В УЗБЕКСКИЙ ГОСУДАРСТВЕННОМ', 'В УЗБЕКСКОМ ГОСУДАРСТВЕННОМ']],
  'iqtidorli-talabalarni-qollab-quvvatlash': [[/УЗБЕКСКИЙ ГОСУДАРСТВЕННЫЙ УНИВЕРСИТЕТ(?= МИРОВЫХ ЯЗЫКОВ)/g, 'УЗБЕКСКОГО ГОСУДАРСТВЕННОГО УНИВЕРСИТЕТА']],
  'kelajakka-qadam-markazi': [[/ОТ Узбекский государственный университет мировых языков/gi, 'УзГУМЯ']],
  'qabul-shartlari': [['УзбекистанСамостоятельный', 'Узбекистан. Самостоятельный']],
  'xorijiy-talabalar-uchun-qabul-shartlari': [[/https:\/\/uzswlu\.uz\/en\/international-cooperation/g, '<a href="/dasturlar">uzswlu.uz/dasturlar</a>']],
  'xalqaro-reytinglar-bilan-ishlash-bolimi': [
    [/https:\/\/uzswlu\.uz\/(?:xalqaro-hamkorlik|en\/international-cooperation|ru\/mezhdunarodnoe-sotrudnichestvo)/g, '<a href="/xorijiy-talabalar-uchun-qabul-shartlari">uzswlu.uz/xorijiy-talabalar-uchun-qabul-shartlari</a>'],
  ],
};
const exact = (slug: string, t: string) => [...EVERYWHERE, ...EXACT[slug] ?? []].reduce((s, [from, to]) => s.replace(from as RegExp, to), t);

/** Hujjat nomlaridagi alohida xatolar */
const NAMES: Fix[] = [
  ['ÖZBEKISTON DAVLAT JAHON TILLARI UNIVERSITETI UÇUN ISSIQLIK GAZI INVENTORIYASI.', 'Özbekiston davlat jahon tillari universiteti uçun issiqxona gazlari inventarizatsiyasi'],
  ['КАДАСТР ВЫБРОСОВ ПАРНИКОВЫХ ГАЗОВ В УЗБЕКИСТАНЕ ГОСУДАРСТВЕННЫЙ УНИВЕРСИТЕТ МИРОВЫХ ЯЗЫКОВ', 'Кадастр выбросов парниковых газов Узбекского государственного университета мировых языков'],
  ['ANTI DISCRIMINATION AND ANTI HARASSMENT POLICY OF UZBEKISTAN STATE', 'Anti-discrimination and anti-harassment policy of UzSWLU'],
  [/^П Р О Г Р А М М А\s+/, 'Программа '], ['IMМРАСТ', 'IMPACT'], ['РАЗЛИЧИИ НА', 'РАЗЛИЧИЙ НА'], ['lingvisrik', 'lingvistik'], [/Quality Departmen$/, 'Quality Department'],
];
/** Boshqatdan yozilgan matnlar: eski matnning belgisi hali turgan bo'lsagina almashadi */
const REWRITTEN: Record<string, [mark: string, text: I18n]> = {
  'xalqaro-aloqalar': ['PerdyuUniversiteti', INTERNATIONAL],
  'brm-13-iqlim-ozgarishga-qarshi-kurashish': ['GHGProtocolCorporateStandard', CARBON_METHOD],
  'qabul-20262027': ['c010d212473670619109e68898a6f971', REGISTER],
  'qabul-shartlari': ['1-bosqiç', DOCTORAL_ADMISSION],
  'mustaqil-izlanuvchi': ['1-bosqiç', INDEPENDENT_RESEARCH],
  doktorantura: ['10.00.04', DOCTORAL_FIELDS],
  ...Object.fromEntries(PROGRAM_PAGES.map((slug) => [slug, ['<table', {}]])),
};
/** Ikki marta yopishtirilgan matnning bittasi qoladi */
const once = (html: string) => {
  const head = /<p>[\s\S]*?<\/p>/.exec(html)?.[0] ?? '', at = head ? html.indexOf(head, head.length) : -1;
  return at > 0 && stripHtml(html.slice(0, at)) === stripHtml(html.slice(at)) ? html.slice(0, at).trim() : html;
};

const file = (url: string) => url.split('/').at(-1)!;
const documentName = (x: DocLink): I18n => DOCUMENTS[file(x.url)] ?? each(x.title, (t, l) => line(NAMES.reduce((s, [from, to]) => s.replace(from as RegExp, to), exact('', t)), l));

/** Xat bormaydigan manzillar: eski sayt emaili yo'q xodimga yasab bergani va domeni buzilganlari */
const DEAD = /@(?:defaultuzswlu\.uz|(?:.+\.)?gmail\.uz|gmail1989\.com|88\.mal\.ru)$/i;
const email = (e: string | null) => (!e || DEAD.test(e) ? null
  : e.replace(/\.{2,}/g, '.').replace(/@(?:gamil|gmai|gmil|gnail)\.com$|@gmail\.ru$/i, '@gmail.com').replace(/@uzswiu\.uz$/i, '@uzswlu.uz'));

async function staffNames(tx: Tx) {
  for (const p of await tx.select({ id: people.id, name: people.name, email: people.email }).from(people)) {
    const name = personName(clean(p.name, 'uz')), mail = email(p.email);
    if (name !== p.name || mail !== p.email) await tx.update(people).set({ name, email: mail, search: normalize(name) }).where(eq(people.id, p.id));
  }
  const [djurayev] = await tx.select({ id: people.id }).from(people).where(and(eq(people.name, DEANS['sarq-filologiyasi-fakulteti']!), eq(people.email, 'jahongirturobov@mail.ru')));
  // Boshqa odamning emaili yozilgan, to'g'risi fakultet matnida
  if (djurayev) await tx.update(people).set({ email: 'fdx8585@mail.ru' }).where(eq(people.id, djurayev.id));
}

const card = (s: PersonCard, slug: string): PersonCard => {
  const name = each(s.name, (t, l) => (l === 'cn' ? personName(simplified(t)) : personName(clean(t, l)))), fix = slug === 'rektorat' ? RECTORATE[name.uz ?? ''] : undefined;
  const hit = fix?.was.test(s.role.uz ?? '');
  // Xitoycha izoh boshida lavozim takrorlangan
  const note = each(s.note, (t, l) => { const x = clean(t, l); return hit && l === 'cn' ? x.replace(/^\S*校长\s+/, '') : x; });
  const role = hit ? fix!.role : each(s.role, (t, l) => ROLES[t.trim()] ?? line(t, l).replace(/Registrar’s Offic$/, 'Registrar’s Office'));
  if (!role.cn && ROLES_CN[role.uz ?? '']) role.cn = ROLES_CN[role.uz!]!;
  return { ...s, name, role, note };
};

async function pageTexts(tx: Tx) {
  const updatedAt = sql`${pages.updatedAt}`;
  const names = JSON.parse(await readFile(new URL('../../../seed/page-names.json', import.meta.url), 'utf8')) as Record<string, Partial<Record<Locale, [string, string?]>>>;
  for (const p of await tx.select({ id: pages.id, slug: pages.slug, title: pages.title, body: pages.body, documents: pages.documents, staff: pages.staff }).from(pages)) {
    const title = each(p.title, line), staff = p.staff.map((s) => card(s, p.slug));
    // [eski, yangi] nom, yoki tarjimasi umuman bo'lmasa [yangi]. Admin o'zgartirgan nomga tegilmaydi.
    for (const [l, v] of Object.entries(names[p.slug] ?? {}) as [Locale, [string, string?]][]) if ((title[l] ?? '') === (v.length === 2 ? v[0] : '')) title[l] = v.at(-1)!;
    const documents = p.documents.filter((x) => DOCUMENTS[file(x.url)] !== null).map((x) => ({ ...x, title: documentName(x) }));
    const fresh = REWRITTEN[p.slug], text = fresh && p.body.uz?.includes(fresh[0]) ? fresh[1] : each(p.body, (t, l) => once(body(exact(p.slug, t), l)));
    if (same([title, documents, staff, text], [p.title, p.documents, p.staff, p.body])) continue;
    await tx.update(pages).set({ title, documents, staff, body: text, search: searchText(title, text), updatedAt }).where(eq(pages.id, p.id));
  }
  for (const p of await tx.select({ id: posts.id, title: posts.title, body: posts.body }).from(posts)) {
    const title = each(p.title, line), text = each(p.body, body);
    if (!same([title, text], [p.title, p.body])) await tx.update(posts).set({ title, body: text, search: searchText(title, text), updatedAt: sql`${posts.updatedAt}` }).where(eq(posts.id, p.id));
  }
}

async function units(tx: Tx) {
  for (const table of [faculties, chairs] as const) {
    for (const u of await tx.select({ id: table.id, slug: table.slug, name: table.name, body: table.body }).from(table)) {
      const name = each(unitName(u.slug, u.name), line), text = each(u.body, (t, l) => body(exact(u.slug, t), l));
      if (!same([name, text], [u.name, u.body])) await tx.update(table).set({ name, body: text }).where(eq(table.id, u.id));
    }
  }
  for (const [slug, name] of Object.entries(DEANS)) {
    const [f] = await tx.select({ id: faculties.id }).from(faculties).where(eq(faculties.slug, slug)), who = await tx.select({ id: people.id }).from(people).where(eq(people.name, name));
    if (!f || who.length !== 1) continue;
    const staff = await tx.select().from(facultyStaff).where(eq(facultyStaff.facultyId, f.id));
    if (staff.some((s) => s.position === 'Dekan' || s.personId === who[0]!.id)) continue;
    await tx.insert(facultyStaff).values({ facultyId: f.id, personId: who[0]!.id, position: 'Dekan', order: Math.min(0, ...staff.map((s) => s.order)) - 1 });
  }
}

/** Ichida hech narsa yo'q sahifalar qoralamaga olinadi. Matni kelsa, admin panelda qayta yoqiladi. */
const HOLLOW = ['ikkinchi-va-undan-keyingi-oliy-talim-uchun-tanlovlar', 'begona-goyalarga-qarshi-immunitet', 'davlat-imtihonlari', 'germaniya-otmlari-bilan-hamkorlik',
  'ingliz-tili-1-fakulteti-partner', 'ingliz-tili-2-fakulteti-partner', 'ingliz-tili-3-fakulteti-partner', 'yerostisuvlari', 'doktorantura-seriya', 'hamkor-maktablar'];
/** Uchta havolasi ham kimningdir C: diskiga boradi, ballarning o'zi saytga hech qachon yuklanmagan */
const LOST = '3-yillik-otish-ballari-statistikasi';
async function hide(tx: Tx) {
  const updatedAt = sql`${pages.updatedAt}`;
  // Ota sahifa oxirida: ichidagilari yashirilgandan keyin u ham bo'sh qoladi
  for (const slug of HOLLOW) {
    await tx.update(pages).set({ status: 'draft', updatedAt }).where(and(
      eq(pages.slug, slug), isNull(pages.externalUrl), eq(pages.documents, []), eq(pages.staff, []),
      sql`not exists (select 1 from jsonb_each_text(${pages.body}) t where trim(t.value) <> '')`,
      sql`not exists (select 1 from pages c where c.parent_id = ${pages.id} and c.status = 'published')`,
    ));
  }
  await tx.update(pages).set({ status: 'draft', updatedAt }).where(and(inArray(pages.slug, [LOST]), eq(pages.documents, []), sql`length(${pages.body}->>'uz') < 600`));
}

/** Binolarning surati «O'quv binolari» sahifasida bor edi, «Aloqa» sahifasida ham ko'rinadi. Nomi mos kelgani olinadi. */
async function buildingPhotos(tx: Tx) {
  const [[row], [page]] = await Promise.all([
    tx.select().from(settings).where(eq(settings.key, 'buildings')), tx.select({ body: pages.body }).from(pages).where(eq(pages.slug, 'oequv-binolari')),
  ]);
  const list = row?.value as { name: I18n; photo?: string | null }[] | undefined;
  if (!list || !page || list.some((b) => b.photo !== undefined)) return;
  const photos = new Map([...(page.body.uz ?? '').matchAll(/<h2>([^<]+)<\/h2>\s*<p><img src="(\/uploads\/[^"]+)"/g)].map((m) => [m[1]!.trim(), m[2]!]));
  await tx.update(settings).set({ value: list.map((b) => ({ ...b, photo: photos.get(b.name.uz ?? '') ?? null })) }).where(eq(settings.key, 'buildings'));
}

/** Ism, sarlavha va atamalar oddiy yozuvga keladi, yopishgan so'zlar ajraladi, bo'sh sahifalar yashiriladi */
export async function tidy(tx: Tx) {
  await tx.insert(settings).values({ key: 'admission', value: ADMISSION }).onConflictDoNothing();
  await buildingPhotos(tx);
  await staffNames(tx);
  await pageTexts(tx);
  await units(tx);
  await hide(tx);
}
