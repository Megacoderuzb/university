import type { I18n } from './schema.js';

const defence = (at: string, uz: string, ru: string, latin: string): { title: I18n; eventAt: string } => ({ eventAt: at, title: {
  uz: `${uz}: dissertatsiya işining kafedra muhokamasi`, ru: `${ru}: обсуждение диссертации на кафедре`,
  en: `${latin}: department discussion of the dissertation`, cn: `${latin}：博士学位论文讨论会`,
} });

/**
 * Eski saytdan ko'chgan xabarlarning sarlavhasi: BOSH HARFLAR oddiy yozuvga o'tadi, bir xil nomli muhokamalarda kimniki ekani ko'rinadi.
 * Ism va vaqtlar shu e'lonlarning o'z matnidan olingan. Kalit: manzildagi oxirgi raqam.
 */
export const POST_NAMES: Record<string, { title: I18n; eventAt?: string }> = {
  1797924473: { title: { uz: 'ÖzDJTU talabasi Özbekiston çempioni!', ru: 'Студент УзГУМЯ — чемпион Узбекистана!', en: 'UzSWLU student is the champion of Uzbekistan!' } },
  1797923929: { title: { uz: 'Maktablar bilan hamkorlik doirasida trening va mahorat darslari', ru: 'Тренинги и мастер-классы в рамках сотрудничества со школами', en: 'Training sessions and masterclasses as part of cooperation with schools' } },
  1797666305: { title: { uz: 'Ta’lim texnologiyalari böyiça xalqaro uçraşuv bölib ötdi', ru: 'Состоялась международная встреча по вопросам образовательных технологий', en: 'International meeting on educational technologies held' } },
  1797666081: { title: { uz: 'Xalqaro akademik hamkorlik — ta’lim va ilm-fan rivoji yölida', ru: 'Международное академическое сотрудничество — на пути развития образования и науки', en: 'International academic cooperation: advancing education and science' } },
  1797665675: { title: { uz: 'ÖzDJTU öqituvçisi Turkiyadagi xalqaro konferensiyada ma’ruza qildi', ru: 'Преподаватель УзГУМЯ выступил с докладом на международной конференции в Турции', en: 'UzSWLU lecturer delivers a presentation at an international conference in Turkey' } },
  1797665137: { title: { uz: 'ÖzDJTUda «Millat şavkati» kitobi taqdimoti va ziyolilar muloqoti bölib ötdi', ru: 'В УзГУМЯ состоялись презентация книги «Миллат шавкати» и встреча интеллигенции', en: 'UzSWLU hosts presentation of the book “Millat Shavkati” and a meeting of intellectuals' } },
  1797664830: { title: { uz: 'Rektorning Xalqaro jurnalistika fakultetida sayyor qabuli ötkazildi', ru: 'Выездной приём ректора прошёл на факультете международной журналистики', en: 'Rector holds an off-site meeting at the Faculty of International Journalism' } },
  1797664239: { title: { uz: 'Boşlanğiç sinf öquvçilarining maktabga moslaşuv jarayoni böyiça maşğulot taşkil etildi', ru: 'Организовано занятие по адаптации учащихся начальных классов к школе', en: 'A session on primary school pupils’ adaptation to school was organized' } },
  1797663922: { title: { uz: 'ÖzDJTU rahbariyati qişki ta’tilga yöl olayotgan talabalarni kuzatib qöydi', ru: 'Руководство УзГУМЯ проводило студентов, отправляющихся на зимние каникулы', en: 'UzSWLU leadership sees off students departing for winter break' } },
  1798021593: { title: { uz: '“UzSWLU himoya bot” işga tuşirildi', ru: 'Запущен «UzSWLU himoya bot»', en: '“UzSWLU himoya bot” has been launched', cn: '“UzSWLU himoya bot”正式上线' } },
  1797688987: { title: { uz: '2026-yil uçun izlanuvçilar faoliyati samaradorligi monitoringi' } },
  1797509971: { eventAt: '2026-12-18T11:00:00+05:00', title: { uz: 'Rektorning Xalqaro jurnalistika fakultetida sayyor qabuli ötkaziladi', ru: 'На факультете международной журналистики состоится выездной приём ректора', en: 'Rector to hold an off-site reception at the Faculty of International Journalism' } },
  1797853979: defence('2026-12-25T11:00:00+05:00', 'Qurbonova Nilufar Nasriddinovna', 'Курбонова Нилуфар Насриддиновна', 'Qurbonova Nilufar Nasriddinovna'),
  1797851484: defence('2026-12-25T09:00:00+05:00', 'Ne’matova Farida Kamol qizi', 'Неъматова Фарида Камол кизи', 'Ne’matova Farida Kamol qizi'),
  1797682121: defence('2026-12-29T12:00:00+05:00', 'Rustamov Feruz Ravşan öğli', 'Рустамов Феруз Равшан угли', 'Rustamov Feruz Ravshan o‘g‘li'),
  1797591957: { eventAt: '2026-12-21T14:00:00+05:00', title: { uz: 'Sattorova Maftuna Şavkatovna: yetakçi taşkilotda dissertatsiya muhokamasi', ru: 'Сатторова Мафтуна Шавкатовна: обсуждение диссертации в ведущей организации', en: 'Sattorova Maftuna Shavkatovna: discussion of the dissertation by the leading organization', cn: 'Sattorova Maftuna Shavkatovna：牵头单位学位论文讨论会' } },
  1797588562: defence('2026-12-23T14:30:00+05:00', 'Samanova Şaxlo Baxtiyarovna', 'Саманова Шахло Бахтияровна', 'Samanova Shaxlo Baxtiyarovna'),
  1797586892: defence('2026-12-28T14:00:00+05:00', 'Juraqulov Ğulomjon Hamrayeviç', 'Журакулов Гуломжон Хамраевич', 'Juraqulov Gulomjon Hamrayevich'),
  1797508662: defence('2026-12-21T14:00:00+05:00', 'Nazaraliyev Baxrom Ilxom öğli', 'Назаралиев Бахром Илхом угли', 'Nazaraliyev Bakhrom Ilkhom ugli'),
};
