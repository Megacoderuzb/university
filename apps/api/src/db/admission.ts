import type { I18n } from './schema.js';

const t = (uz: string, ru: string, en: string, cn: string): I18n => ({ uz, ru, en, cn });

/** Qabul komissiyasi. Eski saytda bu raqamlar faqat o'zbekcha afisha rasmida edi */
export const ADMISSION = {
  phone: '+998 71 230 13 73',
  hours: t('Duşanba–şanba, 9:00–18:00', 'Понедельник–суббота, 9:00–18:00', 'Mon–Sat, 9:00 AM–6:00 PM', '周一至周六，9:00–18:00'),
  telegram: 'https://t.me/UzSWLU',
  lines: [
    { name: t('Bakalavriat', 'Бакалавриат', 'Bachelor’s', '本科'), ext: '1061, 1062, 1063, 1064' },
    { name: t('Magistratura', 'Магистратура', 'Master’s', '硕士'), ext: '1029' },
    { name: t('Xorijiy talabalar', 'Иностранные студенты', 'International students', '国际学生'), ext: '1040' },
    { name: t('Qöşma ta’lim', 'Совместные программы', 'Joint programs', '联合培养'), ext: '1042' },
  ],
};

const p = (s: string) => `<p>${s}</p>`;
const h = (s: string) => `<h2>${s}</h2>`;
const li = (rows: string[]) => `<ul>\n${rows.map((r) => `<li>${r}</li>`).join('\n')}\n</ul>`;
const row = (cells: string[], tag = 'td') => `<tr>${cells.map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;
const table = (head: string[], rows: string[][]) => `<table>\n<thead>${row(head, 'th')}</thead>\n<tbody>\n${rows.map((r) => row(r)).join('\n')}\n</tbody>\n</table>`;
const UZBMB = '<a href="https://my.uzbmb.uz" target="_blank" rel="noopener noreferrer">my.uzbmb.uz</a>';

/** «Qabul 2026/2027» matnida telefon, ish vaqti va afisha bor edi. Ular endi hamma qabul sahifasidagi kartada, matnda ro'yxatdan o'tish muddati qoladi (u «Eslatma» sahifasida edi). */
export const REGISTER = t(
  p(`5-iyundan boşlab abituriyentlar ${UZBMB} sayti orqali onlayn röyxatdan ötişlari mumkin.`),
  p(`С 5 июня абитуриенты могут зарегистрироваться онлайн на сайте ${UZBMB}.`),
  p(`Starting June 5, applicants can register online at ${UZBMB}.`),
  p(`自6月5日起，考生可通过 ${UZBMB} 网站进行在线注册。`),
);

const DEPARTMENT = '/ilmiy-tadqiqotlar-innovatsiyalar-va-ilmiy-pedagogik-kadrlar-tayyorlash-bolimi';
type Words = {
  when: string; often: string; stage: string; dates: string; stages: string[][];
  papers: string; send: string; list: string[]; pay: string; how: string; who: string; program: string; sum: string; fees: string[][]; ask: string; contact: string[];
};
/**
 * Doktoranturaga qabul: ikki sahifada bir xil matn, har bo'limi bitta ustunli jadvalga solingan, inglizchasining yarmi ruscha edi.
 * Mazmuni o'zgarmagan: muddat va to'lov jadvalga, hujjatlar ro'yxatga keldi. `fees`: birinchi sahifada faqat mustaqil izlanuvchi to'lovi yozilgan.
 */
const doctoral = (w: Words, fees: string[][]) => [
  h(w.when), p(w.often), table([w.stage, w.dates], w.stages),
  h(w.papers), p(w.send), li(w.list),
  h(w.pay), p(w.how), p(w.who), table([w.program, w.sum], fees),
  h(w.ask), li(w.contact),
].join('\n');

const WORDS: Record<'uz' | 'ru' | 'en' | 'cn', Words> = {
  uz: {
    when: 'Hujjat topşiriş muddatlari', often: 'Doktoranturaga hujjatlar yiliga 4 marta qabul qilinadi.', stage: 'Bosqiç', dates: 'Muddati',
    stages: [['1-bosqiç', '15-sentabrdan 15-oktabrgaça'], ['2-bosqiç', '15-yanvardan 15-fevralgaça'], ['3-bosqiç', '15-maydan 15-iyungaça'], ['4-bosqiç', '15-iyuldan 15-avgustgaça']],
    papers: 'Kerakli hujjatlar', send: `Universitetning <a href="${DEPARTMENT}">Ilmiy-tadqiqotlar, innovatsiyalar va ilmiy-pedagogik kadrlar tayyorlaş bölimiga</a> quyidagi hujjatlar taqdim etiladi:`,
    list: [
      'Ariza', 'Qisqaça biografik ma’lumotlar', 'Magistratura diplomi nusxasi', 'Naşr etilgan ilmiy işlar röyxati va nusxalari',
      'Ilmiy tadqiqot mavzusi töğrisidagi nizom va falsafa doktori (PhD) ilmiy darajasini oliş uçun dissertatsiyaning batafsil reja-loyihasi (namuna özbek tilida)',
      'Ilmiy jurnal va naşrlarda çop etilgan kamida 1 ta maqola hamda dissertatsiya yönalişi böyiça ilmiy-amaliy konferensiya va seminarlar töplamlarida çop etilgan kamida 2 ta maqola',
      'Pasport nusxasi', 'Fotosurat, 3×4, 4 dona', 'Papka, 2 dona',
    ],
    pay: 'Tölov tartibi', how: 'Xorijiy fuqarolar öqiş uçun tölovni Özbekiston milliy valyutasida (sömda) amalga oşiradi. Tölovni har bir semestr uçun alohida qiliş mumkin.',
    who: 'Quyidagi miqdorlar xorijiy fuqarolar hamda Özbekistonda yaşaş guvohnomasi yoki ID-kartaga ega çet el fuqarolari uçun bir xil:', program: 'Dastur', sum: 'Miqdori',
    fees: [['Tayanç doktorantura (PhD)', '15 000 000 söm'], ['Doktorantura (DSc)', '15 000 000 söm'], ['Mustaqil izlanuvçi', '10 000 000 söm']],
    ask: 'Batafsil ma’lumot', contact: ['Telefon: +998 71 230 12 89', 'Telegram: +998 97 449 09 67', 'E-mail: uzswlu@mail.ru'],
  },
  ru: {
    when: 'Сроки подачи документов', often: 'Документы в докторантуру принимаются 4 раза в год.', stage: 'Этап', dates: 'Сроки',
    stages: [['1 этап', 'с 15 сентября по 15 октября'], ['2 этап', 'с 15 января по 15 февраля'], ['3 этап', 'с 15 мая по 15 июня'], ['4 этап', 'с 15 июля по 15 августа']],
    papers: 'Необходимые документы', send: `В <a href="${DEPARTMENT}">отдел научных исследований, инноваций и подготовки научно-педагогических кадров</a> университета подаются следующие документы:`,
    list: [
      'Заявление', 'Краткие биографические сведения', 'Копия диплома магистра', 'Список и копии опубликованных научных работ',
      'Положение о теме научного исследования и подробный проект плана диссертации на соискание учёной степени доктора философии (PhD) (образец на узбекском языке)',
      'Не менее одной статьи в научных журналах и изданиях, а также не менее двух статей в сборниках научно-практических конференций и семинаров по теме диссертации',
      'Копия паспорта', 'Фото 3×4, 4 шт.', 'Папка для бумаг, 2 шт.',
    ],
    pay: 'Порядок оплаты', how: 'Иностранные граждане оплачивают обучение в национальной валюте Республики Узбекистан (сумах). Оплатить можно отдельно за каждый семестр.',
    who: 'Суммы одинаковы для иностранных граждан и для иностранных граждан, имеющих вид на жительство в Республике Узбекистан:', program: 'Программа', sum: 'Сумма',
    fees: [['Базовая докторантура (PhD)', '15 000 000 сум'], ['Докторантура (DSc)', '15 000 000 сум'], ['Самостоятельный соискатель', '10 000 000 сум']],
    ask: 'Подробная информация', contact: ['Телефон: +998 71 230 12 89', 'Telegram: +998 97 449 09 67', 'E-mail: uzswlu@mail.ru'],
  },
  en: {
    when: 'Application periods', often: 'Applications for doctoral studies are accepted four times a year.', stage: 'Phase', dates: 'Dates',
    stages: [['Phase 1', 'September 15 to October 15'], ['Phase 2', 'January 15 to February 15'], ['Phase 3', 'May 15 to June 15'], ['Phase 4', 'July 15 to August 15']],
    papers: 'Required documents', send: `Submit the following to the university’s <a href="${DEPARTMENT}">Department of Research, Innovation and Academic Staff Training</a>:`,
    list: [
      'Application form', 'Brief biographical information', 'Copy of a master’s degree diploma', 'List and copies of published scientific works',
      'Research topic statement and a detailed project plan for a PhD dissertation (sample in Uzbek)',
      'At least one article published in academic journals, and at least two articles in the proceedings of scientific-practical conferences or seminars related to the dissertation field',
      'Copy of passport', 'Photo (3×4 cm), 4 copies', 'Document folder, 2 pieces',
    ],
    pay: 'Payment', how: 'Foreign citizens pay for their studies in the national currency of Uzbekistan (soum, UZS). Payment can be made separately for each semester.',
    who: 'The fees are the same for foreign citizens and for foreign citizens with a residence permit in Uzbekistan:', program: 'Program', sum: 'Fee',
    fees: [['Basic doctoral program (PhD)', '15,000,000 UZS'], ['Doctoral program (DSc)', '15,000,000 UZS'], ['Independent researcher', '10,000,000 UZS']],
    ask: 'More information', contact: ['Phone: +998 71 230 12 89', 'Telegram: +998 97 449 09 67', 'Email: uzswlu@mail.ru'],
  },
  cn: {
    when: '申请时间', often: '博士研究生申请文件每年可提交四次。', stage: '阶段', dates: '时间',
    stages: [['第一阶段', '9月15日至10月15日'], ['第二阶段', '1月15日至2月15日'], ['第三阶段', '5月15日至6月15日'], ['第四阶段', '7月15日至8月15日']],
    papers: '所需文件', send: `以下文件须提交给大学的<a href="${DEPARTMENT}">科研、创新与科教人才培养处</a>：`,
    list: [
      '申请表', '简历', '硕士学位证书复印件', '已发表的科研成果清单及复印件', '研究课题说明及博士（PhD）论文详细计划（附乌兹别克语样本）',
      '至少1篇发表在学术期刊或出版物上的论文，以及至少2篇发表在与论文方向相关的学术会议或研讨会论文集中的文章', '护照复印件', '照片（3×4厘米）4张', '文件夹2个',
    ],
    pay: '费用', how: '外国公民须以乌兹别克斯坦本国货币（苏姆）支付学费，每个学期可单独支付。',
    who: '外国公民与持有乌兹别克斯坦居留证的外国公民费用相同：', program: '项目', sum: '金额',
    fees: [['基础博士课程（PhD）', '15,000,000 苏姆'], ['博士课程（DSc）', '15,000,000 苏姆'], ['独立研究员', '10,000,000 苏姆']],
    ask: '联系方式', contact: ['电话：+998 71 230 12 89', 'Telegram：+998 97 449 09 67', '电子邮箱：uzswlu@mail.ru'],
  },
};
const langs = (f: (w: Words) => string): I18n => ({ uz: f(WORDS.uz), ru: f(WORDS.ru), en: f(WORDS.en), cn: f(WORDS.cn) });
export const DOCTORAL_ADMISSION = langs((w) => doctoral(w, w.fees.slice(-1)));
export const INDEPENDENT_RESEARCH = langs((w) => doctoral(w, w.fees));

/** Doktorantura ixtisosliklari: ichma-ich jadval o'rniga har fan sohasiga bitta jadval */
const FIELDS: { name: I18n; rows: [string, I18n][] }[] = [
  {
    name: t('Filologiya fanlari (10.00.00)', 'Филологические науки (10.00.00)', 'Philological sciences (10.00.00)', '语言学（10.00.00）'),
    rows: [
      ['10.00.04', t('Yevropa, Amerika va Avstraliya xalqlari tili va adabiyoti', 'Языки и литература народов Европы, Америки и Австралии', 'Languages and literature of the nations of Europe, America and Australia', '欧洲、美洲和澳大利亚民族语言与文学')],
      ['10.00.06', t('Qiyosiy adabiyotşunoslik, çoğiştirma tilşunoslik va tarjimaşunoslik', 'Сравнительное литературоведение, сопоставительное языкознание и переводоведение', 'Comparative literature, comparative linguistics and translation studies', '比较文学、对比语言学和翻译学')],
      ['10.00.07', t('Adabiyot nazariyasi', 'Теория литературы', 'Theory of literature', '文学理论')],
      ['10.00.09', t('Jurnalistika', 'Журналистика', 'Journalism', '新闻学')],
      ['10.00.11', t('Til nazariyasi. Amaliy va kompyuter lingvistikasi', 'Теория языка. Прикладная и компьютерная лингвистика', 'Theory of language. Applied and computational linguistics', '语言学理论、应用语言学与计算语言学')],
    ],
  },
  {
    name: t('Pedagogika fanlari (13.00.00)', 'Педагогические науки (13.00.00)', 'Pedagogical sciences (13.00.00)', '教育学（13.00.00）'),
    rows: [
      ['13.00.01', t('Pedagogika nazariyasi. Pedagogik ta’limotlar tarixi', 'Теория педагогики. История педагогических учений', 'Theory of pedagogy. History of pedagogical studies', '教育学理论，教育学说史')],
      ['13.00.02', t('Ta’lim va tarbiya nazariyasi va metodikasi (sohalar böyiça)', 'Теория и методика обучения и воспитания (по отраслям)', 'Theory and methodology of education (by field)', '教育与教学理论和方法学（各领域）')],
    ],
  },
  {
    name: t('Siyosatşunoslik (23.00.00)', 'Политология (23.00.00)', 'Political science (23.00.00)', '政治学（23.00.00）'),
    rows: [
      ['23.00.02', t('Siyosiy institutlar, jarayonlar va texnologiyalar', 'Политические институты, процессы и технологии', 'Political institutions, processes and technologies', '政治机构、过程和技术')],
      ['23.00.04', t('Xalqaro munosabatlar, jahon va mintaqa taraqqiyotining siyosiy muammolari', 'Международные отношения, политические проблемы мирового и регионального развития', 'International relations, political issues of world and regional development', '国际关系、世界和地区发展中的政治问题')],
    ],
  },
];
const SPECIALTIES = {
  uz: { lead: 'Doktoranturaga (PhD) xorijiy abituriyentlar quyidagi ixtisosliklar böyiça qabul qilinadi.', code: 'Şifri', name: 'Ixtisoslik nomi', more: 'Hujjat topşiriş muddatlari, kerakli hujjatlar va tölov: <a href="/qabul-shartlari">doktoranturaga qabul şartlari</a>.' },
  ru: { lead: 'Иностранные абитуриенты принимаются в докторантуру (PhD) по следующим специальностям.', code: 'Шифр', name: 'Специальность', more: 'Сроки подачи, необходимые документы и оплата: <a href="/qabul-shartlari">условия приёма в докторантуру</a>.' },
  en: { lead: 'International applicants are admitted to doctoral studies (PhD) in the following specialties.', code: 'Code', name: 'Specialty', more: 'For dates, required documents and fees, see <a href="/qabul-shartlari">doctoral admission requirements</a>.' },
  cn: { lead: '外国申请者可申请以下专业的博士研究生（PhD）项目。', code: '代码', name: '专业', more: '申请时间、所需文件及费用：<a href="/qabul-shartlari">博士研究生招生条件</a>。' },
};
export const DOCTORAL_FIELDS: I18n = Object.fromEntries((['uz', 'ru', 'en', 'cn'] as const).map((l) => {
  const w = SPECIALTIES[l];
  return [l, [p(w.lead), ...FIELDS.flatMap((f) => [h(f.name[l]!), table([w.code, w.name], f.rows.map(([code, name]) => [code, name[l]!]))]), p(w.more)].join('\n')];
}));

/** Matni faqat yo'nalishlar jadvali bo'lgan sahifalar: ro'yxat «Ta'lim dasturlari» bazasidan olinadi, jadval ikkinchi nusxa edi va bitta shifri xato yozilgan */
export const PROGRAM_PAGES = ['bakalavriat', 'magistratura', 'bakalavriat-talim-yonalishlari', 'magistratura-mutaxassisliklari1'];
