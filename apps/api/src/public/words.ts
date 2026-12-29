import { normalize } from '../common/text.js';

/** Damerau–Levenshtein masofasi, `max` dan oshsa darrov to'xtaydi: "stipendya" → "stipendiya" = 1, "qabul" → "qabal" = 1, "ialmiy" → "ilamiy" = 1 */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      now[j] = Math.min(one[j]! + 1, now[j - 1]! + 1, one[j - 1]! + same, i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? two[j - 2]! + 1 : Infinity);
    }
    if (Math.min(...now) > max) return max + 1;
    two = one; one = now;
  }
  return one[b.length]!;
}

/** Saytda uchraydigan so'zlar va necha marta uchrashi */
export type Vocab = Map<string, number>;
export function vocabOf(texts: string[]): Vocab {
  const all: Vocab = new Map();
  for (const t of texts) for (const w of new Set(t.match(/[\p{L}\d]{3,40}/gu))) all.set(w, (all.get(w) ?? 0) + 1);
  return all;
}

/** Rus klaviaturasida ҳ, қ, ў yo'q, shuning uchun "ҳуқуқ" ko'pincha "хукук" deb yoziladi: bu harflar bir xil sanaladi */
const alike = (w: string) => w.replace(/x/g, 'h').replace(/q/g, 'k').replace(/o/g, 'u');

/**
 * Saytda uchramaydigan so'zga eng yaqin so'z. O'zbekcha so'z qo'shimcha oladi ("stipendiyalar", "stipendiyasi"),
 * shuning uchun so'zning boshi ham solishtiriladi va topilgani shu boshi bilan qaytadi. Yaqini bo'lmasa, null
 */
export function nearest(word: string, vocab: Vocab): string | null {
  const max = word.length < 4 ? 0 : word.length < 7 ? 1 : 2;
  if (!max || /\d/.test(word)) return null;
  const same = alike(word);
  let best: { at: number; len: number; n: number; word: string } | null = null;
  for (const [w, n] of vocab) {
    // Birinchi harfda kam xato qilinadi: tekshiruvni o'nlab marta qisqartiradi
    if (w[0] !== word[0] && alike(w[0]!) !== same[0]) continue;
    for (const cut of new Set([w.length, word.length - 1, word.length, word.length + 1])) {
      if (cut > w.length || cut < 4 || w.length - cut > 6) continue;
      const part = w.slice(0, cut), at = Math.min(distance(word, part, max), distance(same, alike(part), max) + 0.4) + (cut === w.length ? 0 : 0.25);
      if (at > max + 0.65) continue;
      if (!best || at < best.at || (at === best.at && (n > best.n || (n === best.n && w.length < best.len)))) best = { at, len: w.length, n, word: part };
    }
  }
  return best && best.word;
}

/** Admin yozgan so'zlar ro'yxatidan ("kutubxona, library, 图书馆") shu so'rovga mos sahifalar */
export function hinted(q: string, hints: { words: string; pages: string[] }[]): string[] {
  const all = normalize(q), terms = all.split(' ');
  const like = (word: string) => (word.includes(' ') || /[\u3400-\u9fff]/.test(word) ? all.includes(word) : terms.some((t) => t === word || (word.length > 3 && t.startsWith(word)) || (t.length > 3 && word.startsWith(t))));
  return [...new Set(hints.filter((h) => h.words.split(',').map(normalize).filter(Boolean).some(like)).flatMap((h) => h.pages))];
}
