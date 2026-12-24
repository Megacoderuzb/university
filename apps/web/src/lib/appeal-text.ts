import type { Locale } from './i18n';

const uz = {
  title: 'Virtual qabulxona', intro: 'Ariza va şikoyatlar 15 kun içida, takliflar bir oygaça körib çiqiladi. Yuborgandan söng raqam va kod olasiz, ular bilan javobni şu sahifada kuzatasiz.',
  send: 'Murojaat yuboriş', track: 'Javobni kuzatiş', type: 'Murojaat turi', types: { ariza: 'Ariza', shikoyat: 'Şikoyat', taklif: 'Taklif' }, to: 'Kimga',
  tos: { study: 'Öquv işlari böyiça prorektor', youth: 'Yoşlar masalalari va ma’naviy-ma’rifiy işlar böyiça birinçi prorektor', science: 'Ilmiy işlar va innovatsiyalar böyiça prorektor', international: 'Xalqaro hamkorlik böyiça prorektor', finance: 'Moliya-iqtisod işlari böyiça prorektor' },
  name: 'Familiya, ism, şarif', address: 'Yaşaş manzili', why: 'Qonunga köra ism va manzilsiz murojaat anonim hisoblanadi va körib çiqilmaydi.', phone: 'Telefon', email: 'Elektron poçta (ixtiyoriy)', text: 'Murojaat matni',
  consent: 'Şaxsiy maʼlumotlarim murojaatni körib çiqiş uçun qayta işlanişiga roziman.', policy: 'Maxfiylik siyosati', submit: 'Yuboriş', sending: 'Yuborilmoqda…',
  done: 'Murojaatingiz qabul qilindi', number: 'Murojaat raqami', code: 'Kuzatuv kodi', due: 'Javob muddati', keep: 'Kodni saqlab qöying. U faqat hozir körsatiladi va uni qayta tiklab bölmaydi.', copy: 'Nusxalaş', copied: 'Nusxalandi', again: 'Yangi murojaat',
  check: 'Tekşiriş', state: 'Holati', sent: 'Yuborilgan sana', answer: 'Javob', states: { new: 'Qabul qilingan', in_review: 'Körib çiqilmoqda', extended: 'Muddat uzaytirilgan', answered: 'Javob berilgan', rejected: 'Körmasdan qoldirilgan' },
  fix: 'Belgilangan maydonlarni tekşiring.', wrong: 'Raqam yoki kod notöğri.', many: 'Söröv köpayib ketdi. Birozdan söng urinib köring.', fail: 'Yuborib bölmadi. Internetni tekşirib, qayta urinib köring.', bad: 'Bu maydonni tekşiring', hotline: 'Şoşilinç holatda işonç telefoniga qönğiroq qiling:',
};
type T = typeof uz;
const ru: T = {
  title: 'Виртуальная приёмная', intro: 'Заявления и жалобы рассматриваются в течение 15 дней, предложения — до одного месяца. После отправки вы получите номер и код, по которым ответ можно посмотреть на этой странице.',
  send: 'Подать обращение', track: 'Узнать ответ', type: 'Вид обращения', types: { ariza: 'Заявление', shikoyat: 'Жалоба', taklif: 'Предложение' }, to: 'Кому',
  tos: { study: 'Проректор по учебной работе', youth: 'Первый проректор по делам молодёжи и духовно-просветительской работе', science: 'Проректор по научной работе и инновациям', international: 'Проректор по международному сотрудничеству', finance: 'Проректор по финансово-экономическим вопросам' },
  name: 'Фамилия, имя, отчество', address: 'Адрес проживания', why: 'По закону обращение без имени и адреса считается анонимным и не рассматривается.', phone: 'Телефон', email: 'Электронная почта (необязательно)', text: 'Текст обращения',
  consent: 'Согласен(на) на обработку персональных данных для рассмотрения обращения.', policy: 'Политика конфиденциальности', submit: 'Отправить', sending: 'Отправляется…',
  done: 'Обращение принято', number: 'Номер обращения', code: 'Код для отслеживания', due: 'Срок ответа', keep: 'Сохраните код. Он показывается только сейчас, восстановить его нельзя.', copy: 'Копировать', copied: 'Скопировано', again: 'Новое обращение',
  check: 'Проверить', state: 'Статус', sent: 'Дата отправки', answer: 'Ответ', states: { new: 'Принято', in_review: 'Рассматривается', extended: 'Срок продлён', answered: 'Ответ дан', rejected: 'Оставлено без рассмотрения' },
  fix: 'Проверьте отмеченные поля.', wrong: 'Неверный номер или код.', many: 'Слишком много запросов. Попробуйте немного позже.', fail: 'Не удалось отправить. Проверьте интернет и повторите.', bad: 'Проверьте это поле', hotline: 'В срочных случаях звоните по телефону доверия:',
};
const en: T = {
  title: 'Virtual reception', intro: 'Applications and complaints are reviewed within 15 days, proposals within one month. After sending you get a number and a code to read the answer on this page.',
  send: 'Send an appeal', track: 'Check the answer', type: 'Type of appeal', types: { ariza: 'Application', shikoyat: 'Complaint', taklif: 'Proposal' }, to: 'Addressed to',
  tos: { study: 'Vice-Rector for Academic Affairs', youth: 'First Vice-Rector for Youth and Spiritual-Educational Affairs', science: 'Vice-Rector for Research and Innovation', international: 'Vice-Rector for International Cooperation', finance: 'Vice-Rector for Finance and Economics' },
  name: 'Full name', address: 'Home address', why: 'By law, an appeal without a name and address is anonymous and is not considered.', phone: 'Phone', email: 'Email (optional)', text: 'Your appeal',
  consent: 'I agree to the processing of my personal data for reviewing this appeal.', policy: 'Privacy policy', submit: 'Send', sending: 'Sending…',
  done: 'Your appeal has been received', number: 'Appeal number', code: 'Tracking code', due: 'Answer due by', keep: 'Save this code. It is shown only now and cannot be recovered.', copy: 'Copy', copied: 'Copied', again: 'New appeal',
  check: 'Check', state: 'Status', sent: 'Sent on', answer: 'Answer', states: { new: 'Received', in_review: 'Under review', extended: 'Deadline extended', answered: 'Answered', rejected: 'Not considered' },
  fix: 'Check the marked fields.', wrong: 'The number or code is wrong.', many: 'Too many requests. Try again a little later.', fail: 'Could not send. Check your connection and try again.', bad: 'Check this field', hotline: 'In urgent cases call the hotline:',
};
const cn: T = {
  title: '网上接待室', intro: '申请和投诉在15天内办理，建议在一个月内办理。提交后您将获得编号和查询码，可在本页查看答复。',
  send: '提交诉求', track: '查询答复', type: '诉求类型', types: { ariza: '申请', shikoyat: '投诉', taklif: '建议' }, to: '受理人',
  tos: { study: '教学副校长', youth: '青年事务与思想教育第一副校长', science: '科研与创新副校长', international: '国际合作副校长', finance: '财务与经济副校长' },
  name: '姓名', address: '居住地址', why: '依法规定，未注明姓名和地址的诉求视为匿名，不予受理。', phone: '电话', email: '电子邮箱（选填）', text: '诉求内容',
  consent: '我同意为办理本诉求而处理我的个人信息。', policy: '隐私政策', submit: '提交', sending: '提交中…',
  done: '您的诉求已受理', number: '编号', code: '查询码', due: '答复期限', keep: '请保存查询码。它仅显示一次，无法找回。', copy: '复制', copied: '已复制', again: '新的诉求',
  check: '查询', state: '状态', sent: '提交日期', answer: '答复', states: { new: '已受理', in_review: '办理中', extended: '已延期', answered: '已答复', rejected: '不予受理' },
  fix: '请检查标出的字段。', wrong: '编号或查询码有误。', many: '请求过多，请稍后再试。', fail: '提交失败，请检查网络后重试。', bad: '请检查此字段', hotline: '紧急情况请拨打热线：',
};
export const appealText = (l: Locale): T => ({ uz, ru, en, cn })[l];
export type AppealText = T;
