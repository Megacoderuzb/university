export const LOCALES = ['uz', 'ru', 'en', 'cn'] as const;
export type Locale = (typeof LOCALES)[number];
export const isLocale = (s: string): s is Locale => (LOCALES as readonly string[]).includes(s);
export const HTML_LANG: Record<Locale, string> = { uz: 'uz', ru: 'ru', en: 'en', cn: 'zh-CN' };
export const LOCALE_NAME: Record<Locale, string> = { uz: 'Özbekça', ru: 'Русский', en: 'English', cn: '中文' };

/** Rektorga murojaat boti */
export const RECTOR_BOT = 'https://t.me/rektorga_xabar_bot';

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

/** Joriy yildagi sana yilsiz: 3-dekabr */
export function shortDate(l: Locale, iso: string): string {
  const year = (x: Date) => new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Tashkent' }).format(x), d = new Date(iso);
  if (year(d) !== year(new Date())) return date(l, iso);
  if (l !== 'uz') return new Intl.DateTimeFormat(HTML_LANG[l], { day: 'numeric', month: 'long', timeZone: 'Asia/Tashkent' }).format(d);
  const { day, month } = dayTime(l, iso);
  return `${day}-${month}`;
}
/** Taqvim uchun kun, oy va soat alohida, Toshkent vaqtida */
export function dayTime(l: Locale, iso: string): { day: string; month: string; time: string } {
  const part = (loc: string, o: Intl.DateTimeFormatOptions, type: string) => new Intl.DateTimeFormat(loc, { ...o, timeZone: 'Asia/Tashkent' }).formatToParts(new Date(iso)).find((x) => x.type === type)!.value;
  const n = Number(part('en', { month: 'numeric' }, 'month'));
  return {
    day: part('en', { day: 'numeric' }, 'day'),
    month: l === 'uz' ? UZ_MONTHS[n - 1]! : l === 'cn' ? `${n}月` : part(HTML_LANG[l], { day: 'numeric', month: 'long' }, 'month'),
    time: new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' }).format(new Date(iso)),
  };
}

/** Son bilan kelgan so'zning mos shakli: ruscha uch xil, inglizcha ikki xil, boshqalarida bitta */
export function plural(l: Locale, n: number, forms: string[]): string {
  const k = new Intl.PluralRules(HTML_LANG[l]).select(n);
  return forms[k === 'one' ? 0 : k === 'few' ? 1 : forms.length - 1]!;
}

const uz = {
  uni: 'Özbekiston davlat jahon tillari universiteti', short: 'ÖzDJTU',
  menu: 'Menyu', close: 'Yopiş', search: 'Qidiruv', searchPh: 'Hujjat, dastur, kafedra yoki ism', find: 'Topiş', nothing: 'Hech narsa topilmadi. Boşqa söz bilan qidirib köring.', minChars: 'Kamida ikkita harf yozing.',
  skip: 'Asosiy matnga ötiş', news: 'Yangiliklar', events: 'Tadbirlar', announcements: 'E’lonlar', allNews: 'Barça yangiliklar', allAnn: 'Barça e’lonlar', more: 'Boşqa xabarlar', noPosts: 'Hozirça xabar yöq.',
  contact: 'Aloqa', appeal: 'Murojaat yuboriş', appealNav: 'Murojaat', bot: 'Rektorga Telegram’da yoziş', home: 'Boş sahifa', hotline: 'Işonç telefoni', ext: 'içki raqam',
  programsIn: 'dastur', admission: 'Qabul 2026/2027',
  byTongue: 'Qaysi tilni qaysi şaklda öqiş mumkin', byTongueHint: 'Qatorni tanlang: dasturlar, hujjatlari va kafedralar oçiladi.', otherFields: 'Boşqa yönalişlar', openAll: 'Hammasini oçiş', closeAll: 'Hammasini yopiş', onAdmission: 'Qabul haqida', standardDoc: 'Malaka talabi', planDoc: 'Öquv reja', tracks: ['ta yönaliş'], taughtBy: 'Qayerda öqitiladi',
  tongue: { en: 'ingliz tili', ru: 'rus tili', de: 'nemis tili', fr: 'fransuz tili', ar: 'arab tili', zh: 'xitoy tili', es: 'ispan tili', ja: 'yapon tili', ko: 'koreys tili', it: 'italyan tili', tr: 'turk tili' },
  programs: 'Ta’lim dasturlari', bachelor: 'Bakalavriat', master: 'Magistratura', day: 'kunduzgi', evening: 'keçki', external: 'sirtqi', all: 'Hammasi', level: 'Bosqiç', form: 'Ta’lim şakli', language: 'Til', noPrograms: 'Bu şartlarga mos dastur yöq.',
  faculties: 'Fakultetlar', facultiesAll: 'Fakultetlar va kafedralar', chairs: 'Kafedralar', chair: 'Kafedra', faculty: 'Fakultet', staffT: 'Professor-öqituvçilar va xodimlar', staffPh: 'Ism yoki familiya', leaders: 'Rahbariyat', people: 'Xodimlar', email: 'Elektron poçta', positions: 'Lavozimlari',
  about: 'Universitet haqida', aboutText: 'Universitet 1949-yilda Toşkent çet tillari pedagogika instituti sifatida taşkil topgan. 1992-yilda u Respublika rus tili va adabiyoti instituti bilan birlaşib, hozirgi nomini oldi.', motto: 'Dunyo tillari bir dargohda', facts: { students: 'talaba', partners: 'xorijiy hamkor OTM', chairs: 'kafedra', staff: 'akademik xodim' },
  svcLead: 'Kerakli tizimga bir bosişda kiring.', svcHint: { student: 'Dars jadvali, baholar va davomat', hemis: 'Öquv jarayonini boşqariş', kpi: 'Faoliyat körsatkiçlari', mail: 'Xizmat yozişmalari', career: 'Iş va amaliyot', journal: 'Maqolalar va naşrlar' } as Record<string, string>,
  life: 'Universitet hayoti', pickTongue: 'Qaysi tilni örganasiz?', soon: 'Yaqin kunlarda', since: '{year}-yildan buyon', sinceText: 'Til mutaxassislari, tarjimonlar, jurnalistlar va pedagoglar tayyorlaymiz.', look: 'Köriniş', count: { langs: ['ta til'], programs: ['ta ta’lim dasturi'], students: ['nafar talaba'] },
  quick: { admission: 'Yönalişlar, imtihon, kvota va tölov', student: 'Dars jadvali, baholar, davomat', intl: 'Qabul şartlari, viza, qöşma dasturlar', rector: 'Rektorga murojaat', rectorHint: 'Sayt yoki Telegram orqali' },
  services: 'Elektron xizmatlar', svc: { hemis: 'Xodimlar uçun HEMIS', student: 'Talaba kabineti', kpi: 'Xodimlar KPI tizimi', mail: 'Korporativ poçta', career: 'Karyera markazi', journal: 'Ilmiy jurnal' } as Record<string, string>,
  sdg: 'Barqaror rivojlaniş maqsadlari', documents: 'Hujjatlar', subpages: 'Bölim sahifalari', open: 'Oçiş', download: 'Yuklab oliş', updated: 'Yangilangan', empty: 'Bu sahifada hozirça ma\'lumot yöq.', untranslated: 'Bu matnning tarjimasi yöq, özbekça nusxasi körsatilmoqda.',
  page: 'sahifa', prev: 'Oldingi', next: 'Keyingi', notFound: 'Bunday sahifa yöq', notFoundText: 'Manzil özgargan bölişi mumkin. Qidiruvdan foydalaning yoki boş sahifaga qayting.', error: 'Sahifani oçib bölmadi', errorText: 'Birozdan söng qayta urinib köring.', retry: 'Qayta uriniş',
  address: 'Manzil', phone: 'Telefon', map: 'Xaritada oçiş', buildings: 'Öquv binolari', emails: 'Poçta manzillari', state: 'Davlat ramzlari', flag: 'Bayroq', emblem: 'Gerb', anthem: 'Madhiya', privacy: 'Maxfiylik siyosati', social: 'Ijtimoiy tarmoqlar', rights: 'Materiallardan foydalanganda uzswlu.uz manbasini körsating.',
  official: 'Rasmiy veb-sayt', forIntl: 'Xorijiy talabalarga', qsText: 'QS World University Rankings by Subject 2026', linguistics: 'Lingvistika', modernLangs: 'Zamonaviy tillar', openData: 'Oçiq ma’lumotlar', openDataText: 'Universitet faoliyatiga oid oçiq ma’lumotlar bir joyda. Bunday ma’lumotlarni joylaştiriş talablari Özbekiston Respublikasi Prezidentining 2021-yil 16-iyundagi PF-6247-son Farmoni va “Davlat hokimiyati va boşqaruvi organlari faoliyatining oçiqligi töğrisida”gi Qonunda belgilangan.', basis: 'Huquqiy asos', siteMap: 'Sayt xaritasi', otherPages: 'Boşqa sahifalar', useful: 'Foydali havolalar', govPortal: 'Hukumat portali', myGov: 'Yagona interaktiv davlat xizmatlari portali', ministry: 'Oliy ta’lim, fan va innovatsiyalar vazirligi', lex: 'Qonunçilik ma’lumotlari milliy bazasi', dataGov: 'Oçiq ma’lumotlar portali', share: 'Ulaşiş', copyLink: 'Havolani nusxalaş', copied: 'Nusxalandi', print: 'Çop etiş',
  readMore: 'Davomini öqiş', readLess: 'Yiğiş', onPage: 'Şu sahifada', findDoc: 'Hujjat nomi böyiça qidiriş', findName: 'Ism böyiça qidiriş', hours: 'Qabul vaqti', callUnit: 'Bölimlarga {phone} raqami orqali boğlanasiz. Qöngiroq ulangaç, bölimning içki raqamini tering.', otherUnits: 'Boşqa bölimlar', findUnit: 'Fakultet yoki kafedra nomi', aboutFaculty: 'Fakultet haqida', aboutChair: 'Kafedra haqida', allFaculties: 'Barça fakultetlar', mates: 'Hamkasblari', allMates: 'Kafedraning barça xodimlari', otherStaff: 'Boşqa xodimlar',
  inside: { docs: ['ta hujjat'], pages: ['ta sahifa'], people: ['nafar xodim'] },
  units: { faculties: ['ta fakultet'], chairs: ['ta kafedra'] },
  posts: { Professor: 'Professorlar', Dotsent: 'Dotsentlar', 'Katta öqituvçi': 'Katta öqituvçilar', Assistent: 'Assistentlar', 'Stajer-öqituvçi': 'Stajör-öqituvçilar' } as Record<string, string>,
  post: {} as Record<string, string>,
  sdgText: 'BMTning 17 maqsadi böyiça universitetda qilinayotgan işlar va hisobotlar.', findPage: 'Sahifa nomi', data: { rule: 'Boşqaruv va hujjatlar', money: 'Moliya', study: 'Tölov va grantlar', work: 'Iş va şaffoflik' },
  pagesT: 'Sahifalar', allPrograms: 'Barça dasturlar', nothingFor: '“{q}” böyiça hech narsa topilmadi', tryThis: 'Sözni qisqartirib yoki boşqaça yozib köring.', often: 'Köp qidiriladigan bölimlar', whoTo: 'Kerakli bölim va xodimni topiş', photos: 'Suratlar', when: 'Sana', time: 'Vaqti', links: 'Havolalar', committee: 'Qabul komissiyasi', dialExt: 'Ulangaç, içki raqamni tering:', tgChannel: 'Telegram kanal', registerAt: 'Röyxatdan ötiş: {site}', byTongueLink: 'Tillar böyiça köriş',
  steps: {
    choose: ['Yönalişni tanlang', 'Har bir yönaliş uçun ikkita fan va qabul kvotasi belgilangan.'],
    exam: ['Imtihonga tayyorlaning', 'Jurnalistika hamda axborot xizmati yönalişlarida kasbiy (ijodiy) imtihon bor, qolganlarida test topşiriladi.'],
    pay: ['Tölov va grantlarni köring', 'Kontrakt miqdorlari va ta’lim grantlari soni hujjatlarda berilgan.'],
    register: ['Onlayn röyxatdan öting'],
    program: ['Dastur tanlang', 'Bakalavriat, magistratura, doktorantura va qöşma dasturlar.'],
    apply: ['Hujjat topşiring', 'Öqitiş tilini kamida B1 darajasida bilişni tasdiqlovçi sertifikat kerak.'],
    visa: ['Vizani rasmiylaştiring', 'Universitet çet el fuqarolari uçun 15 kundan bir yilgaça viza rasmiylaştiradi.'],
    arrive: ['Toşkentga keling', 'Universitet hududi, şahar, til markazi va yozgi lager haqida.'],
  } as Record<'choose' | 'exam' | 'pay' | 'register' | 'program' | 'apply' | 'visa' | 'arrive', string[]>,
  a11y: 'Maxsus imkoniyatlar', textSize: 'Matn ölçami', contrast: 'Yuqori kontrast', noImages: 'Rasmlarsiz', reset: 'Asliga qaytariş', readAloud: 'Ovoz çiqarib öqiş', start: 'Öqişni boşlaş', stop: 'Töxtatiş',
  pause: 'Pauza', resume: 'Davom ettiriş', speed: 'Tezlik', slow: 'Sekin', normal: 'Oddiy', fast: 'Tez', reading: 'Matn öqilmoqda', paused: 'Öqiş pauzada', stopped: 'Öqiş töxtatildi', finished: 'Matn öqib böldi', noVoice: 'Bu brauzerda özbekça ovoz yöq. Microsoft Edge brauzerida oçib köring.', voiceError: 'Ovozni işga tuşirib bölmadi. Qayta urinib köring yoki Microsoft Edge brauzerida oçing.',
};
export type Dict = typeof uz;
/** Lavozim bazada o'zbekcha turadi */
export const position = (d: Dict, name: string) => d.post[name] ?? name;

const ru: Dict = {
  uni: 'Узбекистанский государственный университет мировых языков', short: 'УзГУМЯ',
  menu: 'Меню', close: 'Закрыть', search: 'Поиск', searchPh: 'Документ, программа, кафедра или имя', find: 'Найти', nothing: 'Ничего не найдено. Попробуйте другое слово.', minChars: 'Введите не менее двух букв.',
  skip: 'Перейти к содержанию', news: 'Новости', events: 'Мероприятия', announcements: 'Объявления', allNews: 'Все новости', allAnn: 'Все объявления', more: 'Другие материалы', noPosts: 'Пока материалов нет.',
  contact: 'Контакты', appeal: 'Подать обращение', appealNav: 'Обращение', bot: 'Написать ректору в Telegram', home: 'Главная', hotline: 'Телефон доверия', ext: 'внутр.',
  programsIn: 'программ', admission: 'Приём 2026/2027',
  byTongue: 'Какой язык и в какой форме можно изучать', byTongueHint: 'Выберите строку, чтобы увидеть программы, документы и кафедры.', otherFields: 'Другие направления', openAll: 'Раскрыть все', closeAll: 'Свернуть все', onAdmission: 'О поступлении', standardDoc: 'Квалификационные требования', planDoc: 'Учебный план', tracks: ['программа', 'программы', 'программ'], taughtBy: 'Где преподают',
  tongue: { en: 'английский язык', ru: 'русский язык', de: 'немецкий язык', fr: 'французский язык', ar: 'арабский язык', zh: 'китайский язык', es: 'испанский язык', ja: 'японский язык', ko: 'корейский язык', it: 'итальянский язык', tr: 'турецкий язык' },
  programs: 'Программы обучения', bachelor: 'Бакалавриат', master: 'Магистратура', day: 'дневная', evening: 'вечерняя', external: 'заочная', all: 'Все', level: 'Ступень', form: 'Форма обучения', language: 'Язык', noPrograms: 'Нет программ с такими условиями.',
  faculties: 'Факультеты', facultiesAll: 'Факультеты и кафедры', chairs: 'Кафедры', chair: 'Кафедра', faculty: 'Факультет', staffT: 'Преподаватели и сотрудники', staffPh: 'Имя или фамилия', leaders: 'Руководство', people: 'Сотрудники', email: 'Электронная почта', positions: 'Должности',
  about: 'Об университете', aboutText: 'Университет основан в 1949 году как Ташкентский педагогический институт иностранных языков. В 1992 году он объединился с Республиканским институтом русского языка и литературы и получил нынешнее название.', motto: 'Языки мира в\u00a0одном университете', facts: { students: 'студентов', partners: 'зарубежных вузов-партнёров', chairs: 'кафедр', staff: 'научно-педагогических сотрудников' },
  svcLead: 'Вход в нужную систему в один клик.', svcHint: { student: 'Расписание, оценки и посещаемость', hemis: 'Управление учебным процессом', kpi: 'Показатели деятельности', mail: 'Служебная переписка', career: 'Работа и практика', journal: 'Статьи и публикации' },
  life: 'Жизнь университета', pickTongue: 'Какой язык вы выберете?', soon: 'Ближайшие события', since: 'С {year} года', sinceText: 'Готовим лингвистов, переводчиков, журналистов и педагогов.', look: 'Вид', count: { langs: ['язык', 'языка', 'языков'], programs: ['программа обучения', 'программы обучения', 'программ обучения'], students: ['студент', 'студента', 'студентов'] },
  quick: { admission: 'Направления, экзамены, квоты и оплата', student: 'Расписание, оценки, посещаемость', intl: 'Условия приёма, виза, совместные программы', rector: 'Обращение к ректору', rectorHint: 'На сайте или в Telegram' },
  services: 'Электронные сервисы', svc: { hemis: 'HEMIS для сотрудников', student: 'Кабинет студента', kpi: 'Система KPI сотрудников', mail: 'Корпоративная почта', career: 'Центр карьеры', journal: 'Научный журнал' },
  sdg: 'Цели устойчивого развития', documents: 'Документы', subpages: 'Страницы раздела', open: 'Открыть', download: 'Скачать', updated: 'Обновлено', empty: 'На этой странице пока нет информации.', untranslated: 'Перевода этого текста нет, показана узбекская версия.',
  page: 'страница', prev: 'Назад', next: 'Далее', notFound: 'Такой страницы нет', notFoundText: 'Возможно, адрес изменился. Воспользуйтесь поиском или вернитесь на главную.', error: 'Не удалось открыть страницу', errorText: 'Попробуйте ещё раз чуть позже.', retry: 'Повторить',
  address: 'Адрес', phone: 'Телефон', map: 'Открыть на карте', buildings: 'Учебные корпуса', emails: 'Адреса почты', state: 'Государственные символы', flag: 'Флаг', emblem: 'Герб', anthem: 'Гимн', privacy: 'Политика конфиденциальности', social: 'Социальные сети', rights: 'При использовании материалов указывайте источник uzswlu.uz.',
  official: 'Официальный сайт', forIntl: 'Иностранным студентам', qsText: 'QS World University Rankings by Subject 2026', linguistics: 'Лингвистика', modernLangs: 'Современные языки', openData: 'Открытые данные', openDataText: 'Открытые данные о деятельности университета в одном месте. Требования к размещению таких данных установлены Указом Президента Республики Узбекистан № УП-6247 от 16 июня 2021 года и Законом «Об открытости деятельности органов государственной власти и управления».', basis: 'Правовая основа', siteMap: 'Карта сайта', otherPages: 'Другие страницы', useful: 'Полезные ссылки', govPortal: 'Правительственный портал', myGov: 'Единый портал интерактивных государственных услуг', ministry: 'Министерство высшего образования, науки и инноваций', lex: 'Национальная база данных законодательства', dataGov: 'Портал открытых данных', share: 'Поделиться', copyLink: 'Скопировать ссылку', copied: 'Скопировано', print: 'Печать',
  readMore: 'Читать дальше', readLess: 'Свернуть', onPage: 'На этой странице', findDoc: 'Поиск по названию документа', findName: 'Поиск по имени', hours: 'Часы приёма', callUnit: 'Позвоните по номеру {phone} и после соединения наберите внутренний номер отдела.', otherUnits: 'Другие отделы', findUnit: 'Название факультета или кафедры', aboutFaculty: 'О факультете', aboutChair: 'О кафедре', allFaculties: 'Все факультеты', mates: 'Коллеги', allMates: 'Все сотрудники кафедры', otherStaff: 'Другие сотрудники',
  inside: { docs: ['документ', 'документа', 'документов'], pages: ['страница', 'страницы', 'страниц'], people: ['сотрудник', 'сотрудника', 'сотрудников'] },
  units: { faculties: ['факультет', 'факультета', 'факультетов'], chairs: ['кафедра', 'кафедры', 'кафедр'] },
  posts: { Professor: 'Профессора', Dotsent: 'Доценты', 'Katta öqituvçi': 'Старшие преподаватели', Assistent: 'Ассистенты', 'Stajer-öqituvçi': 'Преподаватели-стажёры' },
  post: { 'Kafedra mudiri': 'Заведующий кафедрой', Professor: 'Профессор', Dotsent: 'Доцент', 'Katta öqituvçi': 'Старший преподаватель', Assistent: 'Ассистент', 'Stajer-öqituvçi': 'Преподаватель-стажёр', Uslubçi: 'Методист', Tyutor: 'Тьютор', Dekan: 'Декан', 'Dekan muovini': 'Заместитель декана', 'Yoşlar bilan işlaş böyiça dekan örinbosari': 'Заместитель декана по работе с молодёжью' },
  sdgText: 'Работа и отчёты университета по 17 целям ООН.', findPage: 'Название страницы', data: { rule: 'Управление и документы', money: 'Финансы', study: 'Оплата и гранты', work: 'Работа и прозрачность' },
  pagesT: 'Страницы', allPrograms: 'Все программы', nothingFor: 'По запросу «{q}» ничего не найдено', tryThis: 'Попробуйте сократить слово или написать его иначе.', often: 'Часто ищут', whoTo: 'Найти отдел или сотрудника', photos: 'Фотографии', when: 'Дата', time: 'Время', links: 'Ссылки', committee: 'Приёмная комиссия', dialExt: 'После соединения наберите внутренний номер:', tgChannel: 'Telegram-канал', registerAt: 'Регистрация: {site}', byTongueLink: 'Посмотреть по языкам',
  steps: {
    choose: ['Выберите направление', 'Для каждого направления установлены два предмета и квота приёма.'],
    exam: ['Подготовьтесь к экзамену', 'На журналистику и информационную службу сдают творческий экзамен, на остальные направления тест.'],
    pay: ['Узнайте об оплате и грантах', 'Суммы контрактов и число образовательных грантов указаны в документах.'],
    register: ['Зарегистрируйтесь онлайн'],
    program: ['Выберите программу', 'Бакалавриат, магистратура, докторантура и совместные программы.'],
    apply: ['Подайте документы', 'Нужен сертификат о знании языка обучения не ниже уровня B1.'],
    visa: ['Оформите визу', 'Университет оформляет визы иностранным гражданам на срок от 15 дней до одного года.'],
    arrive: ['Приезжайте в Ташкент', 'О территории университета, городе, языковом центре и летнем лагере.'],
  },
  a11y: 'Специальные возможности', textSize: 'Размер текста', contrast: 'Высокий контраст', noImages: 'Без изображений', reset: 'Сбросить', readAloud: 'Прочитать вслух', start: 'Начать чтение', stop: 'Остановить',
  pause: 'Пауза', resume: 'Продолжить', speed: 'Скорость', slow: 'Медленно', normal: 'Обычная', fast: 'Быстро', reading: 'Текст читается', paused: 'Чтение на паузе', stopped: 'Чтение остановлено', finished: 'Чтение завершено', noVoice: 'В этом браузере нет голоса для этого языка. Попробуйте открыть сайт в Microsoft Edge.', voiceError: 'Не удалось включить голос. Попробуйте ещё раз или откройте сайт в Microsoft Edge.',
};
const en: Dict = {
  uni: 'Uzbekistan State World Languages University', short: 'UzSWLU',
  menu: 'Menu', close: 'Close', search: 'Search', searchPh: 'Document, program, department or name', find: 'Search', nothing: 'Nothing found. Try another word.', minChars: 'Type at least two letters.',
  skip: 'Skip to content', news: 'News', events: 'Events', announcements: 'Announcements', allNews: 'All news', allAnn: 'All announcements', more: 'More stories', noPosts: 'Nothing here yet.',
  contact: 'Contact', appeal: 'Send an appeal', appealNav: 'Send an appeal', bot: 'Message the rector on Telegram', home: 'Home', hotline: 'Hotline', ext: 'ext.',
  programsIn: 'programs', admission: 'Admission 2026/2027',
  byTongue: 'Which language, and how you can study it', byTongueHint: 'Choose a row to see its programs, documents and departments.', otherFields: 'Other fields', openAll: 'Open all', closeAll: 'Close all', onAdmission: 'About admission', standardDoc: 'Qualification requirements', planDoc: 'Curriculum', tracks: ['program', 'programs'], taughtBy: 'Taught by',
  tongue: { en: 'English', ru: 'Russian', de: 'German', fr: 'French', ar: 'Arabic', zh: 'Chinese', es: 'Spanish', ja: 'Japanese', ko: 'Korean', it: 'Italian', tr: 'Turkish' },
  programs: 'Degree programs', bachelor: 'Bachelor’s', master: 'Master’s', day: 'full-time', evening: 'evening', external: 'part-time', all: 'All', level: 'Level', form: 'Study mode', language: 'Language', noPrograms: 'No programs match these filters.',
  faculties: 'Faculties', facultiesAll: 'Faculties and departments', chairs: 'Departments', chair: 'Department', faculty: 'Faculty', staffT: 'Academic and administrative staff', staffPh: 'First or last name', leaders: 'Leadership', people: 'Staff', email: 'Email', positions: 'Positions',
  about: 'About the university', aboutText: 'The university was founded in 1949 as the Tashkent Pedagogical Institute of Foreign Languages. In 1992 it merged with the Republican Institute of Russian Language and Literature and took its present name.', motto: 'The world’s languages in\u00a0one university', facts: { students: 'students', partners: 'partner universities abroad', chairs: 'departments', staff: 'academic staff' },
  svcLead: 'Open the system you need in one click.', svcHint: { student: 'Timetable, grades and attendance', hemis: 'Managing the study process', kpi: 'Performance indicators', mail: 'Work correspondence', career: 'Jobs and internships', journal: 'Articles and publications' },
  life: 'University life', pickTongue: 'Which language will you learn?', soon: 'Coming up', since: 'Since {year}', sinceText: 'We educate linguists, translators, journalists and teachers.', look: 'Display', count: { langs: ['language', 'languages'], programs: ['degree program', 'degree programs'], students: ['student', 'students'] },
  quick: { admission: 'Programs, exams, quotas and fees', student: 'Timetable, grades, attendance', intl: 'Entry requirements, visas, joint programs', rector: 'Message the rector', rectorHint: 'On the website or Telegram' },
  services: 'Online services', svc: { hemis: 'HEMIS for staff', student: 'Student portal', kpi: 'Staff KPI system', mail: 'Corporate email', career: 'Career center', journal: 'Academic journal' },
  sdg: 'Sustainable Development Goals', documents: 'Documents', subpages: 'Pages in this section', open: 'Open', download: 'Download', updated: 'Updated', empty: 'There is no information on this page yet.', untranslated: 'This text has not been translated, so the Uzbek version is shown.',
  page: 'page', prev: 'Previous', next: 'Next', notFound: 'This page does not exist', notFoundText: 'The address may have changed. Use search or go back to the home page.', error: 'The page could not be opened', errorText: 'Please try again in a moment.', retry: 'Try again',
  address: 'Address', phone: 'Phone', map: 'Open in maps', buildings: 'Buildings', emails: 'Email addresses', state: 'State symbols', flag: 'Flag', emblem: 'Emblem', anthem: 'Anthem', privacy: 'Privacy policy', social: 'Social media', rights: 'Please credit uzswlu.uz when using these materials.',
  official: 'Official website', forIntl: 'For international students', qsText: 'QS World University Rankings by Subject 2026', linguistics: 'Linguistics', modernLangs: 'Modern Languages', openData: 'Open data', openDataText: 'Open data on the university’s work in one place. The requirements for such data are set by Presidential Decree No. UP-6247 of 16 June 2021 and the Law on the Openness of Activities of State Authorities and Administration.', basis: 'Legal basis', siteMap: 'Site map', otherPages: 'Other pages', useful: 'Useful links', govPortal: 'Government portal', myGov: 'Single portal of interactive public services', ministry: 'Ministry of Higher Education, Science and Innovation', lex: 'National legislation database', dataGov: 'Open data portal', share: 'Share', copyLink: 'Copy link', copied: 'Copied', print: 'Print',
  readMore: 'Read more', readLess: 'Show less', onPage: 'On this page', findDoc: 'Search by document name', findName: 'Search by name', hours: 'Office hours', callUnit: 'Call {phone} and dial the extension of the department once connected.', otherUnits: 'Other departments', findUnit: 'Faculty or department name', aboutFaculty: 'About the faculty', aboutChair: 'About the department', allFaculties: 'All faculties', mates: 'Colleagues', allMates: 'All department staff', otherStaff: 'Other staff',
  inside: { docs: ['document', 'documents'], pages: ['page', 'pages'], people: ['staff member', 'staff members'] },
  units: { faculties: ['faculty', 'faculties'], chairs: ['department', 'departments'] },
  posts: { Professor: 'Professors', Dotsent: 'Associate professors', 'Katta öqituvçi': 'Senior lecturers', Assistent: 'Assistant lecturers', 'Stajer-öqituvçi': 'Trainee lecturers' },
  post: { 'Kafedra mudiri': 'Head of department', Professor: 'Professor', Dotsent: 'Associate professor', 'Katta öqituvçi': 'Senior lecturer', Assistent: 'Assistant lecturer', 'Stajer-öqituvçi': 'Trainee lecturer', Uslubçi: 'Methodologist', Tyutor: 'Tutor', Dekan: 'Dean', 'Dekan muovini': 'Deputy dean', 'Yoşlar bilan işlaş böyiça dekan örinbosari': 'Deputy dean for youth affairs' },
  sdgText: 'The university’s work and reports on the 17 UN goals.', findPage: 'Page name', data: { rule: 'Governance and documents', money: 'Finance', study: 'Tuition and grants', work: 'Jobs and transparency' },
  pagesT: 'Pages', allPrograms: 'All programs', nothingFor: 'Nothing found for “{q}”', tryThis: 'Try a shorter word or a different spelling.', often: 'Popular sections', whoTo: 'Find an office or a person', photos: 'Photos', when: 'Date', time: 'Time', links: 'Links', committee: 'Admissions office', dialExt: 'Once connected, dial the extension:', tgChannel: 'Telegram channel', registerAt: 'Register at {site}', byTongueLink: 'View by language',
  steps: {
    choose: ['Choose your program', 'Each program has two entrance subjects and an admission quota.'],
    exam: ['Prepare for the exam', 'Journalism and information service programs require a creative exam, the others a test.'],
    pay: ['Check fees and grants', 'Tuition fees and the number of education grants are listed in the documents.'],
    register: ['Register online'],
    program: ['Choose a program', 'Bachelor’s, master’s, doctoral and joint programs.'],
    apply: ['Submit your documents', 'You need a certificate showing at least B1 level in the language of instruction.'],
    visa: ['Arrange your visa', 'The university arranges visas for foreign citizens for periods from 15 days to one year.'],
    arrive: ['Come to Tashkent', 'About the campus, the city, the language center and the summer camp.'],
  },
  a11y: 'Accessibility', textSize: 'Text size', contrast: 'High contrast', noImages: 'Hide images', reset: 'Reset', readAloud: 'Read aloud', start: 'Start reading', stop: 'Stop',
  pause: 'Pause', resume: 'Resume', speed: 'Speed', slow: 'Slow', normal: 'Normal', fast: 'Fast', reading: 'Reading aloud', paused: 'Reading paused', stopped: 'Reading stopped', finished: 'Finished reading', noVoice: 'This browser has no voice for this language. Try opening the site in Microsoft Edge.', voiceError: 'The voice could not start. Try again or open the site in Microsoft Edge.',
};
const cn: Dict = {
  uni: '乌兹别克斯坦国立世界语言大学', short: 'UzSWLU',
  menu: '菜单', close: '关闭', search: '搜索', searchPh: '文件、专业或姓名', find: '搜索', nothing: '未找到结果，请换一个关键词。', minChars: '请至少输入两个字符。',
  skip: '跳到正文', news: '新闻', events: '活动', announcements: '公告', allNews: '全部新闻', allAnn: '全部公告', more: '更多内容', noPosts: '暂无内容。',
  contact: '联系我们', appeal: '提交诉求', appealNav: '提交诉求', bot: '通过 Telegram 致信校长', home: '首页', hotline: '热线电话', ext: '分机',
  programsIn: '个专业', admission: '2026/2027 招生',
  byTongue: '各语种的学习形式', byTongueHint: '点击任意一行，查看专业、文件和教研室。', otherFields: '其他专业', openAll: '全部展开', closeAll: '全部收起', onAdmission: '招生信息', standardDoc: '培养标准', planDoc: '教学计划', tracks: ['个专业'], taughtBy: '授课单位',
  tongue: { en: '英语', ru: '俄语', de: '德语', fr: '法语', ar: '阿拉伯语', zh: '中文', es: '西班牙语', ja: '日语', ko: '韩语', it: '意大利语', tr: '土耳其语' },
  programs: '专业设置', bachelor: '本科', master: '硕士', day: '全日制', evening: '夜校', external: '函授', all: '全部', level: '层次', form: '学习形式', language: '语言', noPrograms: '没有符合条件的专业。',
  faculties: '学院', facultiesAll: '学院与教研室', chairs: '教研室', chair: '教研室', faculty: '学院', staffT: '教职工', staffPh: '姓名', leaders: '领导', people: '教职工', email: '电子邮箱', positions: '职务',
  about: '关于大学', aboutText: '大学成立于1949年，前身为塔什干外语师范学院。1992年与共和国俄罗斯语言文学学院合并，更为现名。', motto: '汇聚世界语言的学府', facts: { students: '名学生', partners: '所海外合作院校', chairs: '个教研室', staff: '名教学科研人员' },
  svcLead: '一键进入所需系统。', svcHint: { student: '课程表、成绩与考勤', hemis: '教学过程管理', kpi: '工作绩效指标', mail: '工作邮件往来', career: '就业与实习', journal: '论文与出版物' },
  life: '校园生活', pickTongue: '你想学习哪门语言？', soon: '近期活动', since: '始于{year}年', sinceText: '培养语言学家、翻译、记者和教师。', look: '显示', count: { langs: ['种语言'], programs: ['个专业'], students: ['名学生'] },
  quick: { admission: '专业、考试、招生名额与学费', student: '课程表、成绩与考勤', intl: '报考条件、签证、联合项目', rector: '致信校长', rectorHint: '通过网站或 Telegram' },
  services: '在线服务', svc: { hemis: 'HEMIS（教职工）', student: '学生门户', kpi: '教职工 KPI 系统', mail: '校园邮箱', career: '就业中心', journal: '学术期刊' },
  sdg: '可持续发展目标', documents: '文件', subpages: '栏目页面', open: '打开', download: '下载', updated: '更新于', empty: '此页面暂无内容。', untranslated: '此文暂无译文，显示乌兹别克语版本。',
  page: '页', prev: '上一页', next: '下一页', notFound: '页面不存在', notFoundText: '地址可能已更改。请使用搜索或返回首页。', error: '无法打开页面', errorText: '请稍后再试。', retry: '重试',
  address: '地址', phone: '电话', map: '在地图中打开', buildings: '教学楼', emails: '邮箱地址', state: '国家象征', flag: '国旗', emblem: '国徽', anthem: '国歌', privacy: '隐私政策', social: '社交媒体', rights: '转载请注明来源 uzswlu.uz。',
  official: '官方网站', forIntl: '国际学生', qsText: '2026年QS世界大学学科排名', linguistics: '语言学', modernLangs: '现代语言', openData: '开放数据', openDataText: '本页汇集大学工作的公开数据。此类数据的公开要求由乌兹别克斯坦共和国总统2021年6月16日第UP-6247号令及《国家权力和管理机关活动公开法》规定。', basis: '法律依据', siteMap: '网站地图', otherPages: '其他页面', useful: '相关链接', govPortal: '政府门户网站', myGov: '国家互动服务统一门户', ministry: '高等教育、科学与创新部', lex: '国家立法数据库', dataGov: '开放数据门户', share: '分享', copyLink: '复制链接', copied: '已复制', print: '打印',
  readMore: '展开全文', readLess: '收起', onPage: '本页内容', findDoc: '按文件名称查找', findName: '按姓名查找', hours: '接待时间', callUnit: '请拨打 {phone}，接通后再拨部门分机号。', otherUnits: '其他部门', findUnit: '学院或教研室名称', aboutFaculty: '学院简介', aboutChair: '教研室简介', allFaculties: '全部学院', mates: '同事', allMates: '教研室全体人员', otherStaff: '其他人员',
  inside: { docs: ['份文件'], pages: ['个页面'], people: ['名工作人员'] },
  units: { faculties: ['个学院'], chairs: ['个教研室'] },
  posts: { Professor: '教授', Dotsent: '副教授', 'Katta öqituvçi': '高级讲师', Assistent: '助教', 'Stajer-öqituvçi': '见习教师' },
  post: { 'Kafedra mudiri': '教研室主任', Professor: '教授', Dotsent: '副教授', 'Katta öqituvçi': '高级讲师', Assistent: '助教', 'Stajer-öqituvçi': '见习教师', Uslubçi: '教学秘书', Tyutor: '辅导员', Dekan: '院长', 'Dekan muovini': '副院长', 'Yoşlar bilan işlaş böyiça dekan örinbosari': '负责青年工作的副院长' },
  sdgText: '大学围绕联合国17项目标开展的工作与报告。', findPage: '页面名称', data: { rule: '管理与文件', money: '财务', study: '学费与奖学金', work: '招聘与透明度' },
  pagesT: '页面', allPrograms: '全部专业', nothingFor: '未找到与“{q}”相关的内容', tryThis: '请缩短关键词或换一种写法。', often: '常用栏目', whoTo: '查找部门或教职工', photos: '图片', when: '日期', time: '时间', links: '链接', committee: '招生办公室', dialExt: '接通后请拨分机号：', tgChannel: 'Telegram 频道', registerAt: '注册网站：{site}', byTongueLink: '按语种查看',
  steps: {
    choose: ['选择专业', '每个专业均规定了两门考试科目和招生名额。'],
    exam: ['准备考试', '新闻学和信息服务专业须参加创意（专业）考试，其他专业参加测试。'],
    pay: ['了解学费与资助', '学费标准和国家资助名额见相关文件。'],
    register: ['在线注册'],
    program: ['选择项目', '本科、硕士、博士及联合培养项目。'],
    apply: ['提交材料', '须提供授课语言至少 B1 水平的证书。'],
    visa: ['办理签证', '学校可为外国公民办理15天至一年的签证。'],
    arrive: ['来到塔什干', '了解校园、城市、语言中心和夏令营。'],
  },
  a11y: '无障碍', textSize: '字号', contrast: '高对比度', noImages: '隐藏图片', reset: '重置', readAloud: '朗读', start: '开始朗读', stop: '停止',
  pause: '暂停', resume: '继续', speed: '语速', slow: '慢', normal: '正常', fast: '快', reading: '正在朗读', paused: '朗读已暂停', stopped: '朗读已停止', finished: '朗读完毕', noVoice: '此浏览器没有该语言的语音，请尝试使用 Microsoft Edge 打开。', voiceError: '无法启动语音，请重试或使用 Microsoft Edge 打开。',
};
const dicts: Record<Locale, Dict> = { uz, ru, en, cn };
export const dict = (l: Locale): Dict => dicts[l];
