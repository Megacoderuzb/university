import type { Metadata } from 'next';
import { PageHead } from '@/components/ui';
import { Cookie, FileText, Lock, Target, UserCheck } from 'lucide-react';
import { loc, type LP } from '@/lib/api';
import { dict, type Locale } from '@/lib/i18n';

export const generateMetadata = async ({ params }: LP): Promise<Metadata> => ({ title: dict(loc((await params).locale)).privacy });

/** Matn tizim haqiqatda nima qilishini yozadi. Chop etishdan oldin universitet yuristi tasdiqlashi kerak. */
const TEXT: Record<Locale, [string, string][]> = {
  uz: [
    ['Qanday maʼlumot yiğiladi', 'Saytni öqiş uçun hech qanday maʼlumot kiritiş şart emas. Virtual qabulxona orqali murojaat yuborganingizda familiya, ism, şarif, yaşaş manzili, telefon, ixtiyoriy elektron poçta va murojaat matni olinadi. Pasport maʼlumotlari söralmaydi.'],
    ['Nima uçun', 'Bu maʼlumotlar faqat murojaatingizni röyxatga oliş, körib çiqiş va javob beriş uçun işlatiladi. Asos: “Jismoniy va yuridik şaxslarning murojaatlari töğrisida”gi hamda “Şaxsga doir maʼlumotlar töğrisida”gi qonunlar.'],
    ['Qanday saqlanadi', 'Ism, manzil, telefon, poçta, murojaat matni va javob bazada şifrlangan holda turadi. Ularni faqat murojaatlar bilan işlaşga masʼul xodimlar köra oladi, har bir oçiş jurnalga yoziladi.'],
    ['Cookie', 'Sayt taşrif buyuruvçilarni kuzatmaydi va reklama cookie’larini işlatmaydi. Matn ölçami va kontrast sozlamalari faqat sizning brauzeringizda saqlanadi.'],
    ['Huquqlaringiz', 'Siz öz maʼlumotlaringiz bilan tanişiş, ularni tuzatişni söraş yoki rozilikni qaytarib oliş huquqiga egasiz. Buning uçun uzdjtu@uzswlu.uz manziliga yozing.'],
  ],
  ru: [
    ['Какие данные собираются', 'Для чтения сайта вводить данные не нужно. При подаче обращения через виртуальную приёмную мы получаем фамилию, имя, отчество, адрес проживания, телефон, электронную почту (по желанию) и текст обращения. Паспортные данные не запрашиваются.'],
    ['Зачем', 'Данные используются только для регистрации и рассмотрения обращения и ответа на него. Основание: законы «Об обращениях физических и юридических лиц» и «О персональных данных».'],
    ['Как хранятся', 'Имя, адрес, телефон, почта, текст обращения и ответ хранятся в базе в зашифрованном виде. Их видят только сотрудники, ответственные за работу с обращениями, и каждый просмотр записывается в журнал.'],
    ['Cookie', 'Сайт не отслеживает посетителей и не использует рекламные cookie. Настройки размера текста и контраста хранятся только в вашем браузере.'],
    ['Ваши права', 'Вы можете ознакомиться со своими данными, попросить исправить их или отозвать согласие. Напишите на uzdjtu@uzswlu.uz.'],
  ],
  en: [
    ['What we collect', 'You can read this site without entering any data. When you send an appeal through the virtual reception we receive your full name, home address, phone, optional email and the text of the appeal. Passport details are not requested.'],
    ['Why', 'The data is used only to register, review and answer your appeal, under the laws of Uzbekistan on appeals of individuals and legal entities and on personal data.'],
    ['How it is stored', 'Your name, address, phone, email, appeal and the answer are stored encrypted. Only staff responsible for appeals can see them, and every view is logged.'],
    ['Cookies', 'The site does not track visitors or use advertising cookies. Text size and contrast settings are kept only in your browser.'],
    ['Your rights', 'You can ask to see or correct your data, or withdraw your consent. Write to uzdjtu@uzswlu.uz.'],
  ],
  cn: [
    ['收集的信息', '浏览本网站无需提供任何信息。通过网上接待室提交诉求时，我们会收到您的姓名、居住地址、电话、电子邮箱（选填）和诉求内容。我们不要求提供护照信息。'],
    ['用途', '这些信息仅用于登记、办理和答复您的诉求，依据乌兹别克斯坦关于自然人和法人诉求以及个人信息的法律。'],
    ['存储方式', '姓名、地址、电话、邮箱、诉求内容和答复均加密存储。只有负责办理诉求的工作人员可以查看，每次查看都会记录。'],
    ['Cookie', '本网站不跟踪访客，也不使用广告 Cookie。字号和对比度设置仅保存在您的浏览器中。'],
    ['您的权利', '您可以要求查看或更正您的信息，或撤回同意。请发邮件至 uzdjtu@uzswlu.uz。'],
  ],
};

const ICONS = [FileText, Target, Lock, Cookie, UserCheck];
/** Matndagi pochta manzili bosiladigan bo'ladi */
const linkMail = (t: string) => t.split(/([\w.]+@[\w.]+\w)/).map((x, i) => (i % 2 ? <a key={i} href={`mailto:${x}`}>{x}</a> : x));

export default async function Privacy({ params }: LP) {
  const l = loc((await params).locale), d = dict(l);
  return (
    <>
      <PageHead l={l} d={d} title={d.privacy} crumbs={[{ name: d.privacy }]} shot="hujjat" />
      <div className="wrap grid gap-5 pt-10 md:grid-cols-2 lg:pt-14">
        {TEXT[l].map(([h, p], i) => { const Icon = ICONS[i]!; return <section key={h} className="rounded-2xl bg-mist p-6 first:md:col-span-2 sm:p-8"><span aria-hidden className="grid size-12 place-items-center rounded-xl bg-leaf text-pine"><Icon size={22} strokeWidth={1.75} /></span><h2 className="mt-5 text-2xl leading-tight">{h}</h2><div className="prose mt-3"><p>{linkMail(p)}</p></div></section>; })}
      </div>
    </>
  );
}
