/** Matnni ovoz chiqarib o'qish uchun sof funksiyalar (test/speech.test.mjs) */
export type VoiceLike = { lang: string };

/** Chrome uzun gapni o'rtasida uzib qo'yadi: gaplarga, uzun gap esa so'zlar bo'yicha bo'linadi */
export function chunks(text: string, lang: string, max = 160): string[] {
  const out: string[] = [];
  for (const { segment } of new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(text.replace(/\s+/g, ' ').trim())) {
    let s = segment.trim();
    while (s.length > max) {
      const head = s.slice(0, max), at = Math.max(...[', ', '; ', ': ', '，', '；', '、'].map((x) => head.lastIndexOf(x) + 1));
      const cut = at > max / 3 ? at : head.lastIndexOf(' ') > 0 ? head.lastIndexOf(' ') : max;
      out.push(s.slice(0, cut).trim());
      s = s.slice(cut).trim();
    }
    if (/[\p{L}\p{N}]/u.test(s)) out.push(s);
  }
  return out;
}

/** Sahifa tilidagi ovoz. O'zbekcha ovoz bo'lmasa turkchasi: saytdagi ö, ğ, ş, ç harflarini to'g'ri o'qiydi */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: string): V | null {
  const code = (v: V) => v.lang.toLowerCase().replace('_', '-'), want = lang.toLowerCase(), base = want.slice(0, 2);
  const find = (x: string) => voices.find((v) => code(v) === x || code(v).startsWith(x + '-'));
  return find(want) ?? (want.startsWith('zh') ? find('zh-hans') : undefined) ?? find(base) ?? (base === 'uz' ? find('tr') : undefined) ?? null;
}

const UZ: Record<string, string> = { ö: 'o‘', ğ: 'g‘', ş: 'sh', ç: 'ch', Ö: 'O‘', Ğ: 'G‘', Ş: 'Sh', Ç: 'Ch' };
const TR: Record<string, string> = { x: 'h', X: 'H', q: 'k', Q: 'K', w: 'v', W: 'V' };
/** O'zbekcha matnni tanlangan ovoz tushunadigan yozuvga o'tkazadi */
export function speakable(text: string, lang: string, voiceLang: string): string {
  if (!lang.startsWith('uz')) return text;
  const t = text.replace(/(?<=\p{L})['`´‘’ʻʼ](?=\p{L})/gu, '’');
  // Turkchada tutuq belgisi yo'q, "ta’lim" dagi belgi so'zni bo'lib qo'yadi
  if (/^tr/i.test(voiceLang)) return t.replace(/’/g, '').replace(/[xqw]/gi, (c) => TR[c]!);
  return t.replace(/[öğşç]/gi, (c) => UZ[c]!);
}
