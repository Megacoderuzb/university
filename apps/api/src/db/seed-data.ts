import { ADMISSION } from './admission.js';
import type { I18n } from './schema.js';

const t = (uz: string, ru: string, en: string, cn: string): I18n => ({ uz, ru, en, cn });

/** Menyu: uzswlu.uz dagi bo'limlar, tartibi va manzillari bilan (2026-yil dekabr holati) */
export const MENU: { key: string; title: I18n; items: [string, string, string, string, string?][] }[] = [
  { key: 'university', title: t('Universitet', 'Университет', 'University', '大学'), items: [
    ['universitet-haqida', 'Universitet haqida', 'Об университете', 'About the university'],
    ['rektorat', 'Rektorat', 'Ректорат', 'Rectorate'],
    ['tuzilma', 'Tuzilma', 'Структура', 'Structure'],
    ['universitet-nizomi', 'Universitet nizomi', 'Устав университета', 'University Regulations', 'https://uzswlu.uz/backend/web/files/O%27zDJTU%20nizomi.pdf'],
    ['boelimlar', 'Bölimlar', 'Отделы', 'Departments'],
    ['fakultetlar-va-kafedralar', 'Fakultetlar va kafedralar', 'Факультеты и кафедры', 'Faculties and departments', '/fakultetlar-va-kafedralar'],
    ['universitet-tarixi', 'Universitet tarixi', 'История университета', 'History of the university'],
    ['staff', 'Professor-öqituvçilar va xodimlar', 'Преподаватели и сотрудники', 'Staff', '/staff'],
    ['universitet-talim-siyosati', 'Universitet ta’lim siyosati', 'Образовательная политика университета', 'University education policy'],
    ['axborot-resurs-markazi', 'Axborot-resurs markazi', 'Центр информационных ресурсов', 'Information Resources Center'],
    ['yoslar-ittifoqi-boslangic-taskiloti', 'Yoşlar ittifoqi boşlanğiç taşkiloti', 'Первичная организация Союза молодёжи', 'Youth Union primary organization'],
    ['oequv-binolari', 'Öquv binolari', 'Учебные здания', 'Educational buildings'],
    ['mavjud-qulayliklar', 'Mavjud qulayliklar', 'Доступные удобства', 'Available amenities'],
    ['innovatsion-yecimlar', 'Innovatsion yeçimlar', 'Инновационные решения', 'Innovative solutions'],
    ['oezbekiston-xitoy-ii-talim-forumi-dasturi', 'Özbekiston–Xitoy II ta’lim forumi dasturi', 'Программа II Узбекско-Китайского образовательного форума', 'Program of the 2nd Uzbekistan–China Education Forum'],
    ['ociq-esiklar-kunlari', 'Oçiq eşiklar kunlari', 'Дни открытых дверей', 'Open door days'],
  ] },
  { key: 'applicants', title: t('Abituriyentlar', 'Абитуриенты', 'Applicants', '申请人'), items: [
    ['qabul-20262027', 'Qabul 2026/2027', 'Приём 2026/2027', 'Admission 2026/2027'],
    ['bakalavriat', 'Bakalavriat', 'Бакалавриат', 'Undergraduate'],
    ['magistratura', 'Magistratura', 'Магистратура', 'Postgraduate'],
    ['magistrlik-dasturlari', 'Magistrlik dasturlari', 'Магистерские программы', 'Master’s programs'],
    ['phd-dasturlari', 'PhD dasturlari', 'Программы PhD', 'PhD programs'],
    ['qoesma-talim-dasturlari', 'Qöşma ta’lim dasturlari', 'Программы совместного обучения', 'Joint and double degree programs'],
    ['toelov-kontrakt-miqdori', 'Tölov-kontrakt miqdori', 'Сумма контрактной оплаты', 'Tuition fees'],
    ['toelov-kontrakt-sartnomalari', 'Tölov-kontrakt şartnomalari', 'Платёжные контракты', 'Payment contracts'],
    ['stipendiyalar', 'Stipendiyalar', 'Стипендии', 'Scholarships'],
    ['talim-grantlar-soni', 'Ta’lim grantlari soni', 'Количество образовательных грантов', 'Number of education grants'],
    ['xalqaro-talabalar-va-oeqituvcilar-ucun', 'Xalqaro talabalar va öqituvçilar uçun', 'Для международных студентов и преподавателей', 'For international students and teachers'],
    ['nima-ucun-bu-universitet', 'Nima uçun bu universitet', 'Почему этот университет', 'Why this university'],
    ['rektor-tabrigi', 'Rektor tabrigi', 'Приветствие ректора', 'Rector’s greeting'],
    ['talabalarga-eslatma', 'Talabalarga eslatma', 'Памятка для студентов', 'Note to students'],
    ['kontingent', 'Kontingent', 'Контингент', 'Contingent'],
    ['saroitlar', 'Şaroitlar', 'Условия', 'Conditions'],
    ['vakansiya', 'Vakansiya', 'Вакансии', 'Vacancies'],
    ['bitiruvcilar-klubi', 'Bitiruvçilar klubi', 'Клуб выпускников', 'Alumni club'],
    ['hamkorlarimiz', 'Hamkorlarimiz', 'Наши партнёры', 'Our partners'],
    ['toskent-haqida', 'Toşkent haqida', 'О Ташкенте', 'About Tashkent'],
  ] },
  { key: 'activity', title: t('Faoliyat', 'Деятельность', 'Activity', '活动'), items: [
    ['ilmiy-faoliyat', 'Ilmiy faoliyat', 'Научная деятельность', 'Scientific activity'],
    ['xalqaro-aloqalar', 'Xalqaro aloqalar', 'Международные отношения', 'International relations'],
    ['xalqaro-akkreditatsiya', 'Xalqaro akkreditatsiya', 'Международная аккредитация', 'International accreditation'],
    ['oquv-uslubiy-hujjatlar', 'Öquv-uslubiy hujjatlar', 'Учебно-методические документы', 'Educational and methodological documents'],
    ['meyoriy-hujjatlar', 'Me’yoriy hujjatlar', 'Нормативные документы', 'Regulatory documents'],
    ['moliyaviy-faoliyat', 'Moliyaviy faoliyat', 'Финансовая деятельность', 'Financial activity'],
    ['korrupsiyaga-qarshi-kurashish', 'Korrupsiyaga qarşi kuraşiş', 'Борьба с коррупцией', 'Against corruption'],
    ['madaniy-marifiy-faoliyat', 'Madaniy-ma’rifiy faoliyat', 'Культурно-просветительская деятельность', 'Cultural and educational activity'],
    ['yashil-universitet', 'Yaşil universitet', 'Зелёный университет', 'Green University'],
    ['kelajakka-qadam-markazi', '“Kelajakka qadam” markazi', 'Центр «Шаг в будущее»', '“Step into the Future” Center'],
    ['universitet-va-maktablar-hamkorligi', 'Universitet va maktablar hamkorligi', 'Сотрудничество университета и школ', 'University–school collaboration'],
    ['universitet-bitiruvcilari-haqida', 'Universitet bitiruvçilari haqida', 'О выпускниках университета', 'About university graduates', 'https://uzswlu.uz/backend/web/uploads/pagepdf/icon/17411731596747.pdf'],
    ['online-translatsiya', 'Onlayn translatsiya', 'Онлайн-трансляция', 'Online streaming'],
    ['video-darsliklar', 'Video darsliklar', 'Видеоуроки', 'Video lessons'],
  ] },
  { key: 'sdg', title: t('BRM', 'ЦУР', 'SDG', '可持续发展目标'), items: [
    ['brm-1-ota-qashshoqlikka-barham-berish', 'BRM 1: Öta qaşşoqlikka barham beriş', 'ЦУР 1: Ликвидация нищеты', 'SDG 1: No Poverty'],
    ['brm-2-ochlikka-barham-berish', 'BRM 2: Oçlikka barham beriş', 'ЦУР 2: Ликвидация голода', 'SDG 2: Zero Hunger'],
    ['brm-3-soglik-va-farovonlik', 'BRM 3: Soğlik va farovonlik', 'ЦУР 3: Хорошее здоровье и благополучие', 'SDG 3: Good Health and Well-being'],
    ['brm-4-sifatli-talim', 'BRM 4: Sifatli ta’lim', 'ЦУР 4: Качественное образование', 'SDG 4: Quality Education'],
    ['brm-5-gender-tengligi', 'BRM 5: Gender tengligi', 'ЦУР 5: Гендерное равенство', 'SDG 5: Gender Equality'],
    ['brm-6-toza-suv-va-sanitariya', 'BRM 6: Toza suv va sanitariya', 'ЦУР 6: Чистая вода и санитария', 'SDG 6: Clean Water and Sanitation'],
    ['brm-7-arzon-va-toza-energiya', 'BRM 7: Arzon va toza energiya', 'ЦУР 7: Недорогостоящая и чистая энергия', 'SDG 7: Affordable and Clean Energy'],
    ['brm-8-munosib-ish-orinlari-va-iqtisodiy-osish', 'BRM 8: Munosib iş örinlari va iqtisodiy ösiş', 'ЦУР 8: Достойная работа и экономический рост', 'SDG 8: Decent Work and Economic Growth'],
    ['brm-9', 'BRM 9: Sanoat, innovatsiya va infratuzilma', 'ЦУР 9: Индустриализация, инновации и инфраструктура', 'SDG 9: Industry, Innovation and Infrastructure'],
    ['brm-10-tengsizlikni-kamaytirish', 'BRM 10: Tengsizlikni kamaytiriş', 'ЦУР 10: Уменьшение неравенства', 'SDG 10: Reduced Inequalities'],
    ['brm-11-barqaror-shahrlar-va-aholi-yahash-joylari', 'BRM 11: Barqaror şaharlar va aholi yaşaş joylari', 'ЦУР 11: Устойчивые города и населённые пункты', 'SDG 11: Sustainable Cities and Communities'],
    ['brm-12-masuliyatli-istemol-va-ishlab-chiqarish', 'BRM 12: Mas’uliyatli iste’mol va işlab çiqariş', 'ЦУР 12: Ответственное потребление и производство', 'SDG 12: Responsible Consumption and Production'],
    ['brm-13-iqlim-ozgarishga-qarshi-kurashish', 'BRM 13: Iqlim özgarişiga qarşi kuraşiş', 'ЦУР 13: Борьба с изменением климата', 'SDG 13: Climate Action'],
    ['brm-14-dengiz-ekotizimlarini-asrash', 'BRM 14: Dengiz ekotizimlarini asraş', 'ЦУР 14: Сохранение морских экосистем', 'SDG 14: Life Below Water'],
    ['brm-15-quruqlikdagi-ekotizimlarni-asrash', 'BRM 15: Quruqlikdagi ekotizimlarni asraş', 'ЦУР 15: Сохранение экосистем суши', 'SDG 15: Life on Land'],
    ['brm-16-tinchlik-adolat-va-samarali-boshqaruv', 'BRM 16: Tinçlik, adolat va samarali boşqaruv', 'ЦУР 16: Мир, правосудие и эффективные институты', 'SDG 16: Peace, Justice and Strong Institutions'],
    ['brm-17-barqaror-rivojlanish-yolida-hamkorlik', 'BRM 17: Barqaror rivojlaniş yölida hamkorlik', 'ЦУР 17: Партнёрство в интересах устойчивого развития', 'SDG 17: Partnerships for the Goals'],
    ['sdg-report', 'SDG hisoboti', 'Отчёт SDG', 'SDG report'],
    ['talim-va-barqarorlik', 'Ta’lim va barqarorlik', 'Образование и устойчивое развитие', 'Education and sustainability'],
  ] },
];

/** [slug, uz, ru, en] */
export const FACULTIES: [string, string, string, string][] = [
  ['ingliz-filologiyasi-fakulteti', 'Ingliz filologiyasi fakulteti', 'Факультет английской филологии', 'English Philology Faculty'],
  ['ingliz-tili-birinchi-fakulteti', 'Ingliz tili №1 fakulteti', 'Факультет первого английского языка', 'The First English Faculty'],
  ['ingliz-tili-ikkinchi-fakulteti', 'Ingliz tili №2 fakulteti', 'Факультет второго английского языка', 'The Second English Faculty'],
  ['ingliz-tili-uchinchi-fakulteti', 'Ingliz tili №3 fakulteti', 'Факультет третьего английского языка', 'The Third English Faculty'],
  ['rus-filologiyasi-fakulteti', 'Rus filologiyasi fakulteti', 'Факультет русской филологии', 'Russian Philology Faculty'],
  ['roman-german-filologiyasi-fakulteti', 'Roman-german filologiyasi fakulteti', 'Факультет романо-германской филологии', 'Romano-Germanic Philology Faculty'],
  ['sarq-filologiyasi-fakulteti', 'Şarq filologiyasi fakulteti', 'Факультет восточной филологии', 'Oriental Philology Faculty'],
  ['xalqaro-jurnalistika-fakulteti', 'Xalqaro jurnalistika fakulteti', 'Факультет международной журналистики', 'International Journalism Faculty'],
  ['tarjimonlik-fakulteti', 'Tarjimonlik fakulteti', 'Переводческий факультет', 'Translation Faculty'],
  ['sirtqi-va-kecki-talim-fakulteti', 'Sirtqi va keçki ta’lim fakulteti', 'Факультет заочного и вечернего образования', 'Faculty of Correspondence and Evening Education'],
  ['qoeshma-talim-dasturlarini-muvofiqlastiris-boelimi', 'Qöşma ta’lim dasturlarini muvofiqlaştiriş bölimi', 'Отдел координации совместных образовательных программ', 'Department for Coordination of Joint Educational Programs'],
  ['angren-fakulteti', 'Angren fakulteti', 'Ангренский факультет', 'Angren Faculty'],
];

const LANGS: Record<string, I18n> = {
  en: t('ingliz tili', 'английский язык', 'English', '英语'), de: t('nemis tili', 'немецкий язык', 'German', '德语'),
  fr: t('fransuz tili', 'французский язык', 'French', '法语'), es: t('ispan tili', 'испанский язык', 'Spanish', '西班牙语'),
  zh: t('xitoy tili', 'китайский язык', 'Chinese', '中文'), ja: t('yapon tili', 'японский язык', 'Japanese', '日语'),
  ko: t('koreys tili', 'корейский язык', 'Korean', '韩语'), ar: t('arab tili', 'арабский язык', 'Arabic', '阿拉伯语'),
  tr: t('turk tili', 'турецкий язык', 'Turkish', '土耳其语'), ru: t('rus tili', 'русский язык', 'Russian', '俄语'),
  it: t('italyan tili', 'итальянский язык', 'Italian', '意大利语'), uz: t('özbek tili', 'узбекский язык', 'Uzbek', '乌兹别克语'),
};
const N = {
  foreign: t('Xorijiy til va adabiyoti', 'Иностранный язык и литература', 'Foreign Language and Literature', '外语与文学'),
  philology: t('Filologiya va tillarni öqitiş', 'Филология и обучение языкам', 'Philology and Language Teaching', '语言学与语言教学'),
  translation: t('Tarjima nazariyasi va amaliyoti', 'Теория и практика перевода', 'Theory and Practice of Translation', '翻译理论与实践'),
  linguistics: t('Lingvistika', 'Лингвистика', 'Linguistics', '语言学'),
  comparative: t('Qiyosiy tilşunoslik, lingvistik tarjimaşunoslik', 'Сравнительное языкознание, лингвистическое переводоведение', 'Comparative Linguistics and Translation Studies', '比较语言学与翻译学'),
};
export type ProgramSeed = { code: string; level: 'bachelor' | 'master'; form: 'day' | 'evening' | 'external'; name: I18n; language: string | null };
const inLang = (name: I18n, l: string): I18n => Object.fromEntries((['uz', 'ru', 'en', 'cn'] as const).map((k) => [k, `${name[k]} (${LANGS[l]![k]})`]));
const each = (code: string, level: ProgramSeed['level'], form: ProgramSeed['form'], name: I18n, langs: string): ProgramSeed[] =>
  langs.split(' ').map((l) => ({ code, level, form, name: inLang(name, l), language: l }));
const one = (code: string, level: ProgramSeed['level'], form: ProgramSeed['form'], name: I18n, language: string | null = null): ProgramSeed => ({ code, level, form, name, language });

const journalism = t('Jurnalistika (xalqaro jurnalistika)', 'Журналистика (международная журналистика)', 'Journalism (International Journalism)', '新闻学（国际新闻）');
const pr = t('Axborot xizmati va jamoatçilik bilan aloqalar', 'Информационная служба и связи с общественностью', 'Information Service and Public Relations', '信息服务与公共关系');

export const PROGRAMS: ProgramSeed[] = [
  one('60110700', 'bachelor', 'day', t('Özbek tili va adabiyoti', 'Узбекский язык и литература', 'Uzbek Language and Literature', '乌兹别克语与文学'), 'uz'),
  one('60110800', 'bachelor', 'day', t('Ona tili va adabiyoti (rus tili va adabiyoti)', 'Родной язык и литература (русский язык и литература)', 'Native Language and Literature (Russian)', '母语与文学（俄语与文学）'), 'ru'),
  ...each('60110900', 'bachelor', 'day', N.foreign, 'en'),
  ...each('60230100', 'bachelor', 'day', N.philology, 'en de fr es zh ja ko ar tr ru'),
  ...each('60230200', 'bachelor', 'day', N.translation, 'en de fr it ar tr'),
  one('60310100', 'bachelor', 'day', t('Siyosatşunoslik', 'Политология', 'Political Science', '政治学')),
  one('60310400', 'bachelor', 'day', t('Sotsiologiya', 'Социология', 'Sociology', '社会学')),
  one('60310200', 'bachelor', 'day', t('Xalqaro munosabatlar', 'Международные отношения', 'International Relations', '国际关系')),
  one('60320100', 'bachelor', 'day', journalism), one('60320200', 'bachelor', 'day', pr),
  one('60230400', 'bachelor', 'day', t('Kompyuter lingvistikasi', 'Компьютерная лингвистика', 'Computational Linguistics', '计算语言学')),
  ...each('60110900', 'bachelor', 'evening', N.foreign, 'en'),
  ...each('60230100', 'bachelor', 'evening', N.philology, 'en de fr es zh ja ko ru'),
  ...each('60230200', 'bachelor', 'evening', N.translation, 'en'),
  one('60320100', 'bachelor', 'external', journalism), one('60320200', 'bachelor', 'external', pr),
  one('70230104', 'master', 'day', t('Adabiyotşunoslik: ingliz adabiyoti', 'Литературоведение: английская литература', 'Literary Studies: English Literature', '文学研究：英国文学'), 'en'),
  ...each('70110901', 'master', 'day', N.foreign, 'en'),
  ...each('70230101', 'master', 'day', N.linguistics, 'en de fr es ru zh ja ko ar'),
  ...each('70230201', 'master', 'day', N.comparative, 'en it'),
  one('70230202', 'master', 'day', t('Sinxron tarjima (ingliz tili)', 'Синхронный перевод (английский язык)', 'Simultaneous Interpreting (English)', '同声传译（英语）'), 'en'),
  one('70230104', 'master', 'day', t('Adabiyotşunoslik: rus adabiyoti', 'Литературоведение: русская литература', 'Literary Studies: Russian Literature', '文学研究：俄罗斯文学'), 'ru'),
  one('70110801', 'master', 'day', t('Ona tili va adabiyoti: rus tili', 'Родной язык и литература: русский язык', 'Native Language and Literature: Russian', '母语与文学：俄语'), 'ru'),
  one('70320101', 'master', 'day', t('Jurnalistika', 'Журналистика', 'Journalism', '新闻学')), one('70320201', 'master', 'day', pr),
];

export const SETTINGS: Record<string, unknown> = {
  hotline: { phone: '+998 71 230 13 73', ext: '1061, 1062, 1063, 1064' },
  admission: ADMISSION,
  emails: ['uzdjtu@uzswlu.uz', 'uzgumya@exat.uz', 'international@uzswlu.uz'],
  stats: { faculties: 12, staff: 1100, chairs: 45, students: 23168, founded: 1949, partners: 180 },
  buildings: [
    { name: t('Boş bino', 'Главный корпус', 'Main building', '主楼'), address: t('Toşkent şahri, Kiçik halqa yöli köçasi, G9-A, 21-uy', 'г. Ташкент, ул. Малая кольцевая, Г9-А, дом 21', '21 G9-A, Kichik Halqa Yoli Street, Tashkent', '塔什干市 Kichik Halqa Yoli 街 G9-A 21号'), phone: '+998 71 230 13 73', map: 'https://www.google.com/maps?q=41.286748,69.194065' },
    { name: t('Filologiya fakulteti', 'Филологический факультет', 'Philology building', '语文学院'), address: t('Toşkent şahri, Uçtepa tumani, Zakovat-4', 'г. Ташкент, Учтепинский район, Заковат-4', '4 Zakovat, Uchtepa district, Tashkent', '塔什干市 Uchtepa 区 Zakovat 4号'), phone: '+998 71 230 03 44', map: 'https://www.google.com/maps?q=41.307347,69.188426' },
    { name: t('Xalqaro jurnalistika', 'Международная журналистика', 'International Journalism', '国际新闻学院'), address: t('Toşkent şahri, Çilonzor tumani, Lutfiy-8', 'г. Ташкент, Чиланзарский район, Лутфий-8', '8 Lutfiy, Chilonzor district, Tashkent', '塔什干市 Chilonzor 区 Lutfiy 8号'), phone: '+998 71 231 10 16', map: 'https://www.google.com/maps?q=41.297568,69.204987' },
    { name: t('Rus filologiyasi', 'Русская филология', 'Russian Philology', '俄语语文学院'), address: t('Toşkent şahri, Çilonzor tumani, Muqumiy-104', 'г. Ташкент, Чиланзарский район, Мукими-104', '104 Muqumiy, Chilonzor district, Tashkent', '塔什干市 Chilonzor 区 Muqumiy 104号'), phone: '+998 71 281 21 03', map: 'https://www.google.com/maps/search/?api=1&query=Muqumiy+104+Tashkent' },
  ],
  services: [
    { name: 'HEMIS', url: 'https://hemis.uzswlu.uz/dashboard/login', key: 'hemis' },
    { name: 'student.uzswlu.uz', url: 'https://student.uzswlu.uz/dashboard/login', key: 'student' },
    { name: 'KPI', url: 'https://kpi.uzswlu.uz', key: 'kpi' },
    { name: 'webmail.uzswlu.uz', url: 'https://webmail.uzswlu.uz/', key: 'mail' },
    { name: 'karyera.uzswlu.uz', url: 'https://karyera.uzswlu.uz/', key: 'career' },
    { name: 'philmatt.uzswlu.uz', url: 'https://philmatt.uzswlu.uz/', key: 'journal' },
  ],
  social: { telegram: 'https://t.me/UzSWLU', instagram: 'https://www.instagram.com/uzswlu_official', facebook: 'https://www.facebook.com/uzswlu.uz', youtube: 'https://www.youtube.com/c/Ozbekistondavlatjahontillariuniversiteti' },
};
