import type { Dict } from './i18n';

export type Step = { key: keyof Dict['steps']; pages: string[]; site?: { name: string; url: string } };
/**
 * Bosqichma-bosqich o'qiladigan sahifalar: qaysi bosqichda qaysi sahifa kerak bo'lishi.
 * Ro'yxatda yo'q ichki sahifalar pastda alohida chiqadi, bosqichlardan birortasi topilmasa, sahifa oddiy ro'yxat bo'lib qoladi.
 */
export const ROUTES: Record<string, Step[]> = {
  'qabul-20262027': [
    { key: 'choose', pages: ['dasturlar', 'qabul-fanlari', 'qabul-kvotasi-intro'] },
    { key: 'exam', pages: ['ijodiy-kasbiy-imtihonlar-dasturi-va-baholash-mezonlari', 'ijodiy-kasbiy-imtihonlarni-otkazish-jadvali', 'kozi-ojiz-talabalar-uchun-ijodiy-kasbiy-imtihonlar-dasturi-va-baholash-mezonlari'] },
    { key: 'pay', pages: ['toelov-kontrakt-miqdori', 'super-kontrakt', 'talim-grantlar-soni'] },
    { key: 'register', pages: ['eslatma'], site: { name: 'my.uzbmb.uz', url: 'https://my.uzbmb.uz' } },
  ],
  'xalqaro-talabalar-va-oeqituvcilar-ucun': [
    { key: 'program', pages: ['bakalavriat-talim-yonalishlari', 'magistratura-mutaxassisliklari1', 'doktorantura', 'mustaqil-izlanuvchi', 'qoesma-talim-dasturlari'] },
    { key: 'apply', pages: ['xorijiy-talabalar-uchun-qabul-shartlari', 'qabul-shartlari'], site: { name: 'studyin-uzbekistan.uz', url: 'https://studyin-uzbekistan.uz/universities/35/' } },
    { key: 'visa', pages: ['viza-rasmiylashtirish-va-vaqtincha-royxatga-olish'] },
    { key: 'arrive', pages: ['saroitlar', 'toskent-haqida', 'til-oqitish-markazi', 'summer-camp', 'universitet-haqida'] },
  ],
};

/** Matni o'rniga shu bosqichdagi ta'lim dasturlari ro'yxati chiqadigan sahifalar */
export const PROGRAM_PAGES: Record<string, 'bachelor' | 'master'> = {
  bakalavriat: 'bachelor', magistratura: 'master', 'bakalavriat-talim-yonalishlari': 'bachelor', 'magistratura-mutaxassisliklari1': 'master',
};
