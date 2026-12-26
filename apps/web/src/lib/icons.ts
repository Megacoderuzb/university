import {
  Accessibility, Award, BadgeCheck, Banknote, BookMarked, BookOpen, Briefcase, Building2, CalendarDays, Calculator, Clapperboard, ClipboardList, Compass, Cpu, Droplets, Dumbbell, FileText, FlaskConical, Folder,
  Gavel, Globe, GraduationCap, HandHeart, Handshake, HeartPulse, Languages, Leaf, Library, Lightbulb, MapPin, Megaphone, MessageSquare, Mic, Network, Newspaper, PenLine, Plane, Recycle, Rocket, Scale, School,
  ShieldCheck, Sprout, Sun, Tent, Theater, TramFront, Trophy, UserCheck, Users, Wallet, type LucideIcon,
} from 'lucide-react';

/** Sahifa manzilidagi so'zga qarab belgi: ro'yxatlar bir xil qatorlar bo'lib ko'rinmasin. Birinchi mos kelgani ishlaydi */
const BY: [RegExp, LucideIcon][] = [
  [/\/rektorat$|tuzilma|\/boelimlar$/, Network], [/\/fakultet/, GraduationCap], [/\/staff$/, Users], [/kelajakka|karyera/, Briefcase], [/devonxona|xarid/, ClipboardList], [/ishlar-boshqarma|binolar/, Building2], [/registrator/, UserCheck], [/kasaba|mahsulot|profilaktika/, ShieldCheck],
  [/kozi-ojiz|imkoniyati/, Accessibility], [/korrupsiya/, ShieldCheck], [/kvota|taqsimot/, ClipboardList], [/kontrakt|tolov|toelov|narx/, Wallet], [/grant|stipend|moliya|buxgalter|xisob|sarmoya|byudjet/, Banknote],
  [/jadval|tadbir|kunlari|taqvim|reja/, CalendarDays], [/qoshma|qoesma|hamkor|memorandum/, Handshake], [/viza|safar|summer|almashin/, Plane], [/akkredit|sertifikat|sifat/, BadgeCheck], [/reyting|tanlov|yutuq|olimpiad/, Trophy],
  [/video|kino/, Clapperboard], [/kutubxona|axborot-resurs/, Library], [/darslik|adabiyot|kitob|manba/, BookOpen], [/jurnal|nashr|maqola/, Newspaper], [/konferensiya|anjuman|forum|kengash/, Mic],
  [/doktorant|phd|dsc|izlanuvc|ilmiy|tadqiqot|laborator/, FlaskConical], [/innovatsi|startap|loyiha/, Lightbulb], [/kelajakka|karyera|vakansiya|ish-orin|mehnat/, Briefcase], [/magistr|bakalavr|dastur|yonalish|mutaxassis/, GraduationCap],
  [/imtihon|baholash|mezon|test/, PenLine], [/fanlari|fan-/, Calculator], [/qabul|abituriyent/, UserCheck], [/raqamli|texnologiya|kompyuter|elektron/, Cpu], [/til-|tillar|tili|lingv|tarjima/, Languages], [/xorij|xalqaro|international/, Globe],
  [/yotoqxona|bino|saroit|qulaylik|kampus|infratuzilma/, Building2], [/toskent|manzil|hudud/, MapPin], [/tuzilma/, Network], [/nizom|qonun|huquq|adolat/, Scale], [/qaror|buyruq|meyoriy|siyosat/, Gavel], [/maktab|litsey|oquvchi/, School],
  [/suv/, Droplets], [/energiya|quyosh/, Sun], [/chiqindi|istemol/, Recycle], [/transport/, TramFront], [/yashil|iqlim|eko|ekotizim/, Leaf], [/ochlik|qashshoq|xayriya|volontyor|gender|xotin|tengsiz|tenglik/, HandHeart], [/soglik|salomat|tibb|psixolog/, HeartPulse], [/sport/, Dumbbell],
  [/madaniy|manaviy|marifat|teatr|togarak|klub/, Theater], [/lager|yozgi/, Tent], [/yoshlar|yoslar|talaba|tyutor|bitiruv|xodim|inson/, Users], [/matbuot|yangilik|elon/, Megaphone], [/murojaat|savol|aloqa|boglan/, MessageSquare], [/markaz/, Compass], [/tarix/, BookMarked], [/rivoj|barqaror/, Sprout], [/mukofot|faxr/, Award], [/tadbirkor|biznes/, Rocket],
];
export type Kind = 'docs' | 'pages' | 'people';
/** `kind`: manzildan hech narsa bilinmasa, ichida nima borligiga qarab */
export const iconOf = (to: string, kind?: Kind): LucideIcon => BY.find(([re]) => re.test(to.toLowerCase()))?.[1] ?? (kind === 'docs' ? FileText : kind === 'people' ? Users : Folder);
