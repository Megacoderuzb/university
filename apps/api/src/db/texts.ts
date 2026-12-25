import type { I18n } from './schema.js';

const li = (rows: string[]) => `<ul>\n${rows.map((r) => `<li>${r}</li>`).join('\n')}\n</ul>`;
const p = (t: string) => `<p>${t}</p>`;
const h = (t: string) => `<h2>${t}</h2>`;
const STUDY = '<a href="https://studyin-uzbekistan.uz/universities/35/" target="_blank" rel="noopener noreferrer">studyin-uzbekistan.uz</a>';
const terms = (t: string) => `<a href="/xorijiy-talabalar-uchun-qabul-shartlari">${t}</a>`;
const write = (tel: string, tg: string, mail: string) => li([`${tel}: +998 71 230 12 89`, `${tg}: +998 97 449 09 67, +998 90 185 38 04`, `${mail}: international@uzswlu.uz`]);

/**
 * «Xalqaro aloqalar»: eski saytdagi o'zbekcha matnda yuzlab so'z bir-biriga yopishib qolgan, butun sahifa sarlavha qilib qo'yilgan edi.
 * Mazmuni o'zgarmagan: so'zlar ajratildi, hamkor universitetlar davlatlar bo'yicha ro'yxatga olindi, mavzular nomlandi.
 */
export const INTERNATIONAL: I18n = {
  uz: [
    p(`Özbekiston davlat jahon tillari universitetida öqimoqçimisiz? ${terms('Xorijiy talabalar uçun qabul şartlari')} bilan tanişing va ${STUDY} saytida röyxatdan öting.`),
    h('Hamkor universitetlar'),
    p('Hozirgi kunda Özbekiston davlat jahon tillari universiteti dunyoning 180 dan ortiq oliy ta’lim muassasasi bilan yaqindan hamkorlik qilmoqda. Ular AQŞ, Yevropa, Ğarb, Arab, Afrika va MDH davlatlarining oliy ta’lim muassasalaridir. Ular orasida dunyoning TOP universitetlari bor:'),
    li([
      '<strong>AQŞ:</strong> Arizona universiteti, Vebster universiteti, Perdyu universiteti',
      '<strong>Rossiya:</strong> Sankt-Peterburg davlat universiteti, Moskva davlat lingvistika universiteti, Qozon federal universiteti',
      '<strong>Fransiya:</strong> Sorbonna universiteti, Parij 2 universiteti',
      '<strong>Germaniya:</strong> Gumboldt universiteti, Heidelberg universiteti, Boxum Rur universiteti',
      '<strong>Ispaniya:</strong> Sevilya universiteti, Xaen universiteti, Kadis universiteti',
      '<strong>Buyuk Britaniya:</strong> Reding universiteti, Portsmut universiteti',
      '<strong>Ummon Sultonligi:</strong> Sulton Qabus universiteti',
      '<strong>Xitoy:</strong> Pekin xorijiy tillar universiteti, Şanxay xorijiy tillar universiteti, Tyanszin xorijiy tillar universiteti, Pekin tillar va madaniyat universiteti',
      '<strong>Yaponiya:</strong> Toyo universiteti, Tsukuba universiteti, Vakayama universiteti, Yaponiya raqamli universiteti, Tokio onlayn universiteti',
      '<strong>Koreya:</strong> Sungsil universiteti, Pusan xorijiy tillar universiteti',
      '<strong>Qozoğiston:</strong> Ahmad Yassaviy nomidagi xalqaro qozoq-turk universiteti, Xalqlar döstligi universiteti',
    ]),
    h('Hamkorlik yönalişlari'),
    p('Hamkorlikning asosiy yönalişlari talabalar, ilmiy xodimlar, öqituvçilar va ma’muriy xodimlar almaşinuvi, qöşma va xalqaro ta’lim va ilmiy loyihalar, öquv-uslubiy adabiyotlar va ilmiy maqolalar çop ettiriş, xalqaro konferensiyalar, forumlar, simpoziumlar, seminarlar, vebinarlar, öqituvçilar malakasini oşiriş va qayta tayyorlaş faoliyati, qöşma ta’lim dasturlarini amalga oşiriş, qişki va yozgi maktablar taşkil qiliş va boşqalar.'),
    h('Almaşinuv va malaka oşiriş'),
    p('Joriy öquv yilida 200 ga yaqin professor-öqituvçi va 200 dan ortiq talaba (bakalavr, magistr, doktorant) hamkor universitetlarga öqiş, malaka oşiriş kurslarida qatnaşiş, xalqaro konferensiyalar, seminarlar, vebinarlarda iştirok etiş imkoniyatiga ega böldi. Universitetning rasmiy delegatsiya a’zolari xorijiy mamlakatlar universitetlariga hamkorlikni yanada rivojlantiriş masalalari böyiça muzokaralar olib boriş uçun taşrif buyurdilar.'),
    p('Universitet talabalari, tadqiqotçilari va öqituvçilari hamkorlar tomonidan kelişilgan şartlar va qoidalar asosida malaka oşiriş kurslari, ilmiy loyihalar, xalqaro konferensiyalar va seminarlarda iştirok etiş uçun hamkor universitetlarga taşrif buyurişadi. Öz navbatida hamkor universitetlar vakillari özaro hamkorlik asosida universitetga taşrif buyuradi.'),
    h('Elçixonalar va xalqaro taşkilotlar'),
    p('Hamkor universitetlar, elçixonalar, AQŞ elçixonasi, KOICA, JICA, TIKA va şu kabi xalqaro taşkilotlar universitet talabalari va öqituvçilari uçun ma’ruzalar öqiş, amaliy maşğulotlar va mahorat darslarini ötkaziş uçun köngilli öqituvçilarni universitetimizga yubormoqda.'),
    h('Xalqaro konferensiyalar'),
    p('Universitet har yili xorijiy davlatlarning Özbekistondagi elçixonalari, xalqaro taşkilotlar va universitetlar bilan hamkorlikda xalqaro konferensiyalar taşkil etadi. Jumladan, AQŞning Özbekistondagi elçixonasi har yili mamlakatimizda ingliz tilini öqitişni rivojlantiriş böyiça xalqaro konferensiya ötkazişga moliyaviy kömak beradi. Britaniya Kengaşining Özbekistondagi vakolatxonasi bilan hamkorlikda PRESETT loyihasi böyiça xalqaro konferensiya taşkil qilinadi. Toşkentdagi arab davlatlarining elçixonalari har yili dekabr oyida BMT tomonidan e’lon qilingan “Xalqaro arab tili kuni”ga bağişlangan yillik xalqaro konferensiyani qöllab-quvvatlamoqda.'),
    h('Tanlovlar va yutuqlar'),
    p('Talabalar va öqituvçilar, fakultet rahbarlari turli körik-tanlov, viktorina va tadbirlarda faol iştirok etib, bunday tadbirlarda yetakçi örinlarni egallab kelmoqda. Jumladan, xitoy tilini örganayotgan öquvçilar “Xitoy köprigi” tanlovida iştirok etib, dastlabki uç örinni egalladi va bu yil Pekinda bölib ötadigan tanlovning final bosqiçida iştirok etadi. Yaponiyaning Özbekistondagi elçixonasi tomonidan ötkazilgan nutq tanlovi (Speech Contest)da yapon tili guruhi talabalari ham yetakçi örinlarni egalladi.'),
    p('Rus filologiyasi fakulteti dekani rus tili böyiça eng yaxşi pedagog xalqaro tanlovida iştirok etib, 1-örinni egalladi va 2024-yil sentabr oyida Rossiya Federatsiyasida bölib ötadigan sovrinlarni topşiriş marosimida iştirok etadi.'),
    h('Qöşma dasturlar'),
    p('Hozirgi kunda universitet Yaponiya raqamli universiteti, Moskva davlat lingvistika universiteti va Rossiyaning Adigey davlat universiteti bilan qöşma ta’lim dasturini amalga oşirib kelmoqda. Hozirgi kunda Xitoy, Rossiya va Turkiya universitetlari bilan qöş diplom dasturlarini joriy etiş ustida iş olib borilmoqda.'),
    h('Xorijiy talabalar uçun dasturlar'),
    p('Xorijiy talabalarni özbek xalqining madaniyati, tarixi va an’analari bilan taniştiriş maqsadida universitet qişki va yozgi lagerlar yoki til kurslari va Özbekistonning tarixiy şaharlariga sayohatlarni öz içiga olgan dasturlarni taşkil etadi. AQŞning Arizona universiteti va Germaniya universitetlari talabalari uçun ham şunday dasturlarni taşkil qildi. Bu yil Xitoy, Yaponiya va Indoneziyadan talabalarning mana şunday dasturlarda iştirok etişlari rejalaştirilgan.'),
    h('Boğlaniş'),
    write('Telefon', 'Telegram', 'E-mail'),
  ].join('\n'),
  ru: [
    p(`Хотите учиться в Узбекском государственном университете мировых языков? Ознакомьтесь с ${terms('условиями приёма иностранных студентов')} и зарегистрируйтесь на сайте ${STUDY}.`),
    h('Университеты-партнёры'),
    p('В настоящее время университет тесно сотрудничает с более чем 150 университетами мира. Это высшие учебные заведения США, Европы, восточных, арабских, африканских стран и стран СНГ. Среди них можно отметить ведущие университеты мира:'),
    li([
      '<strong>США:</strong> Университет Аризоны, Университет Вебстера, Университет Пердью',
      '<strong>Россия:</strong> Санкт-Петербургский государственный университет, Московский государственный лингвистический университет, Казанский федеральный университет',
      '<strong>Франция:</strong> Университет Сорбонны, Университет Париж-2',
      '<strong>Германия:</strong> Университет Гумбольдта, Гейдельбергский университет, Рурский университет в Бохуме',
      '<strong>Испания:</strong> Университет Севильи, Университет Хаэна, Университет Кадиса',
      '<strong>Великобритания:</strong> Университет Рединга, Портсмутский университет',
      '<strong>Султанат Оман:</strong> Университет Султана Кабуса',
      '<strong>Китай:</strong> Пекинский университет иностранных языков, Шанхайский университет иностранных языков, Тяньцзиньский университет иностранных языков, Пекинский университет языков и культуры',
      '<strong>Япония:</strong> Университет Тойо, Университет Цукуба, Университет Вакаяма, Японский цифровой университет, Токийский онлайн-университет',
      '<strong>Корея:</strong> Университет Сунгсиль, Пусанский университет иностранных языков',
      '<strong>Казахстан:</strong> Международный казахско-турецкий университет имени Ахмеда Ясави, Университет дружбы народов',
    ]),
    h('Направления сотрудничества'),
    p('Основными направлениями сотрудничества являются обмен студентами, исследователями, преподавателями и административным персоналом, совместные и международные образовательные и исследовательские проекты, создание и издание учебно-методической литературы и научных статей, организация международных конференций, форумов, симпозиумов, семинаров, вебинаров, мероприятия по подготовке и переподготовке педагогических кадров, внедрение программ двойных дипломов, зимних и летних школ и т. д.'),
    p('Отдел международных связей координирует все сферы сотрудничества.'),
    h('Обмен и повышение квалификации'),
    p('В течение текущего учебного года более 200 преподавателей и около 200 студентов (бакалавров, магистров, докторантов) имели возможность посещать вузы-партнёры для обучения, участия в курсах повышения квалификации, международных конференциях, семинарах, вебинарах. Административный состав университета посетил образовательные и ректорские форумы в Испании, Китае и России, а также вузы зарубежных стран, чтобы представить университет и провести переговоры о дальнейшем развитии сотрудничества.'),
    p('Студенты, научные сотрудники и преподаватели университета посещают университеты-партнёры для участия в курсах повышения квалификации, стажировках, исследовательских проектах, международных конференциях и семинарах на согласованных партнёрами условиях. В свою очередь, университет принимает представителей вузов-партнёров на взаимной основе.'),
    h('Посольства и международные организации'),
    p('Университеты-партнёры, посольства, международные организации, такие как посольство США, KOICA, JICA, TIKA и другие, предоставляют волонтёров для чтения лекций, проведения практических занятий и мастер-классов для студентов и преподавателей университета.'),
    h('Международные конференции'),
    p('Университет организует ежегодные международные конференции совместно с посольствами зарубежных стран в Узбекистане и партнёрскими организациями и университетами. Например, посольство США в Узбекистане оказывает финансовую поддержку для проведения ежегодной международной конференции по продвижению и развитию преподавания английского языка в нашей стране. Проводится международная конференция по проекту PRESETT совместно с представительством Британского Совета в Узбекистане. Посольства арабских стран в Ташкенте оказывают поддержку в проведении в декабре каждого года ежегодной международной конференции, посвящённой «Международному дню арабского языка», объявленному ООН.'),
    h('Конкурсы и достижения'),
    p('Студенты и преподаватели, а также руководители факультетов участвуют в различных конкурсах, викторинах и мероприятиях и занимают лидирующие места. Например, студенты, изучающие китайский язык, приняли участие в конкурсе «Китайский мост» и в этом году заняли первые три места. Они примут участие в финальном этапе конкурса, который пройдёт в Пекине.'),
    p('Студенты, изучающие японский язык, также занимают лидирующие места на конкурсе ораторского искусства, организуемом Посольством Японии в Узбекистане. Декан факультета русской филологии принял участие в конкурсе и занял первое место среди преподавателей языка мира. В сентябре 2024 года он примет участие в церемонии вручения сертификатов, которая пройдёт в Российской Федерации.'),
    h('Совместные программы'),
    p('В настоящее время университет реализует программы двойных дипломов с Японским цифровым университетом, Московским государственным лингвистическим университетом и Адыгейским государственным университетом России. Сейчас ведётся работа с университетами Китая, России и Турции над внедрением программ двойных дипломов со следующего учебного года.'),
    h('Программы для иностранных студентов'),
    p('С целью ознакомления иностранных студентов с культурой, историей и традициями узбекского народа университет организует зимние и летние лагеря или программы, включающие языковые курсы и посещение исторических городов Узбекистана. Университет организовал такие программы для студентов Университета Аризоны и студентов немецких университетов. В этом году мы ожидаем участия в таких программах студентов из Китая, Японии и Индонезии.'),
    h('Контакты'),
    write('Телефон', 'Телеграм', 'E-mail'),
  ].join('\n'),
  en: [
    p(`Would you like to study at Uzbekistan State World Languages University? Read the ${terms('admission requirements for international students')} and register on ${STUDY}.`),
    h('Partner universities'),
    p('Currently, the university is actively cooperating with over 180 higher education institutions around the world. These include universities from the USA, Europe, the West, Arab countries, Africa, and CIS countries. Among them are top universities:'),
    li([
      '<strong>USA:</strong> University of Arizona, Webster University, Purdue University',
      '<strong>Russia:</strong> Saint Petersburg State University, Moscow State Linguistic University, Kazan Federal University',
      '<strong>France:</strong> Sorbonne University, University of Paris 2',
      '<strong>Germany:</strong> Humboldt University, Heidelberg University, Ruhr University Bochum',
      '<strong>Spain:</strong> University of Seville, University of Jaén, University of Cádiz',
      '<strong>United Kingdom:</strong> University of Reading, University of Portsmouth',
      '<strong>Oman:</strong> Sultan Qaboos University',
      '<strong>China:</strong> Beijing Foreign Studies University, Shanghai International Studies University, Tianjin Foreign Studies University, Beijing Language and Culture University',
      '<strong>Japan:</strong> Toyo University, University of Tsukuba, Wakayama University, Japan Digital University, Tokyo Online University',
      '<strong>South Korea:</strong> Soongsil University, Busan University of Foreign Studies',
      '<strong>Kazakhstan:</strong> Khoja Akhmet Yassawi International Kazakh-Turkish University, Peoples’ Friendship University',
    ]),
    h('Areas of cooperation'),
    p('Student, faculty, researcher and administrative staff exchange; joint and international educational and research projects; publication of textbooks and scientific articles; participation in international conferences, forums, symposiums, seminars, and webinars; professional development and retraining of teachers; joint educational programs; organization of winter and summer schools, and more.'),
    h('Exchange and professional development'),
    p('During the current academic year, around 200 professors and more than 200 students (bachelor’s, master’s, doctoral levels) have had the opportunity to study, take training courses, and participate in international conferences and webinars at partner universities. Official delegations of the university visited foreign institutions to hold negotiations on expanding partnerships.'),
    p('Students, researchers, and lecturers participate in training courses, research projects, and conferences at partner universities under agreed terms. In turn, partner university representatives visit our university under the same cooperation framework.'),
    h('Embassies and international organizations'),
    p('Partner universities, embassies including the U.S. Embassy, KOICA, JICA, TIKA, and other international organizations regularly send volunteer lecturers to hold lectures, practical sessions, and masterclasses at our university.'),
    h('International conferences'),
    p('The university organizes international conferences annually in cooperation with embassies in Uzbekistan, international organizations, and universities. The U.S. Embassy supports an annual international conference aimed at improving English language teaching. A conference on the PRESETT project is held in cooperation with the British Council. Arab embassies in Tashkent support an annual international conference dedicated to the UN-declared “World Arabic Language Day” in December.'),
    h('Contests and achievements'),
    p('Students, faculty, and department heads actively participate in contests and events, often taking leading places. For example, students of Chinese participated in the “Chinese Bridge” contest, took the top three spots, and will take part in the final round in Beijing. Japanese language students achieved top positions in the Speech Contest organized by the Japanese Embassy. The Dean of the Faculty of Russian Philology won 1st place in an international competition for best Russian language teachers and will participate in the awards ceremony in Russia in September 2024.'),
    h('Joint programs'),
    p('The university is currently implementing joint programs with Japan Digital University, Moscow State Linguistic University, and Adyghe State University (Russia). Work is also underway to introduce dual degree programs with universities in China, Russia, and Turkey.'),
    h('Programs for international students'),
    p('To introduce international students to Uzbek culture, history, and traditions, the university organizes seasonal camps, language courses, and cultural trips to historical cities of Uzbekistan. Similar programs were held for students from the University of Arizona and German universities. This year, students from China, Japan, and Indonesia are expected to participate.'),
    h('Contacts'),
    write('Phone', 'Telegram', 'Email'),
  ].join('\n'),
  cn: [
    p(`您想在乌兹别克斯坦国立世界语言大学学习吗？请先阅读${terms('外国学生入学要求')}，然后在 ${STUDY} 网站注册。`),
    h('合作大学'),
    p('目前，大学与来自美国、欧洲、西方国家、阿拉伯国家、非洲及独联体国家的180多所高等教育机构建立了紧密合作关系。其中包括世界顶尖大学：'),
    li([
      '<strong>美国：</strong>亚利桑那大学、韦伯斯特大学、普渡大学',
      '<strong>俄罗斯：</strong>圣彼得堡国立大学、莫斯科国立语言大学、喀山联邦大学',
      '<strong>法国：</strong>索邦大学、巴黎第二大学',
      '<strong>德国：</strong>洪堡大学、海德堡大学、波鸿鲁尔大学',
      '<strong>西班牙：</strong>塞维利亚大学、哈恩大学、加的斯大学',
      '<strong>英国：</strong>雷丁大学、朴茨茅斯大学',
      '<strong>阿曼：</strong>苏丹卡布斯大学',
      '<strong>中国：</strong>北京外国语大学、上海外国语大学、天津外国语大学、北京语言大学',
      '<strong>日本：</strong>东洋大学、筑波大学、和歌山大学、日本数字大学、东京在线大学',
      '<strong>韩国：</strong>崇实大学、釜山外国语大学',
      '<strong>哈萨克斯坦：</strong>艾哈迈德·亚萨维国际哈土大学、人民友谊大学',
    ]),
    h('合作方向'),
    p('学生、科研人员、教师和管理人员的交流；联合教育和科研项目；出版教材和科研论文；参与国际会议、论坛、研讨会和网络研讨会；教师培训和再教育；实施联合学位项目；组织冬令营和夏令营等。'),
    h('交流与进修'),
    p('本学年，约有200名教师和200多名学生（包括本科生、研究生和博士生）有机会在合作大学学习、参加培训课程，并参与国际会议和讲座。大学官方代表团还访问了合作高校，商讨进一步加强合作关系。'),
    p('在双方达成协议的前提下，本校的学生、教师和研究人员可赴合作大学参加培训课程、科研项目及国际会议。同样，合作大学代表也会到访我校。'),
    h('使馆与国际组织'),
    p('合作高校、各国使馆（包括美国使馆）、KOICA、JICA、TIKA等国际组织定期向本校派遣志愿教师，举办讲座、实践课程和专题讲座。'),
    h('国际会议'),
    p('大学每年与在乌外国使馆、国际组织和合作大学联合举办国际会议。例如，美国驻乌兹别克斯坦大使馆每年为举办提升英语教学水平的国际会议提供资金支持；与英国文化协会合作举办PRESETT项目国际会议；阿拉伯国家驻塔什干使馆也支持每年12月联合国设立的“国际阿拉伯语日”国际会议。'),
    h('竞赛与成绩'),
    p('学生和教师、学院领导积极参与各种竞赛、知识问答和活动，频繁获奖。例如，学习汉语的学生参加“汉语桥”比赛，荣获前三名，并将参加在北京举行的决赛。日语专业学生在日本大使馆举办的演讲比赛中也获得优异成绩。俄语语文学院院长在国际俄语教师比赛中获得第一名，并将于2024年9月前往俄罗斯参加颁奖典礼。'),
    h('联合项目'),
    p('目前，大学正与日本数字大学、莫斯科国立语言大学、俄罗斯阿迪格国立大学实施联合学位项目，并正在推进与中国、俄罗斯和土耳其高校的双学位项目。'),
    h('面向外国学生的项目'),
    p('为帮助外国学生了解乌兹别克文化、历史和传统，大学组织冬夏令营、语言课程和前往历史名城的旅行活动。类似项目已为亚利桑那大学（美国）及德国大学的学生成功举办。今年还计划接待来自中国、日本和印度尼西亚的学生参加此类活动。'),
    h('联系方式'),
    write('电话', 'Telegram', '邮箱'),
  ].join('\n'),
};

/** Uglerod izi hisobotining uslubi: inglizcha matn ham, o'zbekchasi ham bo'shliqsiz yozilgan edi */
export const CARBON_METHOD: I18n = {
  uz: [
    h('Metodologiya'),
    li(['GHG Protocol Corporate Standard metodologiyasi', 'AQŞ Atrof-muhitni muhofaza qiliş agentligi (EPA) va Iqlim özgarişi böyiça hukumatlararo ekspertlar guruhi (IPCC) qöllanmalaridagi örtaça emissiya koeffitsiyentlari', 'Barça qatnov turlari uçun örtaça masofa 10 km deb olingan']),
    h('Ma’lumot manbalari'), li(['Universitet hisobotlari', 'Universitet sörovnomasi']),
  ].join('\n'),
  ru: [
    h('Методология'),
    li(['Методология GHG Protocol Corporate Standard', 'Средние коэффициенты выбросов из руководств Агентства по охране окружающей среды США (EPA) и Межправительственной группы экспертов по изменению климата (IPCC)', 'Для всех видов поездок принято среднее расстояние 10 км']),
    h('Источники данных'), li(['Отчётность университета', 'Опрос, проведённый университетом']),
  ].join('\n'),
  en: [
    h('Methodology'),
    li(['GHG Protocol Corporate Standard methodology', 'Average emission factors from the United States Environmental Protection Agency (EPA) and the Intergovernmental Panel on Climate Change (IPCC) guidelines', 'An assumed average distance of 10 km for all commuting modes']),
    h('Data sources'), li(['University records', 'University survey']),
  ].join('\n'),
  cn: [
    h('方法论'),
    li(['温室气体核算体系企业标准方法论', '来自美国环境保护局（EPA）和政府间气候变化专门委员会（IPCC）指南的平均排放因子', '假设所有通勤方式的平均通勤距离为10公里']),
    h('数据来源'), li(['大学记录', '大学调查']),
  ].join('\n'),
};

const d = (uz: string, ru: string, en: string, cn: string): I18n => ({ uz, ru, en, cn });
/**
 * Nomi noto'g'ri yoki tarjima dasturi buzib qo'ygan hujjatlar. Har bir fayl ochib o'qilib, ichidagi haqiqiy nomi yozilgan.
 * null: ro'yxatda ikki marta turgan bitta fayl.
 */
export const DOCUMENTS: Record<string, I18n | null> = {
  '16702355378594.doc': d('Kafedra qoşidagi kengaytirilgan ilmiy seminarda dissertatsiyalar muhokamasi tartibi töğrisida nizom (2022)', 'Положение о порядке обсуждения диссертаций на расширенном научном семинаре кафедры (2022)', 'Regulation on discussing dissertations at the extended department research seminar (2022)', '教研室扩大学术研讨会论文讨论办法（2022年）'),
  '16702357378867.pdf': d('Jurnalistika professor-öqituvçilarining mualliflik körsatuvlari va yirik tahliliy maqolalarini ilmiy maqolaga tenglaştiriş mezonlari: qöşma qaror (2022)', 'Совместное постановление о критериях приравнивания авторских передач и крупных аналитических статей преподавателей журналистики к научным статьям (2022)', 'Joint resolution on counting authored broadcasts and major analytical articles by journalism faculty as research articles (2022)', '关于将新闻学教师原创节目和大型分析文章视同学术论文的联合决定（2022年）'),
  '16702359001352.doc': d('Vazirlar Mahkamasining 304-son qarori: oliy ta’limdan keyingi ta’lim tizimini yanada takomillaştiriş çora-tadbirlari (22.05.2017)', 'Постановление Кабинета Министров № 304 о мерах по дальнейшему совершенствованию системы послевузовского образования (22.05.2017)', 'Cabinet of Ministers Resolution No. 304 on further improving the postgraduate education system (22.05.2017)', '内阁第304号决议：进一步完善研究生教育体系的措施（2017年5月22日）'),
  '16702361213743.pdf': d('Çet tili böyiça malakaviy imtihon dasturi (2016)', 'Программа квалификационного экзамена по иностранному языку (2016)', 'Foreign language qualification exam program (2016)', '外语资格考试大纲（2016年）'),
  '16702367330161.pdf': d('Ilmiy-innovatsion işlanmalarni tijoratlaştiriş bölimi töğrisida nizom (2018)', 'Положение об отделе коммерциализации научно-инновационных разработок (2018)', 'Regulation on the Research and Innovation Commercialization Department (2018)', '科研创新成果商业化处条例（2018年）'),
  '16702367877771.doc': d('Prezidentning PF-4958-son Farmoni: oliy öquv yurtidan keyingi ta’lim tizimini yanada takomillaştiriş töğrisida (16.02.2017)', 'Указ Президента № УП-4958 о дальнейшем совершенствовании системы послевузовского образования (16.02.2017)', 'Presidential Decree No. UP-4958 on further improving the postgraduate education system (16.02.2017)', '总统第4958号令：进一步完善研究生教育体系（2017年2月16日）'),
  '16702368216790.pdf': d('Vazirlar Mahkamasi qarori: ilmiy darajaga ega xodimlarga qöşimça haq (30% va 60%) tölaş tartibi (24.12.2019)', 'Постановление Кабинета Министров о порядке доплат (30% и 60%) сотрудникам с учёной степенью (24.12.2019)', 'Cabinet of Ministers resolution on additional pay (30% and 60%) for staff with academic degrees (24.12.2019)', '内阁决议：具有学位人员附加工资（30%和60%）发放办法（2019年12月24日）'),
  '16702368434845.pdf': d('“Forsayt” inkubatsiya va akseleratsiya markazi töğrisida nizom (2020)', 'Положение о Центре инкубации и акселерации «Форсайт» (2020)', 'Regulation on the Foresight Incubation and Acceleration Center (2020)', 'Forsayt孵化与加速中心条例（2020年）'),
  '16702368699617.pdf': null,
  '16702369109580.doc': d('ÖzDJTU doktorantlar uyuşmasi nizomi (2021)', 'Положение об Объединении докторантов УзГУМЯ (2021)', 'Charter of the UzSWLU Doctoral Students’ Association (2021)', '大学博士生协会章程（2021年）'),
  '16702369298066.doc': d('Universitet Kengaşining 10-son bayonnomasidan köçirma: Muvofiqlaştiruvçi kengaş nizomi va tarkibi (28.05.2021)', 'Выписка из протокола № 10 Совета университета: положение и состав Координационного совета (28.05.2021)', 'Extract from University Council minutes No. 10: Coordinating Council regulation and membership (28.05.2021)', '大学理事会第10号会议纪要摘录：协调委员会条例及组成（2021年5月28日）'),
  '16702369303205.doc': null,
  '16862143081502.pdf': d('5-band. Xorijiy safar', 'Пункт 5. Зарубежные командировки', 'Item 5. Foreign travel', '第5条 出国公务'),
  '16862145821244.pdf': d('9-band. Xizmat avtomobillari va uylar', 'Пункт 9. Служебные автомобили и дома', 'Item 9. Service cars and houses', '第9条 公务用车与住房'),
};

/** Lavozimlarning mashina tarjimasi: ARM (axborot-resurs markazi) direktori inglizchada «armiya direktori» bo'lib turgan edi */
export const ROLES: Record<string, string> = {
  'ARMY DIRECTOR': 'Director of the Information Resource Center', 'ДИРЕКТОР АРМ': 'Директор информационно-ресурсного центра',
  'THE LIBRARIAN': 'Librarian', 'CLASS 1 LIBRARIAN': 'Librarian, 1st category', 'БИБЛИОТЕКАРЬ 1 КЛАССА': 'Библиотекарь 1-й категории',
  'HEAD OF THE DEPARTMENT.': 'Head of the Department',
  'Рукаводитель отдела': 'Руководитель отдела', 'Рукаводитель отдела Back office': 'Руководитель отдела Back office', 'методист': 'Методист',
  'Chef specialist': 'Chief Specialist', 'Economist Category-1': 'Economist, 1st category', 'Economist category-1': 'Economist, 1st category', 'Экономист 1-категории': 'Экономист 1-й категории',
  'Documentary specialist': 'Documentalist', 'Chairman Council': 'Chair of the Council', 'Technical Staff': 'Technician',
};

/** Xitoycha lavozimlar: eski saytda yozilmagan. Kalit: o'zbekcha lavozim */
export const ROLES_CN: Record<string, string> = {
  'Menejer': '经理', 'Uslubçi': '教学法专员', 'Bölim boşliği': '部门主任', 'Boş mutaxassis': '首席专员', 'Kasaba uyuşmasi qömitasi raisi': '工会委员会主席', '1-toifali iqtisodçi': '一级经济师',
  'Ta’lim sifatini nazorat qiliş bölimi boş mutaxassisi': '教育质量监控处首席专员', 'Ta’lim sifatini nazorat qiliş bölimi boşliği': '教育质量监控处处长',
  'Qöşma ta’lim dasturlarini muvofiqlaştiriş bölimi boşliği': '联合教育项目协调处处长', 'Bölimining ilmiy tadqiqot işlari böyiça muhandisi': '科研工程师', 'Reja-moliya bölimi boşliği': '计划财务处处长',
  'Inson resurslarini boşqariş bölimi boşliği': '人力资源管理处处长', 'Universiteti kengaşi kotibi': '大学委员会秘书', 'Kengaş raisi': '委员会主席', 'Back office bölim boşliği': '后台服务部主任',
  'Özbekiston davlat jahon tillari universiteti Işlar boşqarmasi boşliği': '大学事务管理局局长', 'Öquv-uslubiy boşqarma boşliği': '教学与教学法管理处处长',
  'Ilmiy innovatsion loyihlar va işlanmalar böyiça muhandis': '科研创新项目工程师', 'Innovatsion va axborot texnologiyalari böyiça muhandis': '创新与信息技术工程师',
  'Yoşlar masalalari va ma’naviy-ma’rifiy işlar böyiça birinçi prorektorning iş yurituvçi kotibi': '主管青年与思想教育工作的第一副校长执行秘书',
  'Registrator ofisi xizmat körsatiş bölimi (Front Office) boşliği': '注册服务处服务部（Front Office）主任', 'Registrator ofisi ma’lumotlar bazasi bölimi (Back Office) boşliği': '注册服务处数据库部（Back Office）主任', 'Registrator ofisi boşliği': '注册服务处处长',
  'Ilmiy innovatsion işlanmalarni tijoratlaştiriş bölimi boşliği': '科研创新成果商业化处处长',
  'Özbekiston davlat jahon tillari universiteti matbuot kotibi – axborot siyosati masalalari böyiça rektor maslahatçisi': '大学新闻秘书、校长信息政策顾问', 'Universitet psixologi': '大学心理咨询师',
  'Ilmiy tadqiqotlar, innovatsiyalar va ilmiy-pedagogik kadrlar tayyorlaş bölimi boşliği': '科研、创新与科教人才培养处处长', 'Texnik xodim': '技术人员', 'Fuqaro va mehnat muhofazasi bölimi boşliği': '民防与劳动保护处处长',
  'Xaridlar bilan işlaş va ta’minot bölimi boşliği': '采购与供应处处长', 'Boşqarma boşliği': '管理处处长', 'Tyutorlar faoliyatini muvofiqlaştiriş bölimi boşliği': '辅导员工作协调处处长', 'Tyutorlar faoliyatini muvoffiqlaştiriş bölimi boşliği': '辅导员工作协调处处长',
  'Axborot-resurs markazi direktori': '信息资源中心主任', 'Buxgalteriya bölimi boşliği': '会计处处长', 'Xalqaro aloqalar bölimi boşliği': '国际关系处处长', 'Karyera markazi': '职业发展中心', 'Devonxona mudiri': '文书处主任',
  'Boş muhandis': '总工程师', 'Boş energetik': '总动力师', 'Pedagog kadrlarni qayta tayyorlaş va ularning malakasini oşiriş tarmoq markazi direktori': '教师再培训与进修行业中心主任',
  'Iqtidorli talabalarning ilmiy-tadqiqot faoliyatini taşkil etiş bölim boşliği': '优秀学生科研活动组织处处长', 'Magistratura bölimi boşliği': '硕士教育处处长', 'Raqamli ta’lim texnologiyalari markazi direktori': '数字教育技术中心主任',
  'Xalqaro reytinglar bilan işlaş bölimi boşliği': '国际排名工作处处长', 'Texnik foydalaniş va xöjalik bölimi boşliği': '技术运营与后勤处处长', 'Front office bölim boşliği': '前台服务部主任', 'Profilaktika katta inspektori': '预防工作高级督察员',
  'Korrupsiyaga qarşi kuraşiş «Komplayens-nazorat» tizimini boşqariş bölimi boşliği': '反腐败合规监督系统管理处处长', 'Yoşlar bilan işlaş, ma’naviyat va ma’rifat bölimi boşliği': '青年工作与思想文化教育处处长', 'Xotin-qizlar maslahat kengaşi raisi': '妇女咨询委员会主席',
};
