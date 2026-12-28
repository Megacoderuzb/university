/** Sahifa tepasidagi suratlar: `public/surat/<nom>-1400.webp` va `-700.webp`. Hammasi universitetning o'z suratlari. `bino`: kirish, `oldi`: o'quv binosi, `kampus`: tepadan */
export type Shot = 'qabul' | 'talim' | 'doska' | 'ilm' | 'anjuman' | 'xalqaro' | 'sayohat' | 'talaba' | 'milliy' | 'teatr' | 'sport' | 'kafedra' | 'kompyuter' | 'hujjat' | 'yotoqxona' | 'bino' | 'kampus' | 'oldi' | 'yashil';

/** Mavzusi aniq sahifalar, qolganlari o'z bo'limining suratini oladi. Birinchi mos kelgani ishlaydi */
const BY_SLUG: [RegExp, Shot][] = [
  [/^(?:brm|sdg)-(?:6|7|12|13|14|15)(?!\d)|yashil|^energy$|energetik|^suv|^wast$|^wr$|^transport$|eco-lingua|green-campus|environmental/, 'yashil'], [/^(?:brm|sdg)-3(?!\d)/, 'sport'], [/^(?:brm|sdg)-4(?!\d)/, 'talim'], [/^(?:brm|sdg)-11(?!\d)/, 'bino'], [/^(?:brm|sdg)-9(?!\d)|^gd$/, 'kompyuter'], [/^(?:brm|sdg)-17(?!\d)/, 'xalqaro'], [/^(?:brm|sdg)-(?:8|16)(?!\d)/, 'anjuman'],
  [/^universitet-haqida$/, 'talaba'], [/^universitet-tarixi$/, 'oldi'], [/^(?:oe|o)quv-binolari$/, 'kampus'],
  [/^rektorat$|^universitet-talim-siyosati$/, 'anjuman'], [/^boelimlar$/, 'kafedra'], [/^nima-ucun|^bitiruvci|^universitet-bitiruvci/, 'talaba'], [/^tuzilma$/, 'bino'], [/maktab/, 'doska'],
  [/kutubxona|axborot-resurs|oquv-uslubiy|darslik|stipend|grant|kontrakt|tolov|toelov/, 'talim'],
  [/video|raqamli|kompyuter|elektron/, 'kompyuter'],
  [/yotoqxona|turar-joy|saroit|qulaylik/, 'yotoqxona'],
  [/(?<!tran)sport|soglik|salomatlik/, 'sport'],
  [/madaniy|manaviyat|toskent|navro|qadriyat|xotin-qizlar|gender/, 'milliy'],
  [/teatr|klub|togarak|ijodiy/, 'teatr'],
  [/konferensiya|tadbir|anjuman|forum/, 'anjuman'],
  [/qoesma|qoshma|xalqaro|hamkor|xorijiy-talaba|viza|summer|almashinuv/, 'xalqaro'],
  [/kvota|imtihon|eslatma|ociq-eshik|ociq-esik/, 'qabul'],
  [/nizom|hujjat|meyoriy|moliya|korrupsiya|vakansiya|devonxona|b(?:o|oe)lim|markaz/, 'hujjat'],
  [/kengash|doktorant|ilmiy|jurnal|phd/, 'ilm'],
];
const BY_SECTION: Record<string, Shot> = { applicants: 'qabul', education: 'talim', activity: 'ilm', students: 'talaba', university: 'bino', sdg: 'milliy' };
export const shotOf = (slug: string, section?: string): Shot => BY_SLUG.find(([re]) => re.test(slug))?.[1] ?? BY_SECTION[section ?? ''] ?? 'bino';

/** Fakultet surati. `building`: o'z binosi bo'lsa, sozlamalardagi binolar tartibi */
const BY_FACULTY: [RegExp, Shot, number?][] = [
  [/jurnalistika/, 'anjuman', 2], [/^rus-/, 'talim', 3], [/^ingliz-filologiyasi/, 'talim', 1], [/birinci|birinchi/, 'doska'], [/ikkinchi/, 'talaba'], [/uchinchi/, 'kafedra'],
  [/^roman-german/, 'sayohat'], [/^sarq/, 'xalqaro'], [/^tarjimonlik/, 'ilm'], [/^sirtqi/, 'kompyuter'], [/^qoeshma/, 'xalqaro'], [/^angren/, 'talaba'],
];
export const facultyShot = (slug: string): { shot: Shot; building?: number } => { const [, shot = 'kafedra' as Shot, building] = BY_FACULTY.find(([re]) => re.test(slug)) ?? []; return { shot, building }; };
