import type { Locale } from './schema.js';

/**
 * Menyudagi xato yoki noqulay nomlar. Eski saytda «Universitet haqida» xitoychaga «Aloqa», «Oçiq eşiklar kunlari» esa
 * «Mehnat yarmarkasi» deb tarjima qilingan edi. Nom shu orada admin panelda o'zgartirilgan bo'lsa, tegilmaydi.
 */
export const PAGE_NAMES: Record<string, Partial<Record<Locale, [from: string, to: string]>>> = {
  'qabul-20262027': { uz: ['QABUL - 2026/2027', 'Qabul 2026/2027'], ru: ['ПРИЁМ 2026/2027', 'Приём 2026/2027'], en: ['ADMISSION 2026/2027', 'Admission 2026/2027'], cn: ['被高校录取', '2026/2027学年招生'] },
  magistratura: { ru: ['Mагистратура', 'Магистратура'] },
  'magistrlik-dasturlari': { en: ['Masters programs', 'Master’s programs'] },
  'phd-dasturlari': { uz: ['PHD dasturlari', 'PhD dasturlari'], ru: ['PHD программы', 'Программы PhD'] },
  'qoesma-talim-dasturlari': { en: ['Joint Educational Programs / Double Degree Programs.', 'Joint and double degree programs'] },
  'ociq-esiklar-kunlari': { en: ['Open door days', 'Open days'], cn: ['招聘会', '校园开放日'] },
  'toelov-kontrakt-miqdori': { cn: ['支付合同金额', '学费标准'] },
  'talim-grantlar-soni': { uz: ['Ta\'lim grantlar soni', 'Ta’lim grantlari soni'], en: ['The number of education grants', 'Number of education grants'], cn: ['教育奖学金数量', '国家资助名额'] },
  'xalqaro-talabalar-va-oeqituvcilar-ucun': { ru: ['Для международных студентов и учителей', 'Иностранным студентам и преподавателям'], en: ['For international students and teacher', 'For international students and teachers'] },
  saroitlar: { cn: ['环境', '学习与生活条件'] },
  'universitet-haqida': { cn: ['联系我们', '关于大学'] },
  'universitet-tarixi': { en: ['History of University', 'History of the university'] },
  'nima-ucun-bu-universitet': { uz: ['Nima uçun bu Universitet', 'Nima uçun bu universitet'], en: ['Why this University', 'Why this university'] },
  'oequv-binolari': { ru: ['Учебные Здания', 'Учебные корпуса'] },
  'mavjud-qulayliklar': { cn: ['可用设施', '校园设施'] },
  vakansiya: { uz: ['Vakansiya', 'Vakansiyalar'], ru: ['Вакансия', 'Вакансии'], en: ['Vacancy', 'Vacancies'], cn: ['空缺', '招聘信息'] },
  tuzilma: { cn: ['结构', '组织结构'] },
  boelimlar: { cn: ['部门', '职能部门'] },
  'moliyaviy-faoliyat': { cn: ['金融活动', '财务信息'] },
  'korrupsiyaga-qarshi-kurashish': { en: ['Against corruption', 'Anti-corruption'] },
  'yashil-universitet': { cn: ['Green University', '绿色大学'] },
  'video-darsliklar': { en: ['Video lesson', 'Video lessons'] },
  'konferensiya-malumotlari': { uz: ['Konferensiya ma\'lumotlari', 'Konferensiya materiallari'], ru: ['Данные конференции', 'Материалы конференций'], en: ['Conference information', 'Conference materials'], cn: ['会议信息', '会议资料'] },
  'ixtisoslashtirilgan-kengash': { ru: ['Специализированная доска', 'Специализированный совет'], en: ['Specialized board', 'Specialized council'] },
  'oliy-talimdan-keyingi-talim-institutiga-kiruvchilar-uchun-dasturlar': { en: ['Programs for those who enter the Institute of Higher Education', 'Entrance programs for postgraduate study'] },
  'doktorantlar-uyushmasi': { en: ['Association of Doctors', 'Doctoral Students’ Association'] },
  'xalqaro-aloqalar': { ru: ['Международные отношения', 'Международные связи'], cn: ['国际关系', '国际交流'] },
  'xalqaro-akkreditatsiya': { ru: ['Международная Аккредитация', 'Международная аккредитация'], en: ['International Accreditation', 'International accreditation'] },
  'yoslar-ittifoqi-boslangic-taskiloti': { uz: ['Yoşlar ittifoqi Boşlanğiç taşkiloti', 'Yoşlar ittifoqi boşlanğiç taşkiloti'], ru: ['Первичная организация Союза Молодежи', 'Первичная организация Союза молодёжи'], en: ['The primary organization of the Youth Union', 'Youth Union organization'], cn: ['青年联盟初级组织', '青年联盟基层组织'] },
  'bitiruvcilar-klubi': { en: ['Alumni Club', 'Alumni club'] },
};
