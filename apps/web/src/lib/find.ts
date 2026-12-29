/** API'dagi normalize bilan bir xil (api: common/text.ts) */
const KIRILL: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
const latin = (s: string) => (/[\u0400-\u04FF]/.test(s) ? s.replace(/(?<!\p{L})е/gu, 'ye').replace(/[\u0400-\u04FF]/g, (c) => KIRILL[c] ?? c) : s);
/** Ro'yxat ichidan qidirish uchun bir xil ko'rinish: ö va o‘, ş va sh, lotin va kirill farq qilmaydi */
export const simple = (s: string) => latin(s.toLowerCase().normalize('NFC')).replace(/[’‘ʻʼ`´']/g, '').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
