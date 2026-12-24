export const LOCALES = ['uz', 'ru', 'en', 'cn'] as const;
export type Locale = (typeof LOCALES)[number];
export const isLocale = (s: string): s is Locale => (LOCALES as readonly string[]).includes(s);
export const HTML_LANG: Record<Locale, string> = { uz: 'uz', ru: 'ru', en: 'en', cn: 'zh-CN' };
export const LOCALE_NAME: Record<Locale, string> = { uz: 'Özbekça', ru: 'Русский', en: 'English', cn: '中文' };

/** Ichki havolaga til prefiksini qo'shadi (uz — prefikssiz) */
export function href(l: Locale, path: string): string {
  if (!path.startsWith('/') || path.startsWith('/uploads/') || l === 'uz') return path;
  return path === '/' ? `/${l}` : `/${l}${path}`;
}

const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export function date(l: Locale, iso: string): string {
  const d = new Date(iso);
  if (l !== 'uz') return new Intl.DateTimeFormat(HTML_LANG[l], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tashkent' }).format(d);
  const [y, m, day] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(d).split('-').map(Number);
  return `${y}-yil ${day}-${UZ_MONTHS[m! - 1]}`;
}

const uz = {
  uni: 'Özbekiston davlat jahon tillari universiteti', short: 'ÖzDJTU',
  menu: 'Menyu', close: 'Yopiş', search: 'Qidiruv', searchPh: 'Sahifa, yangilik yoki xodim ismi', find: 'Topiş', nothing: 'Hech narsa topilmadi. Boşqa söz bilan qidirib köring.', minChars: 'Kamida ikkita harf yozing.',
  skip: 'Asosiy matnga ötiş', news: 'Yangiliklar', events: 'Tadbirlar', announcements: 'E’lonlar', allNews: 'Barça yangiliklar', allAnn: 'Barça e’lonlar', more: 'Boşqa xabarlar', noPosts: 'Hozirça xabar yöq.',
  contact: 'Aloqa', appeal: 'Murojaat yuboriş', home: 'Boş sahifa', hotline: 'Işonç telefoni', ext: 'içki raqam',
  heroTitle: 'Qaysi tilni kasbingizga aylantirasiz?', heroPick: 'Tilni tanlang', heroAll: 'Barça ta’lim dasturlari', programsIn: 'dastur', admission: 'Qabul 2026/2027',
  programs: 'Ta’lim dasturlari', bachelor: 'Bakalavriat', master: 'Magistratura', day: 'kunduzgi', evening: 'keçki', external: 'sirtqi', all: 'Hammasi', level: 'Bosqiç', form: 'Ta’lim şakli', language: 'Til', noPrograms: 'Bu şartlarga mos dastur yöq.',
  faculties: 'Fakultetlar', facultiesAll: 'Fakultetlar va kafedralar', chairs: 'Kafedralar', chairsN: 'kafedra', chair: 'Kafedra', faculty: 'Fakultet', staffT: 'Professor-öqituvçilar va xodimlar', staffPh: 'Ism yoki familiya', leaders: 'Rahbariyat', people: 'Xodimlar', email: 'Elektron poçta', positions: 'Lavozimlari',
  about: 'Universitet haqida', aboutText: 'Universitet 1949-yilda Toşkent çet tillari pedagogika instituti sifatida taşkil topgan. 1992-yilda u Respublika rus tili va adabiyoti instituti bilan birlaşib, hozirgi nomini oldi.', stStudents: 'talaba', stPartners: 'dan ortiq xorijiy hamkor OTM', stChairs: 'kafedra', stStaff: 'dan ortiq akademik xodim',
  services: 'Elektron xizmatlar', svc: { hemis: 'Xodimlar uçun HEMIS', student: 'Talaba kabineti', kpi: 'Xodimlar KPI tizimi', mail: 'Korporativ poçta', career: 'Karyera markazi', journal: 'Ilmiy jurnal' } as Record<string, string>,
  sdg: 'Barqaror rivojlaniş maqsadlari', documents: 'Hujjatlar', inSection: 'Bölimda', subpages: 'Bölim sahifalari', open: 'Oçiş', download: 'Yuklab oliş', updated: 'Yangilangan', empty: 'Bu sahifa mazmuni hali köçirilmagan.', untranslated: 'Bu matnning tarjimasi yöq, özbekça nusxasi körsatilmoqda.',
  page: 'sahifa', prev: 'Oldingi', next: 'Keyingi', notFound: 'Bunday sahifa yöq', notFoundText: 'Manzil özgargan bölişi mumkin. Qidiruvdan foydalaning yoki boş sahifaga qayting.', error: 'Sahifani oçib bölmadi', errorText: 'Birozdan söng qayta urinib köring.', retry: 'Qayta uriniş',
  address: 'Manzil', phone: 'Telefon', map: 'Xaritada oçiş', buildings: 'Öquv binolari', emails: 'Poçta manzillari', state: 'Davlat ramzlari', flag: 'Bayroq', emblem: 'Gerb', anthem: 'Madhiya', privacy: 'Maxfiylik siyosati', social: 'Ijtimoiy tarmoqlar', rights: 'Materiallardan foydalanganda uzswlu.uz manbasini körsating.',
  a11y: 'Maxsus imkoniyatlar', textSize: 'Matn ölçami', contrast: 'Yuqori kontrast', noImages: 'Rasmlarsiz', reset: 'Asliga qaytariş', readAloud: 'Ovoz çiqarib öqiş', stop: 'Töxtatiş',
};
export type Dict = typeof uz;

const ru: Dict = {
  uni: 'Узбекистанский государственный университет мировых языков', short: 'УзГУМЯ',
  menu: 'Меню', close: 'Закрыть', search: 'Поиск', searchPh: 'Страница, новость или имя сотрудника', find: 'Найти', nothing: 'Ничего не найдено. Попробуйте другое слово.', minChars: 'Введите не менее двух букв.',
  skip: 'Перейти к содержанию', news: 'Новости', events: 'Мероприятия', announcements: 'Объявления', allNews: 'Все новости', allAnn: 'Все объявления', more: 'Другие материалы', noPosts: 'Пока материалов нет.',
  contact: 'Контакты', appeal: 'Подать обращение', home: 'Главная', hotline: 'Телефон доверия', ext: 'внутр.',
  heroTitle: 'Какой язык станет вашей профессией?', heroPick: 'Выберите язык', heroAll: 'Все программы обучения', programsIn: 'программ', admission: 'Приём 2026/2027',
  programs: 'Программы обучения', bachelor: 'Бакалавриат', master: 'Магистратура', day: 'дневная', evening: 'вечерняя', external: 'заочная', all: 'Все', level: 'Ступень', form: 'Форма обучения', language: 'Язык', noPrograms: 'Нет программ с такими условиями.',
  faculties: 'Факультеты', facultiesAll: 'Факультеты и кафедры', chairs: 'Кафедры', chairsN: 'кафедр', chair: 'Кафедра', faculty: 'Факультет', staffT: 'Преподаватели и сотрудники', staffPh: 'Имя или фамилия', leaders: 'Руководство', people: 'Сотрудники', email: 'Электронная почта', positions: 'Должности',
  about: 'Об университете', aboutText: 'Университет основан в 1949 году как Ташкентский педагогический институт иностранных языков. В 1992 году он объединился с Республиканским институтом русского языка и литературы и получил нынешнее название.', stStudents: 'студентов', stPartners: '+ зарубежных вузов-партнёров', stChairs: 'кафедр', stStaff: '+ академических сотрудников',
  services: 'Электронные сервисы', svc: { hemis: 'HEMIS для сотрудников', student: 'Кабинет студента', kpi: 'Система KPI сотрудников', mail: 'Корпоративная почта', career: 'Центр карьеры', journal: 'Научный журнал' },
  sdg: 'Цели устойчивого развития', documents: 'Документы', inSection: 'В разделе', subpages: 'Страницы раздела', open: 'Открыть', download: 'Скачать', updated: 'Обновлено', empty: 'Содержание этой страницы ещё не перенесено.', untranslated: 'Перевода этого текста нет, показана узбекская версия.',
  page: 'страница', prev: 'Назад', next: 'Далее', notFound: 'Такой страницы нет', notFoundText: 'Возможно, адрес изменился. Воспользуйтесь поиском или вернитесь на главную.', error: 'Не удалось открыть страницу', errorText: 'Попробуйте ещё раз чуть позже.', retry: 'Повторить',
  address: 'Адрес', phone: 'Телефон', map: 'Открыть на карте', buildings: 'Учебные корпуса', emails: 'Адреса почты', state: 'Государственные символы', flag: 'Флаг', emblem: 'Герб', anthem: 'Гимн', privacy: 'Политика конфиденциальности', social: 'Социальные сети', rights: 'При использовании материалов указывайте источник uzswlu.uz.',
  a11y: 'Специальные возможности', textSize: 'Размер текста', contrast: 'Высокий контраст', noImages: 'Без изображений', reset: 'Сбросить', readAloud: 'Прочитать вслух', stop: 'Остановить',
};
const en: Dict = {
  uni: 'Uzbekistan State World Languages University', short: 'UzSWLU',
  menu: 'Menu', close: 'Close', search: 'Search', searchPh: 'Page, news or staff name', find: 'Search', nothing: 'Nothing found. Try another word.', minChars: 'Type at least two letters.',
  skip: 'Skip to content', news: 'News', events: 'Events', announcements: 'Announcements', allNews: 'All news', allAnn: 'All announcements', more: 'More stories', noPosts: 'Nothing here yet.',
  contact: 'Contact', appeal: 'Send an appeal', home: 'Home', hotline: 'Hotline', ext: 'ext.',
  heroTitle: 'Which language will be your profession?', heroPick: 'Choose a language', heroAll: 'All degree programs', programsIn: 'programs', admission: 'Admission 2026/2027',
  programs: 'Degree programs', bachelor: 'Bachelor’s', master: 'Master’s', day: 'full-time', evening: 'evening', external: 'part-time', all: 'All', level: 'Level', form: 'Study mode', language: 'Language', noPrograms: 'No programs match these filters.',
  faculties: 'Faculties', facultiesAll: 'Faculties and departments', chairs: 'Departments', chairsN: 'departments', chair: 'Department', faculty: 'Faculty', staffT: 'Academic and administrative staff', staffPh: 'First or last name', leaders: 'Leadership', people: 'Staff', email: 'Email', positions: 'Positions',
  about: 'About the university', aboutText: 'The university was founded in 1949 as the Tashkent Pedagogical Institute of Foreign Languages. In 1992 it merged with the Republican Institute of Russian Language and Literature and took its present name.', stStudents: 'students', stPartners: '+ partner universities abroad', stChairs: 'departments', stStaff: '+ academic staff',
  services: 'Online services', svc: { hemis: 'HEMIS for staff', student: 'Student portal', kpi: 'Staff KPI system', mail: 'Corporate email', career: 'Career center', journal: 'Academic journal' },
  sdg: 'Sustainable Development Goals', documents: 'Documents', inSection: 'In this section', subpages: 'Pages in this section', open: 'Open', download: 'Download', updated: 'Updated', empty: 'The content of this page has not been moved yet.', untranslated: 'This text has not been translated, so the Uzbek version is shown.',
  page: 'page', prev: 'Previous', next: 'Next', notFound: 'This page does not exist', notFoundText: 'The address may have changed. Use search or go back to the home page.', error: 'The page could not be opened', errorText: 'Please try again in a moment.', retry: 'Try again',
  address: 'Address', phone: 'Phone', map: 'Open in maps', buildings: 'Buildings', emails: 'Email addresses', state: 'State symbols', flag: 'Flag', emblem: 'Emblem', anthem: 'Anthem', privacy: 'Privacy policy', social: 'Social media', rights: 'Please credit uzswlu.uz when using these materials.',
  a11y: 'Accessibility', textSize: 'Text size', contrast: 'High contrast', noImages: 'Hide images', reset: 'Reset', readAloud: 'Read aloud', stop: 'Stop',
};
const cn: Dict = {
  uni: '乌兹别克斯坦国立世界语言大学', short: 'UzSWLU',
  menu: '菜单', close: '关闭', search: '搜索', searchPh: '页面、新闻或教职工姓名', find: '搜索', nothing: '未找到结果，请换一个关键词。', minChars: '请至少输入两个字符。',
  skip: '跳到正文', news: '新闻', events: '活动', announcements: '公告', allNews: '全部新闻', allAnn: '全部公告', more: '更多内容', noPosts: '暂无内容。',
  contact: '联系我们', appeal: '提交诉求', home: '首页', hotline: '热线电话', ext: '分机',
  heroTitle: '哪种语言将成为你的职业？', heroPick: '选择语言', heroAll: '全部专业', programsIn: '个专业', admission: '2026/2027 招生',
  programs: '专业设置', bachelor: '本科', master: '硕士', day: '全日制', evening: '夜校', external: '函授', all: '全部', level: '层次', form: '学习形式', language: '语言', noPrograms: '没有符合条件的专业。',
  faculties: '学院', facultiesAll: '学院与教研室', chairs: '教研室', chairsN: '个教研室', chair: '教研室', faculty: '学院', staffT: '教职工', staffPh: '姓名', leaders: '领导', people: '教职工', email: '电子邮箱', positions: '职务',
  about: '关于大学', aboutText: '大学成立于1949年，前身为塔什干外语师范学院。1992年与共和国俄罗斯语言文学学院合并，更为现名。', stStudents: '名学生', stPartners: '多所海外合作院校', stChairs: '个教研室', stStaff: '多名教学科研人员',
  services: '在线服务', svc: { hemis: 'HEMIS（教职工）', student: '学生门户', kpi: '教职工 KPI 系统', mail: '校园邮箱', career: '就业中心', journal: '学术期刊' },
  sdg: '可持续发展目标', documents: '文件', inSection: '本栏目', subpages: '栏目页面', open: '打开', download: '下载', updated: '更新于', empty: '此页面内容尚未迁移。', untranslated: '此文暂无译文，显示乌兹别克语版本。',
  page: '页', prev: '上一页', next: '下一页', notFound: '页面不存在', notFoundText: '地址可能已更改。请使用搜索或返回首页。', error: '无法打开页面', errorText: '请稍后再试。', retry: '重试',
  address: '地址', phone: '电话', map: '在地图中打开', buildings: '教学楼', emails: '邮箱地址', state: '国家象征', flag: '国旗', emblem: '国徽', anthem: '国歌', privacy: '隐私政策', social: '社交媒体', rights: '转载请注明来源 uzswlu.uz。',
  a11y: '无障碍', textSize: '字号', contrast: '高对比度', noImages: '隐藏图片', reset: '重置', readAloud: '朗读', stop: '停止',
};
const dicts: Record<Locale, Dict> = { uz, ru, en, cn };
export const dict = (l: Locale): Dict => dicts[l];
