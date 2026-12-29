import { z } from 'zod';
import type { I18n, Locale } from '../db/schema.js';
import { i18nSchema } from './http.js';
import { PARTNERS } from './partners.js';

/**
 * Sayt sozlamalari: admin paneldagi shakllarning qoidalari va boshlang'ich qiymatlari.
 * Bazada yozuvi yo'q sozlama uchun boshlang'ichi ishlaydi, shuning uchun yangi sozlama qo'shilganda server bazasiga tegilmaydi.
 */
const t = (uz: string, ru: string, en: string, cn: string): I18n => ({ uz, ru, en, cn });
const text = (max: number) => z.string().trim().max(max);
const title = i18nSchema.refine((v) => !!v.uz?.trim(), 'Özbekça nomi kerak');
const localUrl = z.string().regex(/^(\/(?!\/)|https:\/\/)/, 'Manzil / yoki https:// bilan boşlansin').max(1000);
const webUrl = z.url({ protocol: /^https?$/, error: 'Havola https:// bilan boşlansin' }).max(1000);
const phone = z.string().trim().regex(/^\+?[\d\s()-]{5,25}$/, 'Telefon raqamini tekşiring');
const pageSlug = z.string().regex(/^[\w-]{1,160}$/, 'Sahifa manzili notöğri');
const n0 = z.number({ error: 'Son yozing' }).int('Butun son yozing').min(0).max(1_000_000_000);
/** Bo'sh qoldirilgan maydon saqlanmaydi */
const maybe = <T extends z.ZodType>(s: T) => z.preprocess((v) => (v === null || v === '' ? undefined : v), s.optional());
const unique = <T>(key: (x: T) => string, message: string): [(a: T[]) => boolean, string] => [(a) => new Set(a.map(key)).size === a.length, message];

// ——— Qabul ———
export const SUBJECTS = ['uz', 'rulit', 'history', 'en', 'de', 'fr', 'foreign', 'math', 'creative'] as const;
const seats = z.tuple([n0, n0]);
const key = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/);
const fee = z.object({ key, name: title, without: n0, with: maybe(n0) });
const fees = z.array(fee).max(40).refine(...unique<{ key: string }>((x) => x.key, 'Tölov guruhi kaliti takrorlangan'));
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Sanani tanlang');
const part = z.object({ n: z.number().int().min(1).max(200), ball: z.number().min(0.1).max(100) });
const years = z.string().trim().regex(/^\d{4}\/\d{4}$/, 'Öquv yilini 2026/2027 körinişida yozing');
const intake = z.object({
  /** Qabul raqamlari va fanlar qaysi yilniki; kontrakt va grantlar qaysi yilniki */
  year: years, feeYear: years,
  /** Hujjat qabul qilinadigan kunlar. Bo'sh bo'lsa, saytda "sanalar e'lon qilinadi" deb turadi */
  from: maybe(day), to: maybe(day),
  exam: z.object({ first: part, second: part, common: part }),
  fees: z.object({ day: fees, evening: fees, master: fees }),
  rows: z.array(z.object({
    code: text(30).min(1, 'Yönaliş kodini yozing'), lang: maybe(z.string().regex(/^[a-z]{2}$/)), exam: z.tuple([z.enum(SUBJECTS), z.enum(SUBJECTS)]),
    /** [o'zbekcha guruh, ruscha guruh] */
    day: seats, evening: maybe(seats), angren: maybe(seats), fee: key,
    /** [to'liq grant, to'liq bo'lmagan grant] */
    grant: maybe(seats),
  })).max(200).refine(...unique<{ code: string; lang?: string }>((x) => `${x.code} ${x.lang ?? ''}`, 'Bitta yönaliş va til ikki marta yozilgan')),
}).refine((x) => !x.from || !x.to || x.from <= x.to, { path: ['to'], message: 'Tugaş sanasi boşlanişidan oldin' })
  .refine((x) => x.rows.every((r) => x.fees.day.some((f) => f.key === r.fee)), { path: ['rows'], message: 'Yönalişning tölov guruhi topilmadi' });
export type IntakeData = z.output<typeof intake>;

/** 2026/2027 kvota: kunduzgi (17878495283810.pdf), kechki (17866960794900.pdf). Fanlar: «Qabul fanlari» sahifasi. 2025/2026 kontrakt (17618105784576.xlsx) va grantlar (17479193972056.pdf) */
const PHIL = '60230100', TRANS = '60230200';
const INTAKE: IntakeData = {
  year: '2026/2027', feeYear: '2025/2026',
  // 93 + 63 + 33 = 189 ball
  exam: { first: { n: 30, ball: 3.1 }, second: { n: 30, ball: 2.1 }, common: { n: 10, ball: 1.1 } },
  fees: {
    day: [
      { key: 'lingua', name: t('Filologiya, tarjima, kompyuter lingvistikasi', 'Филология, перевод, компьютерная лингвистика', 'Philology, translation, computational linguistics', '语文学、翻译、计算语言学'), without: 9_372_000, with: 16_208_040 },
      { key: 'teach', name: t('Xorijiy til va adabiyoti, rus tili yönalişlari', 'Иностранный язык и литература, русский язык', 'Foreign language and literature, Russian language', '外语与文学、俄语类专业'), without: 8_510_000, with: 15_346_040 },
      { key: 'media', name: t('Jurnalistika, axborot xizmati, siyosatşunoslik, sotsiologiya', 'Журналистика, информационная служба, политология, социология', 'Journalism, information service, political science, sociology', '新闻学、信息服务、政治学、社会学'), without: 8_510_000, with: 15_346_040 },
      { key: 'business', name: t('Menejment', 'Менеджмент', 'Management', '管理学'), without: 10_860_000, with: 17_696_040 },
      { key: 'world', name: t('Xalqaro munosabatlar, jahon iqtisodiyoti', 'Международные отношения, мировая экономика', 'International relations, world economy', '国际关系、世界经济'), without: 12_937_000, with: 19_773_040 },
    ],
    evening: [
      { key: 'lingua', name: t('Filologiya, tarjima, kompyuter lingvistikasi', 'Филология, перевод, компьютерная лингвистика', 'Philology, translation, computational linguistics', '语文学、翻译、计算语言学'), without: 10_860_000 },
      { key: 'teach', name: t('Xorijiy til va adabiyoti, rus tili yönalişlari', 'Иностранный язык и литература, русский язык', 'Foreign language and literature, Russian language', '外语与文学、俄语类专业'), without: 9_916_000 },
    ],
    master: [
      { key: 'lang', name: t('Lingvistika, tarjima, adabiyotşunoslik (ingliz)', 'Лингвистика, перевод, английское литературоведение', 'Linguistics, translation, English literature studies', '语言学、翻译、英语文学研究'), without: 11_155_000, with: 17_991_040 },
      { key: 'russian', name: t('Ingliz va rus tili pedagogikasi, rus adabiyoti', 'Преподавание английского и русского языков, русская литература', 'Teaching English and Russian, Russian literature', '英语与俄语教学、俄罗斯文学'), without: 10_313_000, with: 17_149_040 },
      { key: 'media', name: t('Jurnalistika, axborot xizmati', 'Журналистика, информационная служба', 'Journalism, information service', '新闻学、信息服务'), without: 10_313_000, with: 17_149_040 },
    ],
  },
  rows: [
    { code: PHIL, lang: 'en', exam: ['en', 'uz'], day: [750, 250], evening: [265, 85], angren: [100, 50], fee: 'lingua', grant: [63, 124] },
    { code: PHIL, lang: 'de', exam: ['de', 'uz'], day: [110, 40], evening: [45, 15], fee: 'lingua', grant: [38, 74] },
    { code: PHIL, lang: 'fr', exam: ['fr', 'uz'], day: [110, 40], evening: [45, 15], fee: 'lingua', grant: [11, 20] },
    { code: PHIL, lang: 'es', exam: ['foreign', 'uz'], day: [75, 25], evening: [35, 15], fee: 'lingua', grant: [10, 16] },
    { code: PHIL, lang: 'zh', exam: ['foreign', 'uz'], day: [60, 15], evening: [50, 20], angren: [35, 15], fee: 'lingua', grant: [16, 28] },
    { code: PHIL, lang: 'ja', exam: ['foreign', 'uz'], day: [60, 15], evening: [50, 25], fee: 'lingua', grant: [19, 38] },
    { code: PHIL, lang: 'ko', exam: ['foreign', 'uz'], day: [60, 15], evening: [50, 25], fee: 'lingua', grant: [13, 26] },
    { code: PHIL, lang: 'ar', exam: ['foreign', 'uz'], day: [20, 10], fee: 'lingua', grant: [12, 24] },
    { code: PHIL, lang: 'tr', exam: ['foreign', 'uz'], day: [30, 15], fee: 'lingua', grant: [7, 14] },
    { code: PHIL, lang: 'ru', exam: ['rulit', 'foreign'], day: [0, 150], evening: [0, 150], angren: [0, 100], fee: 'teach', grant: [14, 26] },
    { code: TRANS, lang: 'en', exam: ['en', 'uz'], day: [45, 15], evening: [45, 15], fee: 'lingua', grant: [14, 26] },
    { code: TRANS, lang: 'de', exam: ['foreign', 'uz'], day: [35, 15], fee: 'lingua', grant: [23, 44] },
    { code: TRANS, lang: 'fr', exam: ['foreign', 'uz'], day: [20, 10], fee: 'lingua', grant: [6, 8] },
    { code: TRANS, lang: 'es', exam: ['foreign', 'uz'], day: [20, 10], fee: 'lingua' },
    { code: TRANS, lang: 'it', exam: ['foreign', 'uz'], day: [30, 10], fee: 'lingua', grant: [9, 16] },
    { code: TRANS, lang: 'zh', exam: ['foreign', 'uz'], day: [20, 10], fee: 'lingua' },
    { code: TRANS, lang: 'ar', exam: ['foreign', 'uz'], day: [20, 10], fee: 'lingua', grant: [9, 18] },
    { code: TRANS, lang: 'tr', exam: ['foreign', 'uz'], day: [20, 10], fee: 'lingua', grant: [3, 6] },
    { code: '60110900', lang: 'en', exam: ['en', 'uz'], day: [225, 75], fee: 'teach', grant: [138, 272] },
    { code: '60110800', lang: 'ru', exam: ['rulit', 'history'], day: [0, 90], fee: 'teach', grant: [16, 32] },
    { code: '60230400', exam: ['uz', 'math'], day: [20, 10], fee: 'lingua', grant: [3, 4] },
    { code: '60320100', exam: ['creative', 'foreign'], day: [15, 10], fee: 'media', grant: [9, 18] },
    { code: '60320200', exam: ['creative', 'foreign'], day: [15, 10], fee: 'media', grant: [10, 16] },
    { code: '60310200', exam: ['history', 'foreign'], day: [15, 10], fee: 'world' },
    { code: '60310100', exam: ['history', 'foreign'], day: [15, 10], fee: 'media', grant: [3, 4] },
    { code: '60310400', exam: ['math', 'uz'], day: [20, 10], fee: 'media', grant: [4, 6] },
    { code: '60411100', exam: ['math', 'foreign'], day: [15, 10], evening: [15, 10], fee: 'world' },
    { code: '60410800', exam: ['math', 'foreign'], day: [15, 10], evening: [15, 10], fee: 'business' },
  ],
};

// ——— Qolgan sozlamalar ———
/** `match`: rektorat sahifasidagi o'zbekcha lavozimning boshi. Ism va surat o'sha yerdan olinadi */
const match = text(200).min(2, 'Lavozimni tanlang');
const link = z.object({ name: title, url: webUrl });
/** Sayt yozuvlari: kalit «guruh.nom.nom», qiymati bor tillarda asl matn o'rniga chiqadi */
export const textKey = z.string().max(300).regex(/^(site|page|appeal|privacy)(\.[^.\n]{1,120}){1,6}$/, 'Yozuv kaliti notöğri');
export const textValue = z.object(Object.fromEntries((['uz', 'ru', 'en', 'cn'] as const).map((l) => [l, z.string().trim().max(5000).optional()])) as Record<Locale, z.ZodOptional<z.ZodString>>).strict();

export const SETTINGS = {
  hotline: z.object({ phone, ext: text(100) }),
  admission: z.object({
    phone, hours: i18nSchema, telegram: z.union([webUrl, z.literal('')]),
    lines: z.array(z.object({ name: title, ext: z.string().trim().regex(/^\d{2,6}(\s*,\s*\d{2,6})*$/, 'Içki raqamlarni vergul bilan yozing: 1061, 1062') })).max(20),
  }),
  emails: z.array(z.email('Emailni tekşiring')).min(1, 'Kamida bitta email kerak').max(10),
  /** Fakultet, kafedra va hamkorlar soni yozilmaydi: ro'yxatlarning o'zidan sanaladi */
  stats: z.object({ staff: n0, students: n0, founded: z.number().int().min(1900, 'Yilni tekşiring').max(2100, 'Yilni tekşiring') }),
  // Sayt birinchi binoga tayanadi (pastki qismdagi manzil)
  buildings: z.array(z.object({
    name: title, address: i18nSchema.refine((v) => !!v.uz?.trim(), 'Özbekça manzil kerak'), phone, map: webUrl, photo: localUrl.nullish(),
    /** O'quv binosi va yotoqxonalar soni, maydoni va yashil qismi (kv. metr) */
    study: maybe(n0), dorm: maybe(n0), area: maybe(n0), green: maybe(n0),
  }).refine((b) => (b.green ?? 0) <= (b.area ?? Infinity), { path: ['green'], message: 'Yaşil maydon umumiy maydondan katta' })).min(1, 'Kamida bitta bino kerak').max(30),
  services: z.array(z.object({ name: text(100).min(1, 'Xizmat nomini yozing'), url: webUrl, key: z.string().regex(/^[a-z0-9-]{1,40}$/), title: i18nSchema.optional(), hint: i18nSchema.optional() })).max(30)
    .refine(...unique<{ key: string }>((x) => x.key, 'Xizmat kaliti takrorlangan')),
  social: z.record(z.string().regex(/^[a-z0-9-]{1,30}$/), webUrl),
  intake,
  partners: z.array(z.object({ country: z.string().regex(/^[A-Z]{2}$/, 'Davlatni tanlang'), name: text(200).min(2, 'Hamkor nomini yozing'), site: webUrl })).max(1000)
    .refine(...unique<{ country: string; name: string }>((x) => `${x.country} ${x.name}`, 'Bitta hamkor ikki marta yozilgan')),
  ranks: z.object({ title: title, short: text(40).min(1, 'Reyting nomini yozing'), items: z.array(z.object({ value: text(20).min(1, 'Örnini yozing'), name: title })).length(2) }),
  links: z.object({ rectorBot: webUrl, register: webUrl, studyin: webUrl }),
  footer: z.object({ useful: z.array(link).max(12), state: z.array(link).max(6) }),
  addressees: z.array(z.object({ key, name: title, match: text(200) })).min(1, 'Kamida bitta masʼul kerak').max(20).refine(...unique<{ key: string }>((x) => x.key, 'Kalit takrorlangan')),
  org: z.object({ direct: z.array(pageSlug).max(60), wings: z.array(z.object({ match, units: z.array(pageSlug).max(60) })).max(20) }),
  /** Saytning tayyor suratlari o'rniga qo'yilgan rasmlar */
  shots: z.record(z.string().regex(/^[a-z]{2,20}$/), localUrl),
  /** Qidiruvda shu so'zlar yozilsa, avval shu sahifalar chiqadi */
  hints: z.array(z.object({ words: text(500).min(2, 'Sözlarni yozing'), pages: z.array(pageSlug).min(1, 'Sahifani tanlang').max(10) })).max(200),
  texts: z.record(textKey, textValue),
} as const;
export type SettingKey = keyof typeof SETTINGS;

export const DEFAULTS = {
  stats: { staff: 1100, students: 23168, founded: 1948 },
  intake: INTAKE,
  partners: PARTNERS,
  ranks: { title: t('QS World University Rankings by Subject 2026', 'QS World University Rankings by Subject 2026', 'QS World University Rankings by Subject 2026', 'QS World University Rankings by Subject 2026'), short: 'QS 2026', items: [
    { value: '201–250', name: t('Lingvistika', 'Лингвистика', 'Linguistics', '语言学') }, { value: '301–350', name: t('Zamonaviy tillar', 'Современные языки', 'Modern Languages', '现代语言') },
  ] },
  links: { rectorBot: 'https://t.me/rektorga_xabar_bot', register: 'https://my.uzbmb.uz', studyin: 'https://studyin-uzbekistan.uz/universities/35/' },
  footer: {
    useful: [
      { name: t('Hukumat portali', 'Правительственный портал', 'Government portal', '政府门户网站'), url: 'https://gov.uz' }, { name: t('Yagona interaktiv davlat xizmatlari portali', 'Единый портал интерактивных государственных услуг', 'Single portal of interactive public services', '国家互动服务统一门户'), url: 'https://my.gov.uz' },
      { name: t('Oliy ta’lim, fan va innovatsiyalar vazirligi', 'Министерство высшего образования, науки и инноваций', 'Ministry of Higher Education, Science and Innovation', '高等教育、科学与创新部'), url: 'https://gov.uz/oz/edu' }, { name: t('Qonunçilik ma’lumotlari milliy bazasi', 'Национальная база данных законодательства', 'National legislation database', '国家立法数据库'), url: 'https://lex.uz' }, { name: t('Oçiq ma’lumotlar portali', 'Портал открытых данных', 'Open data portal', '开放数据门户'), url: 'https://data.egov.uz' },
    ],
    state: [
      { name: t('Bayroq', 'Флаг', 'Flag', '国旗'), url: 'https://archive.uz/ozbekiston-respublikasining-davlat-bayrogi' }, { name: t('Gerb', 'Герб', 'Emblem', '国徽'), url: 'https://archive.uz/ozbekiston-respublikasi-davlat-gerbi' }, { name: t('Madhiya', 'Гимн', 'Anthem', '国歌'), url: 'https://www.youtube.com/watch?v=rdOw_VSXbU4' },
    ],
  },
  addressees: [
    { key: 'rector', name: t('Rektor', 'Ректор', 'Rector', '校长'), match: 'Rektor' },
    { key: 'study', name: t('Öquv işlari böyiça prorektor', 'Проректор по учебной работе', 'Vice-Rector for Academic Affairs', '教学副校长'), match: 'Öquv iş' },
    { key: 'youth', name: t('Yoşlar masalalari va ma’naviy-ma’rifiy işlar böyiça birinçi prorektor', 'Первый проректор по делам молодёжи и духовно-просветительской работе', 'First Vice-Rector for Youth and Spiritual-Educational Affairs', '青年事务与思想教育第一副校长'), match: 'Yoşlar' },
    { key: 'science', name: t('Ilmiy işlar va innovatsiyalar böyiça prorektor', 'Проректор по научной работе и инновациям', 'Vice-Rector for Research and Innovation', '科研与创新副校长'), match: 'Ilmiy' },
    { key: 'international', name: t('Xalqaro hamkorlik böyiça prorektor', 'Проректор по международному сотрудничеству', 'Vice-Rector for International Cooperation', '国际合作副校长'), match: 'Xalqaro' },
    { key: 'finance', name: t('Moliya-iqtisod işlari böyiça prorektor', 'Проректор по финансово-экономическим вопросам', 'Vice-Rector for Finance and Economics', '财务与经济副校长'), match: 'Moliya' },
  ],
  /** Tasdiqlangan tuzilma (17526617997056.pdf) */
  org: {
    direct: ['ozbekiston-davlat-jahon-tillari-universiteti-kengashi', 'inson-resurslarini-boshqarish-bolimi', 'talim-sifatini-nazorat-qilish-bolimi', 'pedagog-kadrlarini-qayta-tayyorlash-va-malakasini-oshirish-tarmoq-markazi', 'kasaba-uyushmasi-qomitasi', 'matbuot-xizmati', 'devonxona', 'korrupsiyaga-qarshi-kurashish'],
    wings: [
      { match: 'Yoşlar', units: ['manaviyat-va-marifat-bolimi'] },
      { match: 'Öquv iş', units: ['oquv-uslubiy-boshqarma', 'magistratura-bolimi', 'raqamli-talim-texnologiyalari-markazi', 'axborot-resurs-markazi', 'ofis-registratori-xizmatlari-bolimi'] },
      { match: 'Ilmiy', units: ['ilmiy-tadqiqotlar-innovatsiyalar-va-ilmiy-pedagogik-kadrlar-tayyorlash-bolimi', 'ilmiy-innavotsion-ishlanmalarni-tijoratlashtirish-bolimi', 'iqtidorli-talabalarning-ilmiy-tadqiqot-faoliyatini-tashkil-etish'] },
      { match: 'Xalqaro', units: ['xalqaro-aloqalar-bolimi', 'xalqaro-reytinglar-bilan-ishlash-bolimi', 'qoshma-talim-dasturlarini-muvofiqlashtirish-bolimi'] },
      { match: 'Moliya', units: ['reja-moliya-bolimi', 'buxgalteriya-bolimi', 'ozbekiston-davlat-jahon-tillari-universiteti-ishlar-boshqarmasi'] },
    ],
  },
  shots: {},
  hints: [
    { words: 'kutubxona, bibliotek, библиотека, library, 图书馆, kitob, книга', pages: ['axborot-resurs-markazi'] },
    { words: 'rektor, ректор, rector, prorektor, проректор, rahbariyat, руководство, leadership, 校长', pages: ['rektorat'] },
    { words: 'stipendiya, стипендия, scholarship, 奖学金', pages: ['stipendiyalar'] },
    { words: 'kontrakt, shartnoma, контракт, договор, tolov, оплата, tuition, fee, 学费', pages: ['toelov-kontrakt-miqdori', 'super-kontrakt'] },
    { words: 'grant, грант', pages: ['talim-grantlar-soni'] },
    { words: 'qabul, abituriyent, абитуриент, поступление, admission, apply, 招生', pages: ['qabul-20262027', 'qabul-kvotasi-intro', 'qabul-fanlari'] },
    { words: 'ielts, toefl, cefr, dtm, b2, c1, til sertifikati, языковой сертификат', pages: ['xorijiy-talabalar-uchun-qabul-shartlari', 'qabul-fanlari'] },
    { words: 'yotoqxona, turar joy, общежитие, dormitory, hostel, 宿舍', pages: ['saroitlar'] },
    { words: 'magistratura, магистратура, master, 硕士', pages: ['magistratura'] },
    { words: 'vakansiya, вакансия, ish, работа, vacancy, job', pages: ['vakansiya'] },
    { words: 'aloqa, telefon, manzil, контакты, адрес, contact, address, 联系', pages: ['aloqa'] },
  ],
  texts: {},
} satisfies Partial<Record<SettingKey, unknown>>;
/** Bazadagi sozlamalar, yo'qlari boshlang'ich qiymati bilan */
export const withDefaults = (rows: { key: string; value: unknown }[]) => ({ ...DEFAULTS, ...Object.fromEntries(rows.filter((r) => Object.hasOwn(SETTINGS, r.key)).map((r) => [r.key, r.value])) }) as Record<string, unknown> & typeof DEFAULTS;

/** Matndagi {founded}, {age}, {partners}, {countries}, {students}, {staff} o'rniga hozirgi sonlar qo'yiladi: son bitta joyda turadi */
export type Numbers = { founded: number; age: number; partners: number; countries: number; students: number; staff: number };
export const numbersOf = (s: Pick<typeof DEFAULTS, 'stats' | 'partners'>): Numbers => ({
  founded: s.stats.founded, age: new Date().getFullYear() - s.stats.founded, partners: s.partners.length, countries: new Set(s.partners.map((p) => p.country)).size, students: s.stats.students, staff: s.stats.staff,
});
export const fillNumbers = (s: string, n: Numbers, l: Locale): string => (s.includes('{') ? s.replace(/\{(founded|age|partners|countries|students|staff)\}/g, (_, k: keyof Numbers) => (k === 'founded' ? String(n[k]) : n[k].toLocaleString(l === 'en' || l === 'cn' ? 'en-US' : 'ru-RU').replace(/\s/g, ' '))) : s);
