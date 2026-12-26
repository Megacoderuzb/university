type Names = [uz: string, ru: string, en: string, cn: string];

/** O'zbekcha sahifada kirill yoki xitoy yozuvida turgan, yoki mazmuni nomidan bilinmaydigan hujjatlar. Kaliti: hozirgi o'zbekcha nomi */
const RENAMED: Record<string, Names> = {
  'Русский язык в иноязычных группах': ['Özga tilli guruhlarda rus tili', 'Русский язык в иноязычных группах', 'Russian Language in Foreign-Language Groups', '外语授课班俄语'],
  'Филология и обучение языкам (русский язык)': ['Filologiya va tillarni öqitiş (rus tili)', 'Филология и обучение языкам (русский язык)', 'Philology and Language Teaching (Russian)', '语文学与语言教学（俄语）'],
  'Результаты проведенных измерений чистоты воды': ['Suv tozaligini ölçaş natijalari', 'Результаты измерений чистоты воды', 'Results of water purity measurements', '水质检测结果'],
  'Проводимые мероприятия по рациональному использованию питьевой воды': ['Içimlik suvdan oqilona foydalaniş tadbirlari', 'Мероприятия по рациональному использованию питьевой воды', 'Measures for the rational use of drinking water', '合理使用饮用水的措施'],
  'Отчёт по эффективному использованию водных ресурсов в Узбекском государственном университете мировых языков': ['ÖzDJTUda suv resurslaridan samarali foydalaniş hisoboti', 'Отчёт об эффективном использовании водных ресурсов в УзГУМЯ', 'Report on the efficient use of water resources at UzSWLU', '学校水资源有效利用报告'],
  'Водоснабжение и каналазиация': ['Suv ta’minoti va kanalizatsiya', 'Водоснабжение и канализация', 'Water supply and sewerage', '供水与排水'],
  '2021 йилда 50 нафар химоя килишган-лар руйхати': ['2021-yilda himoya qilgan 50 nafar tadqiqotçi röyxati', 'Список 50 исследователей, защитивших диссертации в 2021 году', 'List of 50 researchers who defended dissertations in 2021', '2021年通过论文答辩的50名研究人员名单'],
  'ПРОГРАММА вступительного экзамена по специальности 10.00.04 – Языки и литература народов Европы, Америки и Австралии (филологические науки)': ['10.00.04 – Yevropa, Amerika va Avstraliya xalqlari tili va adabiyoti ixtisosligidan kiriş imtihoni dasturi (rus tilida)', 'Программа вступительного экзамена по специальности 10.00.04 – Языки и литература народов Европы, Америки и Австралии (филологические науки)', 'Entrance exam program, specialty 10.00.04 – Languages and Literature of the Peoples of Europe, America and Australia (in Russian)', '10.00.04 欧洲、美洲和澳大利亚各民族语言文学专业入学考试大纲（俄语）'],
  'Июнь 2021': ['Iyun 2021', 'Июнь 2021', 'June 2021', '2021年6月'],
  'Май 2021': ['May 2021', 'Май 2021', 'May 2021', '2021年5月'],
  'Апрель 2021': ['Aprel 2021', 'Апрель 2021', 'April 2021', '2021年4月'],
  'ИТИЛ': ['Ixtisosliklar böyiça tadqiqotçilar ilmiy laboratoriyasi', 'Научная лаборатория исследователей по специальностям', 'Research laboratory by specialty', '各专业研究人员科研实验室'],
  'Университет контингенти': ['Universitet kontingenti', 'Контингент университета', 'Student and staff numbers', '学校师生人数'],
  '304 карор 2021 март ОХИРГИ 304 22.05.2017 (2)': ['Vazirlar Mahkamasining 304-son qarori, 22.05.2017 (2021-yil mart tahriri)', 'Постановление Кабинета Министров № 304 от 22.05.2017 (редакция марта 2021 года)', 'Cabinet of Ministers Resolution No. 304 of 22.05.2017 (as amended in March 2021)', '内阁2017年5月22日第304号决议（2021年3月修订）'],
  'Олий таълимдан кейинги таълим институти АЛЬБОМ КОМИССИЯ': ['Oliy ta’limdan keyingi ta’lim instituti: komissiya albomi', 'Институт послевузовского образования: альбом комиссии', 'Institute of Postgraduate Education: commission album', '研究生教育学院：委员会图册'],
  'ИТИнститутлари': ['Ilmiy-tadqiqot institutlari', 'Научно-исследовательские институты', 'Research institutes', '科研机构'],
  'Низом умумий ИТИ': ['Ilmiy-tadqiqot institutlarining umumiy nizomi', 'Общее положение о научно-исследовательских институтах', 'General regulation on research institutes', '科研机构总则'],
  '2016.28.04. Чет_тили_инглиз,_немис,француз0001_1': ['Çet tili (ingliz, nemis, fransuz), 28.04.2016', 'Иностранный язык (английский, немецкий, французский), 28.04.2016', 'Foreign language (English, German, French), 28.04.2016', '外语（英语、德语、法语），2016年4月28日'],
  'Малакавий имтихонлар': ['Malakaviy imtihonlar', 'Квалификационные экзамены', 'Qualification examinations', '资格考试'],
  'Меморандум о взаимопонимании в сфере развития науки': ['Ilm-fanni rivojlantiriş sohasida özaro anglaşuv memorandumi', 'Меморандум о взаимопонимании в сфере развития науки', 'Memorandum of understanding on the development of science', '科学发展领域谅解备忘录'],
  'Соглашение о сотрудничестве между Южным Федеральным университетом (Россия) и Узбекским государственный университетом (Узбекистан)': ['Janubiy federal universiteti (Rossiya) bilan hamkorlik töğrisida kelişuv', 'Соглашение о сотрудничестве с Южным федеральным университетом (Россия)', 'Cooperation agreement with Southern Federal University (Russia)', '与俄罗斯南联邦大学的合作协议'],
  '2022年会议': ['“Innovatsiya 2021” anjumani', 'Конференция «Инновация 2021»', 'Innovation 2021 conference', '“创新2021”会议'],
  '2021年2月2日的UzDJTU_ITTIPKTB_规章_2021_2_最终版': ['Doktorantlar uyuşmasi nizomi', 'Положение об Ассоциации докторантов', 'Regulation on the Doctoral Students Association', '博士生协会章程'],
  'Xorijiy tillarni öqitişda madaniyatlararo mukoqotni şakllantiriş': ['Xorijiy tillarni öqitişda madaniyatlararo muloqotni şakllantiriş', 'Формирование межкультурной коммуникации в обучении иностранным языкам', 'Developing intercultural communication in foreign language teaching', '外语教学中跨文化交际能力的培养'],
  'Sustainable and local food purçasin': ['Sustainable and local food purchasing', 'Sustainable and local food purchasing', 'Sustainable and local food purchasing', 'Sustainable and local food purchasing'],
};

/** Xato yozilgan so'zlar, faqat butun so'z almashadi */
const TYPOS: Record<string, string> = {
  bakalaviriat: 'bakalavriat', bakalaviriyat: 'bakalavriat', böyiçauslubiy: 'böyiça uslubiy', dabiyoti: 'adabiyoti', örganilayotgn: 'örganilayotgan', mamlakatlr: 'mamlakatlar', mamlakatir: 'mamlakatlar', mamlakataşunoslik: 'mamlakatşunoslik',
  konfirensiyasi: 'konferensiyasi', akkredatsiya: 'akkreditatsiya', filoiogiya: 'filologiya', '70230i02': '70230102', mutaxassistigining: 'mutaxassisligining', mutaxxasislari: 'mutaxassislari', mutahassislarni: 'mutaxassislarni',
  metadologik: 'metodologik', metadologiyasining: 'metodologiyasining', maanfatdor: 'manfaatdor', 'ma’daniyatining': 'madaniyatining', 'ma’daniyatni': 'madaniyatni', mexnat: 'mehnat', maslaxat: 'maslahat', muxtoj: 'muhtoj', ximoyaga: 'himoyaga',
  raxbar: 'rahbar', soxasida: 'sohasida', xarakat: 'harakat', xamkorlik: 'hamkorlik', xujjat: 'hujjat', şaxridagi: 'şahridagi', labaratoriya: 'laboratoriya', paragmatikaning: 'pragmatikaning', nazriyasi: 'nazariyasi', işlarlardan: 'işlardan',
  qobilyat: 'qobiliyat', koruppsiyaga: 'korrupsiyaga', fuqorolik: 'fuqarolik', faning: 'fanining', tatqiqining: 'tadqiqining', keçgi: 'keçki', huzurudagi: 'huzuridagi', 'ta‟lim': 'ta’lim', trakibi: 'tarkibi', turjimaşunoslik: 'tarjimaşunoslik',
  tilari: 'tillari', umumilliy: 'umummilliy', xalqalari: 'xalqlari', stajer: 'stajyor', suniy: 'sun’iy', orni: 'örni', intelektual: 'intellektual', öqiyapgan: 'öqiyotgan', olişim: 'oliş', takomillaştririş: 'takomillaştiriş', kvarter: 'kvartet', fubol: 'futbol',
  assesment: 'assessment', writin: 'writing', emmission: 'emission', managament: 'management', communcation: 'communication', evaltuation: 'evaluation', guideliness: 'guidelines', counsils: 'councils', lexicolog: 'lexicology', teacning: 'teaching', uzwslu: 'UzSWLU', modul: 'module',
};
const cased = (from: string, to: string) => (/^UzS/.test(to) ? to : from.length > 1 && from === from.toUpperCase() ? to.toUpperCase() : /^\p{Lu}/u.test(from) ? to[0]!.toUpperCase() + to.slice(1) : to);
const spell = (s: string) => s.replace(/[\p{L}\d’‟]+/gu, (w) => { const to = TYPOS[w.toLowerCase()]; return to && !(to === 'module' && !/description/i.test(s)) ? cased(w, to) : w; });

type Title = Record<string, string>;
/** Hujjat nomini tuzatadi. O'zgarish bo'lmasa, o'sha obyektning o'zi qaytadi */
export function docTitle(title: Title): Title {
  const found = RENAMED[(title.uz ?? '').trim()];
  if (found) return { uz: found[0], ru: found[1], en: found[2], cn: found[3] };
  const next = Object.fromEntries(Object.entries(title).map(([l, t]) => [l, spell(t).replace('на английком', 'на английском')]));
  return Object.keys(title).every((l) => next[l] === title[l]) ? title : next;
}
