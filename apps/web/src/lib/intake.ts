/**
 * Bakalavriat qabuli: rasmiy hujjatlardagi raqamlar. Yangi yil hujjatlari chiqqanda faqat shu fayl yangilanadi.
 *   kvota     2026/2027, vazirlik taqsimoti: kunduzgi (17878495283810.pdf) va kechki (17866960794900.pdf)
 *   fanlar    2026/2027, «Qabul fanlari» sahifasidagi jadval
 *   kontrakt  2025/2026, 1-2-kurslar (17618105784576.xlsx), so'm. `with`: stipendiyali, `without`: stipendiyasiz
 *   grantlar  2025/2026, 1-4-kurslar qayta taqsimoti (17479193972056.pdf)
 */
export type Subject = 'uz' | 'rulit' | 'history' | 'en' | 'de' | 'fr' | 'foreign' | 'math' | 'creative';
/** O'qitish tili bo'yicha o'rinlar: o'zbek va rus guruhlari */
export type Seats = [uz: number, ru: number];
export type Fee = { with?: number; without: number };
export type Intake = { code: string; lang?: string; exam: [Subject, Subject]; day: Seats; evening?: Seats; angren?: Seats; fee: Fee; eveningFee?: number; grant?: [full: number, part: number] };

export const YEAR = '2026/2027', FEE_YEAR = '2025/2026';

const TEACH: Fee = { with: 15_346_040, without: 8_510_000 }, LINGUA: Fee = { with: 16_208_040, without: 9_372_000 }, BUSINESS: Fee = { with: 17_696_040, without: 10_860_000 }, WORLD: Fee = { with: 19_773_040, without: 12_937_000 };
const PHIL = '60230100', TRANS = '60230200';

export const INTAKE: Intake[] = [
  { code: PHIL, lang: 'en', exam: ['en', 'uz'], day: [750, 250], evening: [265, 85], angren: [100, 50], fee: LINGUA, eveningFee: 10_860_000, grant: [63, 124] },
  { code: PHIL, lang: 'de', exam: ['de', 'uz'], day: [110, 40], evening: [45, 15], fee: LINGUA, eveningFee: 10_860_000, grant: [38, 74] },
  { code: PHIL, lang: 'fr', exam: ['fr', 'uz'], day: [110, 40], evening: [45, 15], fee: LINGUA, eveningFee: 10_860_000, grant: [11, 20] },
  { code: PHIL, lang: 'es', exam: ['foreign', 'uz'], day: [75, 25], evening: [35, 15], fee: LINGUA, eveningFee: 10_860_000, grant: [10, 16] },
  { code: PHIL, lang: 'zh', exam: ['foreign', 'uz'], day: [60, 15], evening: [50, 20], angren: [35, 15], fee: LINGUA, eveningFee: 10_860_000, grant: [16, 28] },
  { code: PHIL, lang: 'ja', exam: ['foreign', 'uz'], day: [60, 15], evening: [50, 25], fee: LINGUA, eveningFee: 10_860_000, grant: [19, 38] },
  { code: PHIL, lang: 'ko', exam: ['foreign', 'uz'], day: [60, 15], evening: [50, 25], fee: LINGUA, grant: [13, 26] },
  { code: PHIL, lang: 'ar', exam: ['foreign', 'uz'], day: [20, 10], fee: LINGUA, grant: [12, 24] },
  { code: PHIL, lang: 'tr', exam: ['foreign', 'uz'], day: [30, 15], fee: LINGUA, grant: [7, 14] },
  { code: PHIL, lang: 'ru', exam: ['rulit', 'foreign'], day: [0, 150], evening: [0, 150], angren: [0, 100], fee: TEACH, eveningFee: 9_916_000, grant: [14, 26] },
  { code: TRANS, lang: 'en', exam: ['en', 'uz'], day: [45, 15], evening: [45, 15], fee: LINGUA, eveningFee: 10_860_000, grant: [14, 26] },
  { code: TRANS, lang: 'de', exam: ['foreign', 'uz'], day: [35, 15], fee: LINGUA, grant: [23, 44] },
  { code: TRANS, lang: 'fr', exam: ['foreign', 'uz'], day: [20, 10], fee: LINGUA, grant: [6, 8] },
  { code: TRANS, lang: 'es', exam: ['foreign', 'uz'], day: [20, 10], fee: LINGUA },
  { code: TRANS, lang: 'it', exam: ['foreign', 'uz'], day: [30, 10], fee: LINGUA, grant: [9, 16] },
  { code: TRANS, lang: 'zh', exam: ['foreign', 'uz'], day: [20, 10], fee: LINGUA },
  { code: TRANS, lang: 'ar', exam: ['foreign', 'uz'], day: [20, 10], fee: LINGUA, grant: [9, 18] },
  { code: TRANS, lang: 'tr', exam: ['foreign', 'uz'], day: [20, 10], fee: LINGUA, grant: [3, 6] },
  { code: '60110900', lang: 'en', exam: ['en', 'uz'], day: [225, 75], fee: TEACH, grant: [138, 272] },
  { code: '60110800', lang: 'ru', exam: ['rulit', 'history'], day: [0, 90], fee: TEACH, grant: [16, 32] },
  { code: '60230400', exam: ['uz', 'math'], day: [20, 10], fee: LINGUA, grant: [3, 4] },
  { code: '60320100', exam: ['creative', 'foreign'], day: [15, 10], fee: TEACH, grant: [9, 18] },
  { code: '60320200', exam: ['creative', 'foreign'], day: [15, 10], fee: TEACH, grant: [10, 16] },
  { code: '60310200', exam: ['history', 'foreign'], day: [15, 10], fee: WORLD },
  { code: '60310100', exam: ['history', 'foreign'], day: [15, 10], fee: TEACH, grant: [3, 4] },
  { code: '60310400', exam: ['math', 'uz'], day: [20, 10], fee: TEACH, grant: [4, 6] },
  { code: '60411100', exam: ['math', 'foreign'], day: [15, 10], evening: [15, 10], fee: WORLD },
  { code: '60410800', exam: ['math', 'foreign'], day: [15, 10], evening: [15, 10], fee: BUSINESS },
];
export const seats = (s?: Seats) => (s ? s[0] + s[1] : 0);
export const total = (f: 'day' | 'evening' | 'angren') => INTAKE.reduce((n, x) => n + seats(x[f]), 0);

/** Test: savollar soni va bitta javob bali. Eng yuqori ball 93 + 63 + 33 = 189 */
export const EXAM = { first: { n: 30, ball: 3.1 }, second: { n: 30, ball: 2.1 }, common: { n: 10, ball: 1.1 } } as const;
