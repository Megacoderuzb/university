import type { Subject } from './intake';
import type { Locale } from './i18n';

/** Ichki sahifalardagi maxsus qismlar matni: dastur tanlash, ball hisoblash, to'lov, tuzilma, hamkorlar */
const uz = {
  view: 'Köriş', download: 'Yuklab oliş', newTab: 'Alohida oynada oçiş', loading: 'Hujjat yuklanmoqda', nextUp: 'Keyingi sahifa',
  indicator: 'Körsatkiç', file: 'Fayl', site: 'Sayt', showAll: 'Hammasini körsatiş', showMore: 'Yana körsatiş', clear: 'Filtrni tozalaş', any: 'Hammasi',
  finder: {
    title: 'Yönaliş tanlang', lead: 'Til, ta’lim şakli yoki imtihon fani böyiça saralang. Kvota va fanlar {year} qabuliga tegişli.', allLead: 'Til, bosqiç yoki ta’lim şakli böyiça saralang.',
    name: 'Yönaliş yoki kod', lang: 'Qaysi til', noLang: 'Til yönalişi emas', form: 'Ta’lim şakli', subject: 'Imtihon fani', level: 'Bosqiç', found: ['ta yönaliş'], angren: 'Angren fakulteti',
    exam: 'Imtihon', quota: 'Qabul örinlari', fee: 'Kontrakt', from: '{sum} sömdan', uzbek: 'özbekça guruh', russian: 'rusça guruh', seats: ['ta örin'],
  },
  subject: { uz: 'Ona tili va adabiyoti', rulit: 'Rus tili va adabiyoti', history: 'Tarix', en: 'Ingliz tili', de: 'Nemis tili', fr: 'Fransuz tili', foreign: 'Çet tili', math: 'Matematika', creative: 'Kasbiy (ijodiy) imtihon' } as Record<Subject, string>,
  field: { '60410800': 'Menejment', '60411100': 'Jahon iqtisodiyoti va xalqaro iqtisodiy munosabatlar' } as Record<string, string>,
  score: {
    title: 'Ball hisoblagiç', lead: 'Töğri javoblar sonini kiriting, umumiy ball şu zahoti çiqadi. Eng yuqori ball 189.', track: 'Yönaliş', first: '1-fan', second: '2-fan', native: 'Ona tili', math: 'Matematika', history: 'Özbekiston tarixi',
    of: '{n} savoldan', each: 'har biri {b} ball', total: 'Umumiy ball', max: 'eng yuqori ball {n}', creative: 'Kasbiy (ijodiy) imtihonli yönalişlar bu hisobga kirmaydi.', minus: 'Kamaytiriş', plus: 'Oşiriş',
  },
  fee: {
    title: '{year} kontrakt miqdori', lead: '1–2-kurslar uçun bir yillik tölov, sömda. Yuqori kurslar va boşqa şakllar hujjatda berilgan.', with: 'stipendiya bilan', without: 'stipendiyasiz', parts: '{n} bölib: {sum} dan', sum: 'söm', day: 'Bakalavriat, kunduzgi', evening: 'Bakalavriat, keçki', master: 'Magistratura',
    teach: 'Xorijiy til va adabiyoti, rus tili yönalişlari', lingua: 'Filologiya, tarjima, kompyuter lingvistikasi', media: 'Jurnalistika, axborot xizmati, siyosatşunoslik, sotsiologiya', business: 'Menejment', world: 'Xalqaro munosabatlar, jahon iqtisodiyoti',
    masterLang: 'Lingvistika, tarjima, adabiyotşunoslik (ingliz)', masterRu: 'Ingliz va rus tili pedagogikasi, rus adabiyoti', masterMedia: 'Jurnalistika, axborot xizmati',
  },
  grant: { title: '{year} ta’lim grantlari', full: 'töliq grant', part: 'töliq bölmagan grant', fullHint: 'Öqiş xarajati davlat budjetidan töliq qoplanadi, stipendiya beriladi.', partHint: 'Kontraktning 50 foizi davlat budjetidan qoplanadi, stipendiya berilmaydi.', table: 'Yönalişlar böyiça', track: 'Yönaliş' },
  quota: { title: '{year} qabul kvotasi', lead: 'Bakalavriatga qabul örinlari: öqitiş tili va ta’lim şakli böyiça.', day: 'Kunduzgi, Toşkent', evening: 'Keçki', angren: 'Kunduzgi, Angren fakulteti', total: 'Jami', uz: 'özbek', ru: 'rus', short: { day: 'Kunduzgi', evening: 'Keçki', angren: 'Angren' } },
  org: { rector: 'Rektorga bevosita bölimlar', other: 'Boşqa bölinmalar', faculties: 'Fakultetlar', hint: 'Bölim nomini bossangiz, uning sahifasi oçiladi.' },
  campus: { study: ['ta öquv binosi'], dorm: ['ta yotoqxona'], area: 'hudud', green: 'yaşil maydon', total: 'umumiy maydon', ha: 'gektar', greenShare: 'Hududning {n} foizi yaşil maydon', buildings: ['ta bino'] },
  partners: { title: 'Hamkor oliy ta’lim muassasalari', lead: 'Davlatni tanlang yoki nomini yozing. Karta hamkorning öz saytini oçadi.', find: 'Universitet nomi', countries: ['ta davlat'], list: ['ta hamkor'], all: 'Barça davlatlar' },
  history: { title: 'Muhim sanalar' },
  reach: 'Boğlaniş', pages: 'Bölimlar', watch: 'Videoni köriş',
  learnMore: 'Batafsil', apply: 'Röyxatdan ötiş', gallery: 'Suratlar',
  hero: { applicants: 'Qabul', facts: { day: 'kunduzgi örin', evening: 'keçki örin', tracks: 'yönaliş' } },
};
export type PageText = typeof uz;

const ru: PageText = {
  view: 'Смотреть', download: 'Скачать', newTab: 'Открыть в новой вкладке', loading: 'Документ загружается', nextUp: 'Следующая страница',
  indicator: 'Показатель', file: 'Файл', site: 'Сайт', showAll: 'Показать все', showMore: 'Показать ещё', clear: 'Сбросить фильтр', any: 'Все',
  finder: {
    title: 'Выберите направление', lead: 'Отберите по языку, форме обучения или предмету экзамена. Квоты и предметы относятся к приёму {year}.', allLead: 'Отберите по языку, ступени или форме обучения.',
    name: 'Направление или код', lang: 'Какой язык', noLang: 'Не языковое направление', form: 'Форма обучения', subject: 'Предмет экзамена', level: 'Ступень', found: ['направление', 'направления', 'направлений'], angren: 'Ангренский факультет',
    exam: 'Экзамен', quota: 'Места', fee: 'Контракт', from: 'от {sum} сумов', uzbek: 'узбекская группа', russian: 'русская группа', seats: ['место', 'места', 'мест'],
  },
  subject: { uz: 'Родной язык и литература', rulit: 'Русский язык и литература', history: 'История', en: 'Английский язык', de: 'Немецкий язык', fr: 'Французский язык', foreign: 'Иностранный язык', math: 'Математика', creative: 'Творческий экзамен' },
  field: { '60410800': 'Менеджмент', '60411100': 'Мировая экономика и международные экономические отношения' },
  score: {
    title: 'Калькулятор баллов', lead: 'Введите число правильных ответов, и сумма появится сразу. Максимум 189 баллов.', track: 'Направление', first: '1-й предмет', second: '2-й предмет', native: 'Родной язык', math: 'Математика', history: 'История Узбекистана',
    of: 'из {n} вопросов', each: 'по {b} балла', total: 'Общий балл', max: 'максимум {n}', creative: 'Направления с творческим экзаменом в этот расчёт не входят.', minus: 'Уменьшить', plus: 'Увеличить',
  },
  fee: {
    title: 'Стоимость контракта {year}', lead: 'Оплата за год для 1–2 курсов, в сумах. Старшие курсы и другие формы указаны в документе.', with: 'со стипендией', without: 'без стипендии', parts: '{n} платежа по {sum}', sum: 'сумов', day: 'Бакалавриат, дневная форма', evening: 'Бакалавриат, вечерняя форма', master: 'Магистратура',
    teach: 'Иностранный язык и литература, русский язык', lingua: 'Филология, перевод, компьютерная лингвистика', media: 'Журналистика, информационная служба, политология, социология', business: 'Менеджмент', world: 'Международные отношения, мировая экономика',
    masterLang: 'Лингвистика, перевод, английское литературоведение', masterRu: 'Преподавание английского и русского языков, русская литература', masterMedia: 'Журналистика, информационная служба',
  },
  grant: { title: 'Образовательные гранты {year}', full: 'полный грант', part: 'неполный грант', fullHint: 'Обучение полностью оплачивает государственный бюджет, стипендия выплачивается.', partHint: 'Бюджет покрывает 50% контракта, стипендия не выплачивается.', table: 'По направлениям', track: 'Направление' },
  quota: { title: 'Квота приёма {year}', lead: 'Места на бакалавриат по языку и форме обучения.', day: 'Дневная, Ташкент', evening: 'Вечерняя', angren: 'Дневная, Ангренский факультет', total: 'Всего', uz: 'узб.', ru: 'рус.', short: { day: 'Дневная', evening: 'Вечерняя', angren: 'Ангрен' } },
  org: { rector: 'Подчиняются ректору', other: 'Другие подразделения', faculties: 'Факультеты', hint: 'Нажмите на название, чтобы открыть страницу подразделения.' },
  campus: { study: ['учебный корпус', 'учебных корпуса', 'учебных корпусов'], dorm: ['общежитие', 'общежития', 'общежитий'], area: 'территория', green: 'зелёная зона', total: 'общая площадь', ha: 'га', greenShare: 'Зелёная зона занимает {n}% территории', buildings: ['здание', 'здания', 'зданий'] },
  partners: { title: 'Вузы-партнёры', lead: 'Выберите страну или введите название. Карточка открывает сайт партнёра.', find: 'Название университета', countries: ['страна', 'страны', 'стран'], list: ['партнёр', 'партнёра', 'партнёров'], all: 'Все страны' },
  history: { title: 'Важные даты' },
  reach: 'Связаться', pages: 'Разделы', watch: 'Смотреть видео',
  learnMore: 'Подробнее', apply: 'Зарегистрироваться', gallery: 'Фотографии',
  hero: { applicants: 'Приём', facts: { day: 'мест на дневном', evening: 'мест на вечернем', tracks: 'направлений' } },
};
const en: PageText = {
  view: 'View', download: 'Download', newTab: 'Open in a new tab', loading: 'Loading the document', nextUp: 'Next page',
  indicator: 'Indicator', file: 'File', site: 'Website', showAll: 'Show all', showMore: 'Show more', clear: 'Clear filters', any: 'All',
  finder: {
    title: 'Find your program', lead: 'Filter by language, study mode or exam subject. Quotas and subjects are for {year} admission.', allLead: 'Filter by language, level or study mode.',
    name: 'Program or code', lang: 'Language', noLang: 'Not a language program', form: 'Study mode', subject: 'Exam subject', level: 'Level', found: ['program', 'programs'], angren: 'Angren faculty',
    exam: 'Exams', quota: 'Places', fee: 'Tuition', from: 'from {sum} UZS', uzbek: 'taught in Uzbek', russian: 'taught in Russian', seats: ['place', 'places'],
  },
  subject: { uz: 'Native language and literature', rulit: 'Russian language and literature', history: 'History', en: 'English', de: 'German', fr: 'French', foreign: 'Foreign language', math: 'Mathematics', creative: 'Creative exam' },
  field: { '60410800': 'Management', '60411100': 'World Economy and International Economic Relations' },
  score: {
    title: 'Score calculator', lead: 'Enter the number of correct answers and the total appears at once. The maximum is 189 points.', track: 'Program', first: 'Subject 1', second: 'Subject 2', native: 'Native language', math: 'Mathematics', history: 'History of Uzbekistan',
    of: 'out of {n}', each: '{b} points each', total: 'Total score', max: 'maximum {n}', creative: 'Programs with a creative exam are not covered by this calculator.', minus: 'Decrease', plus: 'Increase',
  },
  fee: {
    title: 'Tuition fees {year}', lead: 'Yearly fee for first- and second-year students, in UZS. Later years and other study modes are in the document.', with: 'with stipend', without: 'without stipend', parts: '{n} payments of {sum}', sum: 'UZS', day: 'Bachelor’s, full-time', evening: 'Bachelor’s, evening', master: 'Master’s',
    teach: 'Foreign language and literature, Russian language', lingua: 'Philology, translation, computational linguistics', media: 'Journalism, information service, political science, sociology', business: 'Management', world: 'International relations, world economy',
    masterLang: 'Linguistics, translation, English literature studies', masterRu: 'Teaching English and Russian, Russian literature', masterMedia: 'Journalism, information service',
  },
  grant: { title: 'Education grants {year}', full: 'full grants', part: 'partial grants', fullHint: 'The state budget covers the whole fee and a stipend is paid.', partHint: 'The state budget covers 50% of the fee. No stipend is paid.', table: 'By program', track: 'Program' },
  quota: { title: 'Admission quota {year}', lead: 'Bachelor’s places by language of instruction and study mode.', day: 'Full-time, Tashkent', evening: 'Evening', angren: 'Full-time, Angren faculty', total: 'Total', uz: 'Uzbek', ru: 'Russian', short: { day: 'Full-time', evening: 'Evening', angren: 'Angren' } },
  org: { rector: 'Reporting to the rector', other: 'Other units', faculties: 'Faculties', hint: 'Select a unit to open its page.' },
  campus: { study: ['teaching building', 'teaching buildings'], dorm: ['residence hall', 'residence halls'], area: 'campus area', green: 'green space', total: 'total area', ha: 'ha', greenShare: '{n}% of the site is green space', buildings: ['building', 'buildings'] },
  partners: { title: 'Partner universities', lead: 'Choose a country or type a name. Each card opens the partner’s own website.', find: 'University name', countries: ['country', 'countries'], list: ['partner', 'partners'], all: 'All countries' },
  history: { title: 'Key dates' },
  reach: 'Get in touch', pages: 'Sections', watch: 'Watch the video',
  learnMore: 'Learn more', apply: 'Register', gallery: 'Photos',
  hero: { applicants: 'Admission', facts: { day: 'full-time places', evening: 'evening places', tracks: 'programs' } },
};
const cn: PageText = {
  view: '查看', download: '下载', newTab: '在新窗口打开', loading: '文件加载中', nextUp: '下一页',
  indicator: '指标', file: '文件', site: '网站', showAll: '显示全部', showMore: '显示更多', clear: '清除筛选', any: '全部',
  finder: {
    title: '选择专业', lead: '可按语种、学习形式或考试科目筛选。名额与科目适用于 {year} 学年招生。', allLead: '可按语种、层次或学习形式筛选。',
    name: '专业或代码', lang: '语种', noLang: '非语言类专业', form: '学习形式', subject: '考试科目', level: '层次', found: ['个专业'], angren: '安格连学院',
    exam: '考试', quota: '招生名额', fee: '学费', from: '{sum} 苏姆起', uzbek: '乌兹别克语授课', russian: '俄语授课', seats: ['个名额'],
  },
  subject: { uz: '母语与文学', rulit: '俄语与文学', history: '历史', en: '英语', de: '德语', fr: '法语', foreign: '外语', math: '数学', creative: '专业（创作）考试' },
  field: { '60410800': '管理学', '60411100': '世界经济与国际经济关系' },
  score: {
    title: '分数计算器', lead: '输入答对题数，即可得到总分。满分 189 分。', track: '专业', first: '科目一', second: '科目二', native: '母语', math: '数学', history: '乌兹别克斯坦历史',
    of: '共 {n} 题', each: '每题 {b} 分', total: '总分', max: '满分 {n}', creative: '含专业（创作）考试的专业不适用此计算。', minus: '减少', plus: '增加',
  },
  fee: {
    title: '{year} 学年学费', lead: '一、二年级学年学费，单位：苏姆。高年级及其他学习形式见文件。', with: '含奖学金', without: '不含奖学金', parts: '分 {n} 次，每次 {sum}', sum: '苏姆', day: '本科，全日制', evening: '本科，夜校', master: '硕士',
    teach: '外语与文学、俄语类专业', lingua: '语文学、翻译、计算语言学', media: '新闻学、信息服务、政治学、社会学', business: '管理学', world: '国际关系、世界经济',
    masterLang: '语言学、翻译、英语文学研究', masterRu: '英语与俄语教学、俄罗斯文学', masterMedia: '新闻学、信息服务',
  },
  grant: { title: '{year} 学年教育助学金', full: '全额助学金', part: '部分助学金', fullHint: '学费由国家预算全额承担，并发放奖学金。', partHint: '国家预算承担学费的 50%，不发放奖学金。', table: '按专业', track: '专业' },
  quota: { title: '{year} 学年招生名额', lead: '本科招生名额，按授课语言和学习形式划分。', day: '全日制，塔什干', evening: '夜校', angren: '全日制，安格连学院', total: '合计', uz: '乌语', ru: '俄语', short: { day: '全日制', evening: '夜校', angren: '安格连' } },
  org: { rector: '校长直属部门', other: '其他部门', faculties: '学院', hint: '点击部门名称即可打开其页面。' },
  campus: { study: ['栋教学楼'], dorm: ['栋宿舍'], area: '校区面积', green: '绿地', total: '总面积', ha: '公顷', greenShare: '绿地占校区面积的 {n}%', buildings: ['栋建筑'] },
  partners: { title: '合作院校', lead: '选择国家或输入名称。点击卡片可打开合作院校网站。', find: '大学名称', countries: ['个国家'], list: ['所合作院校'], all: '所有国家' },
  history: { title: '重要日期' },
  reach: '联系方式', pages: '栏目', watch: '观看视频',
  learnMore: '了解详情', apply: '注册', gallery: '图片',
  hero: { applicants: '招生', facts: { day: '个全日制名额', evening: '个夜校名额', tracks: '个专业' } },
};
const ALL: Record<Locale, PageText> = { uz, ru, en, cn };
export const pageText = (l: Locale) => ALL[l];
/** "{year} kvotasi" dagi belgini almashtiradi */
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (all, k: string) => (k in v ? String(v[k]) : all));
/** 9 372 000 */
export const money = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0');
