import type { Locale } from './i18n';

const uz = {
  title: 'Virtual qabulxona', intro: 'Universitet rahbariyatiga murojaat yuboring va javobini şu yerda kuzating.',
  send: 'Murojaat yuboriş', track: 'Javobni kuzatiş', what: 'Murojaatingiz', who: 'Özingiz haqingizda',
  type: 'Murojaat turi',
  /** Nomi, qonundagi ta'rifi va ko'rib chiqish muddati (O'RQ-445, 3- va 28-moddalar) */
  types: {
    ariza: ['Ariza', 'Huquqingizdan foydalanişga yordam söraysiz.', '15 kun içida'],
    shikoyat: ['Şikoyat', 'Buzilgan huquqingizni tiklaşni talab qilasiz.', '15 kun içida'],
    taklif: ['Taklif', 'Universitet işini yaxşilaşga tavsiya berasiz.', 'Bir oygaça'],
  } as Record<'ariza' | 'shikoyat' | 'taklif', string[]>,
  to: 'Kimga',
  tos: { study: 'Öquv işlari böyiça prorektor', youth: 'Yoşlar masalalari va ma’naviy-ma’rifiy işlar böyiça birinçi prorektor', science: 'Ilmiy işlar va innovatsiyalar böyiça prorektor', international: 'Xalqaro hamkorlik böyiça prorektor', finance: 'Moliya-iqtisod işlari böyiça prorektor' },
  name: 'Familiya, ism, şarif', address: 'Yaşaş manzili', why: 'Qonunga köra ism va manzilsiz murojaat anonim hisoblanadi va körib çiqilmaydi.', phone: 'Telefon', email: 'Elektron poçta (ixtiyoriy)', text: 'Murojaat matni', least: 'Kamida 20 ta belgi',
  consent: 'Şaxsiy ma’lumotlarim murojaatni körib çiqiş uçun qayta işlanişiga roziman.', policy: 'Maxfiylik siyosati', submit: 'Yuboriş', sending: 'Yuborilmoqda…',
  done: 'Murojaatingiz qabul qilindi', number: 'Murojaat raqami', code: 'Kuzatuv kodi', due: 'Javob muddati', keep: 'Raqam va kodni saqlab qöying. Kod faqat hozir körsatiladi, uni qayta tiklab bölmaydi.', copy: 'Nusxalaş', copied: 'Nusxalandi', again: 'Yangi murojaat',
  trackHint: 'Murojaat yuborilganda berilgan raqam va kodni yozing.', check: 'Tekşiriş', answer: 'Javob', states: { new: 'Qabul qilindi', in_review: 'Körib çiqilmoqda', extended: 'Muddati uzaytirildi', answered: 'Javob berildi', rejected: 'Körmasdan qoldirildi' },
  fix: 'Belgilangan maydonlarni tekşiring.', wrong: 'Raqam yoki kod notöğri.', many: 'Söröv köpayib ketdi. Birozdan söng urinib köring.', fail: 'Yuborib bölmadi. Internetni tekşirib, qayta urinib köring.',
  bad: {
    type: 'Murojaat turini tanlang.', addressee: 'Murojaat kimga yuborilişini tanlang.', text: 'Murojaat matnini yozing, kamida 20 ta belgi.', fullName: 'Familiya, ism va şarifingizni töliq yozing.',
    address: 'Yaşaş manzilingizni yozing.', phone: 'Telefon raqamini töliq yozing, masalan +998 90 123 45 67.', email: 'Manzilni tekşiring, u ism@mail.uz körinişida böladi.', consent: 'Rozilik bildirmasangiz, murojaatni yuborib bölmaydi.',
  },
  how: 'Qanday körib çiqiladi', hows: ['Yuborganingizdan keyin raqam va kuzatuv kodi beriladi.', 'Ariza va şikoyat 15 kun içida, taklif bir oygaça körib çiqiladi. Qöşimça tekşiriş kerak bölsa, ariza va şikoyat muddati bir oygaça uzayadi.', 'Javobni raqam va kod bilan şu sahifada öqiysiz.'],
  law: 'Murojaatlar töğrisidagi qonun', call: 'Telefon orqali yoki şaxsan', days: 'Rahbariyatning qabul kunlari',
};
type T = typeof uz;
const ru: T = {
  title: 'Виртуальная приёмная', intro: 'Отправьте обращение руководству университета и следите за ответом здесь.',
  send: 'Подать обращение', track: 'Узнать ответ', what: 'Ваше обращение', who: 'О вас',
  type: 'Вид обращения',
  types: {
    ariza: ['Заявление', 'Вы просите помочь в реализации ваших прав.', 'В течение 15 дней'],
    shikoyat: ['Жалоба', 'Вы требуете восстановить нарушенное право.', 'В течение 15 дней'],
    taklif: ['Предложение', 'Вы советуете, как улучшить работу университета.', 'До одного месяца'],
  },
  to: 'Кому',
  tos: { study: 'Проректор по учебной работе', youth: 'Первый проректор по делам молодёжи и духовно-просветительской работе', science: 'Проректор по научной работе и инновациям', international: 'Проректор по международному сотрудничеству', finance: 'Проректор по финансово-экономическим вопросам' },
  name: 'Фамилия, имя, отчество', address: 'Адрес проживания', why: 'По закону обращение без имени и адреса считается анонимным и не рассматривается.', phone: 'Телефон', email: 'Электронная почта (необязательно)', text: 'Текст обращения', least: 'Не менее 20 знаков',
  consent: 'Согласен(на) на обработку персональных данных для рассмотрения обращения.', policy: 'Политика конфиденциальности', submit: 'Отправить', sending: 'Отправляется…',
  done: 'Обращение принято', number: 'Номер обращения', code: 'Код для отслеживания', due: 'Срок ответа', keep: 'Сохраните номер и код. Код показывается только сейчас, восстановить его нельзя.', copy: 'Копировать', copied: 'Скопировано', again: 'Новое обращение',
  trackHint: 'Введите номер и код, которые вы получили при отправке обращения.', check: 'Проверить', answer: 'Ответ', states: { new: 'Принято', in_review: 'Рассматривается', extended: 'Срок продлён', answered: 'Ответ дан', rejected: 'Оставлено без рассмотрения' },
  fix: 'Проверьте отмеченные поля.', wrong: 'Неверный номер или код.', many: 'Слишком много запросов. Попробуйте немного позже.', fail: 'Не удалось отправить. Проверьте интернет и повторите.',
  bad: {
    type: 'Выберите вид обращения.', addressee: 'Выберите, кому отправить обращение.', text: 'Напишите текст обращения, не менее 20 знаков.', fullName: 'Напишите фамилию, имя и отчество полностью.',
    address: 'Напишите адрес проживания.', phone: 'Напишите номер полностью, например +998 90 123 45 67.', email: 'Проверьте адрес, он должен быть вида name@mail.uz.', consent: 'Без согласия обращение отправить нельзя.',
  },
  how: 'Как рассматривают обращения', hows: ['После отправки вы получите номер и код для отслеживания.', 'Заявления и жалобы рассматриваются в течение 15 дней, предложения до одного месяца. Если нужна дополнительная проверка, срок по заявлению или жалобе продлевается до месяца.', 'Ответ можно прочитать на этой странице по номеру и коду.'],
  law: 'Закон об обращениях', call: 'По телефону или лично', days: 'Дни приёма руководства',
};
const en: T = {
  title: 'Virtual reception', intro: 'Send an appeal to the university leadership and follow the answer here.',
  send: 'Send an appeal', track: 'Check the answer', what: 'Your appeal', who: 'About you',
  type: 'Type of appeal',
  types: {
    ariza: ['Application', 'You ask for help in exercising your rights.', 'Within 15 days'],
    shikoyat: ['Complaint', 'You ask for a violated right to be restored.', 'Within 15 days'],
    taklif: ['Proposal', 'You suggest how the university can work better.', 'Up to one month'],
  },
  to: 'Addressed to',
  tos: { study: 'Vice-Rector for Academic Affairs', youth: 'First Vice-Rector for Youth and Spiritual-Educational Affairs', science: 'Vice-Rector for Research and Innovation', international: 'Vice-Rector for International Cooperation', finance: 'Vice-Rector for Finance and Economics' },
  name: 'Full name', address: 'Home address', why: 'By law, an appeal without a name and address is anonymous and is not considered.', phone: 'Phone', email: 'Email (optional)', text: 'Text of your appeal', least: 'At least 20 characters',
  consent: 'I agree to the processing of my personal data for reviewing this appeal.', policy: 'Privacy policy', submit: 'Send', sending: 'Sending…',
  done: 'Your appeal has been received', number: 'Appeal number', code: 'Tracking code', due: 'Answer due by', keep: 'Save the number and the code. The code is shown only now and cannot be recovered.', copy: 'Copy', copied: 'Copied', again: 'New appeal',
  trackHint: 'Enter the number and the code you received when you sent the appeal.', check: 'Check', answer: 'Answer', states: { new: 'Received', in_review: 'Under review', extended: 'Deadline extended', answered: 'Answered', rejected: 'Not considered' },
  fix: 'Check the marked fields.', wrong: 'The number or code is wrong.', many: 'Too many requests. Try again a little later.', fail: 'Could not send. Check your connection and try again.',
  bad: {
    type: 'Choose the type of appeal.', addressee: 'Choose who the appeal is addressed to.', text: 'Write your appeal, at least 20 characters.', fullName: 'Write your first and last name in full.',
    address: 'Write your home address.', phone: 'Write the full number, for example +998 90 123 45 67.', email: 'Check the address, it should look like name@mail.uz.', consent: 'The appeal cannot be sent without your consent.',
  },
  how: 'How appeals are reviewed', hows: ['After sending you get a number and a tracking code.', 'Applications and complaints are reviewed within 15 days, proposals within one month. If more checks are needed, the period for an application or complaint is extended to one month.', 'You read the answer on this page with the number and the code.'],
  law: 'Law on appeals', call: 'By phone or in person', days: 'Reception days of the leadership',
};
const cn: T = {
  title: '网上接待室', intro: '向学校领导提交诉求，并在此查看答复。',
  send: '提交诉求', track: '查询答复', what: '您的诉求', who: '您的信息',
  type: '诉求类型',
  types: {
    ariza: ['申请', '请求协助行使您的权利。', '15天内'],
    shikoyat: ['投诉', '要求恢复被侵犯的权利。', '15天内'],
    taklif: ['建议', '就改进学校工作提出建议。', '一个月内'],
  },
  to: '受理人',
  tos: { study: '教学副校长', youth: '青年事务与思想教育第一副校长', science: '科研与创新副校长', international: '国际合作副校长', finance: '财务与经济副校长' },
  name: '姓名', address: '居住地址', why: '依法规定，未注明姓名和地址的诉求视为匿名，不予受理。', phone: '电话', email: '电子邮箱（选填）', text: '诉求内容', least: '至少20个字符',
  consent: '我同意为办理本诉求而处理我的个人信息。', policy: '隐私政策', submit: '提交', sending: '提交中…',
  done: '您的诉求已受理', number: '编号', code: '查询码', due: '答复期限', keep: '请保存编号和查询码。查询码仅在此时显示一次，无法找回。', copy: '复制', copied: '已复制', again: '新的诉求',
  trackHint: '请输入提交诉求时获得的编号和查询码。', check: '查询', answer: '答复', states: { new: '已受理', in_review: '办理中', extended: '已延期', answered: '已答复', rejected: '不予受理' },
  fix: '请检查标出的字段。', wrong: '编号或查询码有误。', many: '请求过多，请稍后再试。', fail: '提交失败，请检查网络后重试。',
  bad: {
    type: '请选择诉求类型。', addressee: '请选择受理人。', text: '请填写诉求内容，至少20个字符。', fullName: '请填写完整姓名（姓和名之间留空格）。',
    address: '请填写居住地址。', phone: '请填写完整号码，例如 +998 90 123 45 67。', email: '请检查邮箱地址，格式应为 name@mail.uz。', consent: '未经同意无法提交诉求。',
  },
  how: '办理流程', hows: ['提交后您将获得编号和查询码。', '申请和投诉在15天内办理，建议在一个月内办理。如需进一步核查，申请和投诉的期限可延长至一个月。', '凭编号和查询码可在本页查看答复。'],
  law: '《公民和法人诉求法》', call: '电话或当面反映', days: '校领导接待日',
};
export const appealText = (l: Locale): T => ({ uz, ru, en, cn })[l];
export type AppealText = T;
