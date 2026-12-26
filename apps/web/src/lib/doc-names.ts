const INDEX = /^\d{1,2}(?:[.-]\d{1,2}){1,2}$/;
const byIndex = (a: string, b: string) => { const p = a.split(/[.-]/).map(Number), q = b.split(/[.-]/).map(Number); return p[0]! - q[0]! || p[1]! - q[1]! || (p[2] ?? 0) - (q[2] ?? 0); };

/** Fayl nomidan qolgan belgilar tozalanadi. Bir harf yoki quruq raqam hujjat nima haqida ekanini aytmaydi: o'rniga sahifa nomi chiqadi */
function named(raw: string, page: string, indicator: string) {
  const t = raw.replace(/_+/g, ' ').replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim() + (/\([^)]*$/.test(raw) ? ')' : '');
  return INDEX.test(t) ? `${indicator} ${t.replace(/-/g, '.')}` : t.length < 2 ? page : /^\d+$/.test(t) ? `${page}, ${t}` : t;
}

/**
 * Hujjatlarning o'qiladigan nomi. Faqat ko'rsatkich raqami bilan nomlanganlari (UI GreenMetric) raqam tartibida turadi: 1.9, 1.10, 6.1.
 * Bir xil nomlilari raqamlanadi: "Video (MP4) 1", "Video (MP4) 2".
 */
export function docNames<T extends { title: string }>(all: T[], page: string, indicator: string): T[] {
  const list = all.every((x) => INDEX.test(x.title.trim())) ? all.toSorted((a, b) => byIndex(a.title.trim(), b.title.trim())) : all;
  const docs = list.map((x) => ({ ...x, title: named(x.title, page, indicator) }));
  return docs.map((x, i) => { const same = docs.filter((y) => y.title === x.title); return same.length > 1 ? { ...x, title: `${x.title}${/\d$/.test(x.title) ? ', №' : ' '}${docs.slice(0, i + 1).filter((y) => y.title === x.title).length}` } : x; });
}
