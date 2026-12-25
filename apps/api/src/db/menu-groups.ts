import type { I18n } from './schema.js';

/** Beshta bo'lim va ularning guruhlari. Har guruhdagi manzillar menyudagi tartibda. */
type Group = { key: string; title: I18n; pages: string[] };
export const MENU_GROUPS: { key: string; title: I18n; groups: Group[] }[] = [
  { key: 'university', title: { uz: 'Universitet', ru: 'Университет', en: 'University', cn: '大学' }, groups: [
    { key: 'uni-about', title: { uz: 'Biz haqimizda', ru: 'О нас', en: 'About us', cn: '学校概况' },
      pages: ['universitet-haqida', 'universitet-tarixi', 'nima-ucun-bu-universitet', 'oequv-binolari', 'mavjud-qulayliklar', 'hamkorlarimiz', 'vakansiya', 'aloqa'] },
    { key: 'uni-governance', title: { uz: 'Boşqaruv', ru: 'Управление', en: 'Governance', cn: '学校管理' },
      pages: ['rektorat', 'tuzilma', 'boelimlar', 'universitet-nizomi', 'universitet-talim-siyosati', 'meyoriy-hujjatlar', 'moliyaviy-faoliyat', 'korrupsiyaga-qarshi-kurashish', 'ochiq-malumotlar'] },
    { key: 'uni-development', title: { uz: 'Rivojlaniş', ru: 'Развитие', en: 'Development', cn: '学校发展' },
      pages: ['brm', 'yashil-universitet', 'kelajakka-qadam-markazi', 'innovatsion-yecimlar', 'universitet-va-maktablar-hamkorligi'] },
  ] },
  { key: 'applicants', title: { uz: 'Qabul', ru: 'Приём', en: 'Admissions', cn: '招生' }, groups: [
    { key: 'admission-main', title: { uz: 'Abituriyentlarga', ru: 'Абитуриентам', en: 'For applicants', cn: '报考指南' },
      pages: ['qabul-20262027', 'bakalavriat', 'magistratura', 'magistrlik-dasturlari', 'phd-dasturlari', 'qoesma-talim-dasturlari', 'ociq-esiklar-kunlari'] },
    { key: 'admission-fees', title: { uz: 'Tölov va grantlar', ru: 'Оплата и гранты', en: 'Fees and grants', cn: '学费与资助' },
      pages: ['toelov-kontrakt-miqdori', 'toelov-kontrakt-sartnomalari', 'talim-grantlar-soni'] },
    { key: 'admission-international', title: { uz: 'Xorijiy talabalarga', ru: 'Иностранным студентам', en: 'International students', cn: '国际学生' },
      pages: ['xalqaro-talabalar-va-oeqituvcilar-ucun', 'saroitlar', 'toskent-haqida'] },
  ] },
  { key: 'education', title: { uz: 'Ta’lim', ru: 'Обучение', en: 'Study', cn: '教学' }, groups: [
    { key: 'education-programs', title: { uz: 'Dastur va fakultetlar', ru: 'Программы и факультеты', en: 'Programs and faculties', cn: '专业与院系' },
      pages: ['dasturlar', 'fakultetlar-va-kafedralar', 'staff'] },
    { key: 'education-materials', title: { uz: 'Öquv materiallari', ru: 'Учебные материалы', en: 'Learning resources', cn: '教学资源' },
      pages: ['oquv-uslubiy-hujjatlar', 'video-darsliklar', 'online-translatsiya', 'axborot-resurs-markazi'] },
  ] },
  { key: 'activity', title: { uz: 'Ilm-fan', ru: 'Наука', en: 'Research', cn: '科研' }, groups: [
    { key: 'research-work', title: { uz: 'Ilmiy faoliyat', ru: 'Научная деятельность', en: 'Research activity', cn: '科研活动' },
      pages: ['ilmiy-tadqiqot-faoliyati', 'lmiy-jurnallar', 'ilmiy-tadbirlar', 'konferensiya-malumotlari'] },
    { key: 'research-councils', title: { uz: 'Kengaş va doktorantura', ru: 'Советы и докторантура', en: 'Councils and doctoral studies', cn: '学术委员会与博士教育' },
      pages: ['ilmiy-kengash', 'ixtisoslashtirilgan-kengash', 'malakaviy-imtihonlar', 'oliy-talimdan-keyingi-talim-institutiga-kiruvchilar-uchun-dasturlar', 'doktorantlar-uyushmasi'] },
    { key: 'research-international', title: { uz: 'Xalqaro hamkorlik', ru: 'Международное сотрудничество', en: 'International cooperation', cn: '国际合作' },
      pages: ['xalqaro-aloqalar', 'xalqaro-akkreditatsiya', 'oezbekiston-xitoy-ii-talim-forumi-dasturi'] },
  ] },
  { key: 'students', title: { uz: 'Talabalarga', ru: 'Студентам', en: 'Students', cn: '在校生' }, groups: [
    { key: 'students-support', title: { uz: 'Öqiş va yordam', ru: 'Учёба и поддержка', en: 'Study and support', cn: '学习与支持' },
      pages: ['talaba-kabineti', 'stipendiyalar', 'talabalarga-eslatma', 'kontingent', 'karyera-markazi', 'murojaat'] },
    { key: 'students-life', title: { uz: 'Talaba hayoti', ru: 'Студенческая жизнь', en: 'Student life', cn: '学生生活' },
      pages: ['yoslar-ittifoqi-boslangic-taskiloti', 'madaniy-marifiy-faoliyat'] },
    { key: 'students-alumni', title: { uz: 'Bitiruvçilarga', ru: 'Выпускникам', en: 'Alumni', cn: '校友' },
      pages: ['bitiruvcilar-klubi', 'universitet-bitiruvcilari-haqida', 'rektor-tabrigi'] },
  ] },
];

/** Menyudagi tayyor sahifa va xizmatlar: o'z matni yo'q, shu manzilga olib boradi */
export const MENU_LINKS: { slug: string; url: string; title: I18n }[] = [
  { slug: 'aloqa', url: '/aloqa', title: { uz: 'Aloqa', ru: 'Контакты', en: 'Contact', cn: '联系我们' } },
  { slug: 'ochiq-malumotlar', url: '/ochiq-malumotlar', title: { uz: 'Oçiq ma’lumotlar', ru: 'Открытые данные', en: 'Open data', cn: '开放数据' } },
  { slug: 'brm', url: '/brm', title: { uz: 'Barqaror rivojlaniş maqsadlari', ru: 'Цели устойчивого развития', en: 'Sustainable Development Goals', cn: '可持续发展目标' } },
  { slug: 'dasturlar', url: '/dasturlar', title: { uz: 'Ta’lim dasturlari', ru: 'Программы обучения', en: 'Degree programs', cn: '专业设置' } },
  { slug: 'talaba-kabineti', url: 'https://student.uzswlu.uz/dashboard/login', title: { uz: 'Talaba kabineti', ru: 'Кабинет студента', en: 'Student portal', cn: '学生门户' } },
  { slug: 'murojaat', url: '/murojaat', title: { uz: 'Murojaat yuboriş', ru: 'Подать обращение', en: 'Send an appeal', cn: '提交诉求' } },
];
