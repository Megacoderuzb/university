/** Ro'yxat ichidan qidirish uchun bir xil ko'rinish: ö va o‘, ş va sh farq qilmaydi (API'dagi normalize bilan bir xil) */
export const simple = (s: string) => s.toLowerCase().replace(/[’‘ʻʼ`´']/g, '').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
