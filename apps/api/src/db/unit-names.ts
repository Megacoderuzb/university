import type { I18n, Locale } from './schema.js';

/** Fakultet va kafedralarning tuzatilgan nomlari: [eskisi, yangisi]. Admin panelda o'zgartirilgan nomga tegilmaydi. Eskisi bo'sh bo'lsa, tarjima yo'q edi. */
export const UNIT_NAMES: Record<string, Partial<Record<Locale, [from: string, to: string]>>> = {
  // Fakultetlar: «первого английского языка» birinchi ingliz tili degani edi
  'ingliz-filologiyasi-fakulteti': { en: ['English Philology Faculty', 'Faculty of English Philology'] },
  'ingliz-tili-birinchi-fakulteti': { ru: ['Факультет первого английского языка', 'Факультет английского языка №1'], en: ['The First English Faculty', 'Faculty of English Language No. 1'] },
  'ingliz-tili-ikkinchi-fakulteti': { ru: ['Факультет второго английского языка', 'Факультет английского языка №2'], en: ['The Second English Faculty', 'Faculty of English Language No. 2'] },
  'ingliz-tili-uchinchi-fakulteti': { ru: ['Факультет третьего английского языка', 'Факультет английского языка №3'], en: ['The Third English Faculty', 'Faculty of English Language No. 3'] },
  'rus-filologiyasi-fakulteti': { en: ['Russian Philology Faculty', 'Faculty of Russian Philology'] },
  'roman-german-filologiyasi-fakulteti': { en: ['Romano-Germanic Philology Faculty', 'Faculty of Romano-Germanic Philology'] },
  'sarq-filologiyasi-fakulteti': { en: ['Oriental Philology Faculty', 'Faculty of Oriental Philology'] },
  'xalqaro-jurnalistika-fakulteti': { en: ['International Journalism Faculty', 'Faculty of International Journalism'] },
  'tarjimonlik-fakulteti': { en: ['Translation Faculty', 'Faculty of Translation'] },
  'angren-fakulteti': { en: ['Angren Faculty', 'Faculty in Angren'] },
  // Kafedralar
  'ingliz-tili-funksional-leksika-kafedrasi': { en: ['Department of English functional lexicon', 'Department of English Functional Lexis'] },
  'ingliz-tili-amaliy-aspektlari-kafedrasi': { en: ['Department of applied aspects of English language', 'Department of Applied Aspects of the English Language'] },
  'ingliz-tilini-oqitish-metodikasi-va-talim-texnologiyalari-kafedrasi': { en: ['Department of English language teaching methodology and educational technologies', 'Department of English Language Teaching Methodology and Educational Technologies'] },
  'ingliz-tili-nazariy-fanlar-kafedrasi': { ru: ['Кафедра теоретических наук английского языка', 'Кафедра теоретических дисциплин английского языка'], en: ['Department of theoretical sciences of English', 'Department of Theoretical English Studies'] },
  'ingliz-tilini-oqitish-metodikasi-1-kafedrasi': { ru: ['Кафедра методики обучения английского языка №1', 'Кафедра методики преподавания английского языка №1'], en: ['Teaching English methodology department №1', 'Department of English Language Teaching Methodology No. 1'] },
  'ingliz-tilini-oqitish-metodikasi-2-kafedrasi': { en: ['Department of English language teaching methodology №2', 'Department of English Language Teaching Methodology No. 2'] },
  'ingliz-tilini-oqitish-metodikasi-3-kafedrasi': { ru: ['Кафедра методики обучения английского языка №3', 'Кафедра методики преподавания английского языка №3'] },
  'ingliz-tili-amaliy-fanlar-1-kafedrasi': { en: ['Department of English Applied Disciplines №1', 'Department of Applied English Disciplines No. 1'] },
  'ingliz-tili-amaliy-fanlar-2-kafedrasi': { ru: ['Кафедра прикладных наук английского языка №2', 'Кафедра прикладных дисциплин английского языка №2'], en: ['Department of Applied Sciences of English language №2', 'Department of Applied English Disciplines No. 2'] },
  'ingliz-tili-amaliy-fanlar-3-kafedrasi': { ru: ['Кафедра прикладных наук английского языка №3', 'Кафедра прикладных дисциплин английского языка №3'], en: ['English language department of applied disciplines №3', 'Department of Applied English Disciplines No. 3'] },
  'ingliz-tili-integrallashgan-kursi-1-kafedrasi': { en: ['Department of integrated course of English №1', 'Department of Integrated English Course No. 1'] },
  'ingliz-tili-integrallashgan-kursi-2-kafedrasi': { en: ['Department of Integrated Course of English language №2', 'Department of Integrated English Course No. 2'] },
  'ingliz-tili-integrallashgan-kursi-3-kafedrasi': { en: ['Department of integrated course of English №3', 'Department of Integrated English Course No. 3'] },
  'ingliz-tili-nazariy-aspektlari-1-kafedrasi': { en: ['Department of theoretical aspects of English language №1', 'Department of Theoretical Aspects of the English Language No. 1'] },
  'ingliz-tili-nazariy-aspektlari-2-kafedrasi': { en: ['Department of Theoretical Aspects of English language №2', 'Department of Theoretical Aspects of the English Language No. 2'] },
  'ingliz-tili-nazariy-aspektlari-3-kafedrasi': { en: ['Department of theoretical aspects of English language №3', 'Department of Theoretical Aspects of the English Language No. 3'] },
  'umumiy-tilshunoslik-kafedrasi': { en: ['Department of general linguistics', 'Department of General Linguistics'] },
  'pedagogika-va-psixologiya-kafedrasi': { en: ['Pedagogy and psychology Department', 'Department of Pedagogy and Psychology'] },
  'ozbek-tili-va-adabiyoti-kafedrasi': { en: ['Department of Uzbek language and literature', 'Department of Uzbek Language and Literature'] },
  'ikkinci-cet-tili-kafedrasi': { en: ['Second Foreign Language department', 'Department of Second Foreign Language'] },
  'hozirgi-zamon-rus-tili-kafedrasi': { ru: ['', 'Кафедра современного русского языка'], en: ['', 'Department of Modern Russian Language'] },
  'rus-tili-va-oqitish-metodikasi-kafedrasi': { ru: ['', 'Кафедра русского языка и методики преподавания'], en: ['', 'Department of Russian Language and Teaching Methods'] },
  'koreys-filologiyasi-fakulteti': { ru: ['Факультет корейской филологии', 'Кафедра корейской филологии'], en: ['Faculty of Korean Philology', 'Department of Korean Philology'] },
  'xitoy-filologiyasi-kafedrasi': { ru: ['Кафедра теории и практики китайского языка', 'Кафедра китайской филологии'], en: ['Department of Chinese Language Theory and Practice', 'Department of Chinese Philology'] },
  'zamonaviy-axborot-texnologiyalari-va-suniy-intellekt-kafedrasi': { ru: ['Кафедра Современных информационных технологий', 'Кафедра современных информационных технологий и искусственного интеллекта'], en: ['Department of Modern Information Technologies', 'Department of Modern Information Technologies and Artificial Intelligence'] },
  'yapon-filologiyasi-kafedrasi': { en: ['Department of Japanese philology', 'Department of Japanese Philology'] },
  'lingvistika-va-ingliz-adabiyoti-kafedrasi': { en: ['Department of linguistica and English literature', 'Department of Linguistics and English Literature'] },
  'axborot-xizmati-va-jamoatchilik-bilan-aloqalar-kafedrasi': { ru: ['Краткая история Департамента информационного обслуживания и связей с общественностью', 'Кафедра информационной службы и связей с общественностью'], en: ['A brief history of the Department of Information Service and Public Relations', 'Department of Information Service and Public Relations'] },
  'siyosiy-fanlar-kafedrasi': { en: ['Department of political science', 'Department of Political Science'] },
  'ozbekiston-tarixi-kafedrasi': { ru: ['Кафедра истории Узбекистана.', 'Кафедра истории Узбекистана'], en: ['Department of History of Uzbekistan', 'Department of the History of Uzbekistan'] },
  'ingliz-tili-tarjima-nazariyasi-kafedrasi': { ru: ['Кафедра теория перевода английского языка.', 'Кафедра теории перевода английского языка'], en: ['Department of English Language Translation Theory', 'Department of English Translation Theory'] },
  'roman-german-tillari-tarjimashunosligi-kafedrasi': { ru: ['Кафедра переводоведения романо-германских языков.', 'Кафедра переводоведения романо-германских языков'] },
  'italyan-tili-tarjima-nazariyasi-va-amaliyoti': { uz: ['Italiyan tili tarjima nazariyasi va amaliyoti kafedrasi', 'Italyan tili tarjima nazariyasi va amaliyoti kafedrasi'], ru: ['Кафедра теория и практика итальянского перевода', 'Кафедра теории и практики итальянского перевода'], en: ['Department of Theory and practice of Italian translation', 'Department of Theory and Practice of Italian Translation'] },
  'ingliz-tili-amaliy-tarjima-kafedrasi': { en: ['Department of English practical translation', 'Department of Practical English Translation'] },
  'arab-tili-tarjima-nazariyasi-va-amaliyoti-kafedrasi': { en: ['Department of Theory and practice of Arabic translation', 'Department of Theory and Practice of Arabic Translation'] },
  'ekologiya-va-yashil-resurslar-kafedrasi': { en: ['Department of ecology and green resources', 'Department of Ecology and Green Resources'] },
  'umumiy-fanlar-kafedrasi': { ru: ['КАФЕДРА ОБЩЕОБРАЗОВАТЕЛЬНЫХ ДИСЦИПЛИН', 'Кафедра общеобразовательных дисциплин'], en: ['DEPARTMENT OF GENERAL EDUCATION', 'Department of General Education'] },
};
export const unitName = (slug: string, name: I18n): I18n => {
  const out = { ...name };
  for (const [l, [from, to]] of Object.entries(UNIT_NAMES[slug] ?? {}) as [Locale, [string, string]][]) if ((name[l] ?? '').trim() === from) out[l] = to;
  return out;
};

/** Rektorat kartalaridagi lavozimlar: universitet nomi sahifada shundoq ham bor. Kalit: karta egasining ismi. */
export const RECTORATE: Record<string, { was: RegExp; role: I18n }> = {
  'Radjabov Sardor Baxtiyoroviç': { was: /v\.b\.? rektori/, role: { uz: 'Rektor vazifasini bajaruvçi', ru: 'И. о. ректора', en: 'Acting Rector', cn: '代理校长' } },
  'Sadiyev Valijon Alijonoviç': { was: /birinçi prorektori/, role: { uz: 'Yoşlar masalalari va ma’naviy-ma’rifiy işlar böyiça birinçi prorektor', ru: 'Первый проректор по вопросам молодёжи и духовно-просветительской работе', en: 'First Vice-Rector for Youth, Spiritual and Educational Affairs', cn: '第一副校长（青年与思想教育）' } },
  'Çutpulatov Muxammad Çariyeviç': { was: /Öquv işlari böyiça prorektori/, role: { uz: 'Öquv işlari böyiça prorektor', ru: 'Проректор по учебной работе', en: 'Vice-Rector for Academic Affairs', cn: '教务副校长' } },
  'Nasirov Abduraxim Abdimutalipoviç': { was: /Xalqaro hamkorlik masalalari/, role: { uz: 'Xalqaro hamkorlik masalalari böyiça prorektor', ru: 'Проректор по вопросам международного сотрудничества', en: 'Vice-Rector for International Cooperation', cn: '国际合作副校长' } },
  'Yusupov Otabek Yakuboviç': { was: /Ilmiy işlar va innovatsiyalar/, role: { uz: 'Ilmiy işlar va innovatsiyalar böyiça prorektor', ru: 'Проректор по научной работе и инновациям', en: 'Vice-Rector for Research and Innovation', cn: '科研与创新副校长' } },
  'Ibragimov Otabek Alişeroviç': { was: /matbuot kotibi/, role: { uz: 'Matbuot kotibi, axborot siyosati masalalari böyiça rektor maslahatçisi', ru: 'Пресс-секретарь, советник ректора по вопросам информационной политики', en: 'Press Secretary, Advisor to the Rector on Information Policy', cn: '新闻秘书、校长信息政策顾问' } },
  'Xamrayev Maqsudjon Saidaxmadoviç': { was: /Moliya-iqtisod/, role: { uz: 'Moliya-iqtisod işlari böyiça prorektor', ru: 'Проректор по финансово-экономическим вопросам', en: 'Vice-Rector for Financial and Economic Affairs', cn: '财务与经济副校长' } },
};

/** Matnida nomi yozilgan, lekin fakultet xodimlari ro'yxatiga kirmay qolgan dekanlar */
export const DEANS: Record<string, string> = {
  'ingliz-filologiyasi-fakulteti': 'Xakimov Xamidullo Inamoviç',
  'sarq-filologiyasi-fakulteti': 'Djurayev Dilşod Mamadiyaroviç',
  'tarjimonlik-fakulteti': 'Yöldoşev Uluğbek Ravşanbekoviç',
  'angren-fakulteti': 'Bazarov Ixtiyor Raxmatullayeviç',
};
