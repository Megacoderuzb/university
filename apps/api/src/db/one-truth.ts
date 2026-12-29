import { and, eq, inArray, sql } from 'drizzle-orm';
import type { Tx } from './fixes.js';
import { pages, posts, settings, type I18n, type Locale } from './schema.js';

/** Rasmiy munosabatlar: hammasining nomi «Rasmiy munosabat» edi, endi har birida nima haqida ekani yoziladi. Mavzulari o'z matnidan. Kalit: manzildagi oxirgi raqam */
const say = (uz: string, ru: string, en: string, cn: string): I18n => ({ uz: `${uz}: rasmiy munosabat`, ru: `${ru}: официальное заявление`, en: `${en}: official statement`, cn: `${cn}：官方声明` });
const STATEMENTS: Record<string, I18n> = {
  1797963941: say('Ingliz tili 2-fakulteti dekani haqidagi xabar', 'Публикация о декане 2-го факультета английского языка', 'Publication about the dean of the Second Faculty of English', '关于英语第二学院院长的报道'),
  1797849067: say('Tyutorlarning vazifalari va iş şaroiti', 'Обязанности и условия работы тьюторов', 'Duties and working conditions of tutors', '辅导员的职责与工作条件'),
  1797849236: say('Tyutorlarning har yilgi rotatsiyasi', 'Ежегодная ротация тьюторов', 'Annual rotation of tutors', '辅导员年度轮岗'),
  1797849412: say('Ijtimoiy-psixologik muhit bilan işlaş bölimi', 'Отдел по работе с социально-психологической средой', 'Department for the socio-psychological environment', '社会心理环境工作部'),
  1797849551: say('Iş haqi, ustamalar va tijoratlaştiriş', 'Зарплаты, надбавки и коммерциализация', 'Salaries, bonuses and commercialisation', '工资、津贴与成果转化'),
  1797676507: say('C1 sertifikati talabi va öquv yuklamalari', 'Требование сертификата C1 и учебная нагрузка', 'C1 certificate requirement and teaching loads', 'C1 证书要求与教学工作量'),
  1793724787: say('Zakovat köçasidagi öquv binosiga kiriş tartibi', 'Порядок входа в учебный корпус на улице Заковат', 'Entry rules at the Zakovat street building', 'Zakovat 街教学楼出入规定'),
  1791969900: say('Universitetning axborot siyosati', 'Информационная политика университета', 'Information policy of the university', '大学信息政策'),
  1791042560: say('“Oliy ta’lim a’loçisi” nişoniga nomzodlar', 'Кандидаты на знак «Отличник высшего образования»', 'Nominations for the “Excellence in Higher Education” badge', '“高等教育优秀工作者”奖章候选人'),
  1791042476: say('“Odam tili” akademiyasining seminar taklifi', 'Предложение академии «Одам тили» о семинаре', 'Seminar proposal by the “Odam tili” academy', '“Odam tili”学院的研讨会提议'),
};

/** Matndagi bir-biriga zid sonlar o'rniga belgi: soni «Sozlamalar» va hamkorlar ro'yxatidan olinadi (common/site-data.ts: fillNumbers) */
const NUMBERS: Record<string, Partial<Record<Locale, [RegExp, string][]>>> = {
  'universitet-haqida': {
    uz: [[/1949-yilda (Toşkent çet tillari pedagogika instituti) nomi bilan faoliyatini boşlagan\. Universitet 70 yillik/, '{founded}-yilda $1 nomi bilan taşkil etilgan. Universitet {age} yillik'], [/23 168 nafar/, '{students} nafar'], [/180 dan ortiq oliy ta’lim muassasalari/, '{partners} ta oliy ta’lim muassasasi']],
    ru: [[/основан в 1949 году/, 'основан в {founded} году'], [/более чем 70-летнюю историю/, '{age}-летнюю историю'], [/23 168/, '{students}'], [/более чем (<strong>)180 учебными заведениями/, '$1{partners} учебными заведениями']],
    en: [[/began its activities in 1949 under/, 'was founded in {founded} under'], [/a 70-year history/, 'a {age}-year history'], [/23,168/, '{students}'], [/with over 180 higher/, 'with {partners} higher']],
    cn: [[/成立于1949年/, '成立于{founded}年'], [/拥有70年/, '拥有{age}年'], [/23,168/, '{students}'], [/180多所/, '{partners}所']],
  },
  'xalqaro-aloqalar': {
    uz: [[/180 dan ortiq oliy ta’lim muassasasi/, '{partners} ta oliy ta’lim muassasasi']], ru: [[/более чем 150 университетами/, '{partners} университетами']],
    en: [[/with over 180 higher/, 'with {partners} higher']], cn: [[/180多所/, '{partners}所']],
  },
  'xalqaro-aloqalar-bolimi': {
    uz: [[/150 dan ortiq oliy ta’lim muassasalari/, '{partners} ta oliy ta’lim muassasasi']], ru: [[/более чем 150 университетами/, '{partners} университетами']],
    en: [[/with more than 150 universities/, 'with {partners} universities']], cn: [[/150多所/, '{partners}所']],
  },
};

/** «5-iyundan» gapida yil yo'q edi va qabul tugagach ham turardi. Aniq sana admin panelning «Qabul» bo'limidan chiqadi */
const DATED: [RegExp, string][] = [[/5-iyundan boşlab abituriyentlar/, 'Qabul boşlanganda abituriyentlar'], [/С 5 июня абитуриенты могут/, 'Когда начинается приём, абитуриенты могут'], [/Starting (?:from )?June 5, applicants/, 'When admission opens, applicants'], [/自6月5日起，/, '招生开始后，']];
for (const slug of ['qabul-20262027', 'eslatma']) NUMBERS[slug] = { uz: DATED, ru: DATED, en: DATED, cn: DATED };

/** Maydonlar: «Öquv binolari» sahifasi va şart-sharoitlar hujjatidan (17437679069420.pdf), telefon raqami bo'yicha */
const CAMPUS: Record<string, { study: number; dorm?: number; area: number; green: number }> = {
  '998712301373': { study: 4, dorm: 2, area: 40_045, green: 17_169 }, '998712300344': { study: 4, dorm: 4, area: 21_039, green: 10_023 },
  '998712311016': { study: 1, area: 4_428, green: 952 }, '998712812103': { study: 1, area: 6_792, green: 1_407 },
};

export async function oneTruth(tx: Tx) {
  const kept = sql`${pages.updatedAt}`;
  for (const p of await tx.select({ id: pages.id, slug: pages.slug, body: pages.body }).from(pages).where(inArray(pages.slug, Object.keys(NUMBERS)))) {
    const body: I18n = { ...p.body };
    for (const [l, list] of Object.entries(NUMBERS[p.slug]!) as [Locale, [RegExp, string][]][]) for (const [from, to] of list) if (body[l]) body[l] = body[l].replace(from, to);
    await tx.update(pages).set({ body, updatedAt: kept }).where(eq(pages.id, p.id));
  }
  // Sahifa nomida yil turmaydi: qaysi yilgi qabul ekani raqamlar yonida yoziladi
  await tx.update(pages).set({ title: { uz: 'Bakalavriatga qabul', ru: 'Приём на бакалавриат', en: 'Bachelor’s admission', cn: '本科招生' }, updatedAt: kept }).where(and(eq(pages.slug, 'qabul-20262027'), sql`${pages.title}->>'uz' = 'Qabul 2026/2027'`));
  // Eski saytning menyusida kontrakt shartnomalari kontrakt miqdoridan oldin turadi
  const fee = await tx.select({ id: pages.id, slug: pages.slug, order: pages.order, sectionKey: pages.sectionKey }).from(pages).where(inArray(pages.slug, ['toelov-kontrakt-miqdori', 'toelov-kontrakt-sartnomalari']));
  const [sum, deal] = ['toelov-kontrakt-miqdori', 'toelov-kontrakt-sartnomalari'].map((s) => fee.find((p) => p.slug === s));
  if (sum && deal && sum.sectionKey === deal.sectionKey && deal.order > sum.order) for (const [id, order] of [[sum.id, deal.order], [deal.id, sum.order]] as const) await tx.update(pages).set({ order, updatedAt: kept }).where(eq(pages.id, id));

  for (const p of await tx.select({ id: posts.id, slug: posts.slug, title: posts.title }).from(posts)) {
    const title = STATEMENTS[/(\d+)$/.exec(p.slug)?.[1] ?? ''];
    if (title && /^Rasmiy munosabat$/i.test(p.title.uz?.trim() ?? '')) await tx.update(posts).set({ kind: 'statement', title, updatedAt: sql`${posts.updatedAt}` }).where(eq(posts.id, p.id));
  }

  for (const s of await tx.select().from(settings).where(inArray(settings.key, ['stats', 'buildings']))) {
    // Universitet tarixi sahifasidagi qarorlarga ko'ra institut 1948-yilda tashkil etilgan, 1949 faqat bitta matnda edi
    if (s.key === 'stats') { const v = s.value as Record<string, number>; await tx.update(settings).set({ value: { staff: v.staff, students: v.students, founded: v.founded === 1949 ? 1948 : v.founded } }).where(eq(settings.key, 'stats')); }
    else await tx.update(settings).set({ value: (s.value as { phone: string }[]).map((b) => ({ ...CAMPUS[b.phone.replace(/\D/g, '')], ...b })) }).where(eq(settings.key, 'buildings'));
  }
}
