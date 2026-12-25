/**
 * API javoblarining qisqa muddatli nusxasi.
 * Next'ning fetch keshi faqat 200 javobni yangilaydi: yashirilgan yoki o'chirilgan sahifaning eski nusxasi saytda qolib ketardi.
 * Bu yerda javob qanday bo'lsa shunday saqlanadi (404 ham), muddati o'tgani qayta so'raladi, soni cheklangan.
 */
type Answer = { status: number; text: string };

export function keeper(load: (url: string) => Promise<Answer>, ttl = 60_000, max = 500, now = Date.now) {
  const kept = new Map<string, { at: number; answer: Promise<Answer> }>();
  return (url: string): Promise<Answer> => {
    const old = kept.get(url);
    if (old && now() - old.at < ttl) return old.answer;
    const fresh = load(url).then((a) => { if (a.status >= 500 || a.status === 429) throw new Error(`API ${a.status}: ${url}`); return a; });
    // API vaqtincha ishlamasa, oxirgi nusxa ko'rsatiladi
    const answer = old ? fresh.catch(() => old.answer) : fresh;
    kept.delete(url);
    kept.set(url, { at: now(), answer });
    answer.catch(() => { if (kept.get(url)?.answer === answer) kept.delete(url); });
    if (kept.size > max) kept.delete(kept.keys().next().value!);
    return answer;
  };
}
