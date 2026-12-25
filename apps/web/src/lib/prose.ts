/**
 * Muharrirda yozilgan matnni o'qishga tayyorlaydi: qalin yozilgan qatorlar haqiqiy sarlavhaga aylanadi,
 * sarlavhalardan mundarija yig'iladi, telefon va email bosiladigan bo'ladi, keng jadval o'z ichida suriladi.
 * Bazadagi matn o'zgarmaydi. HTML API'da tozalangan (common/text.ts → cleanHtml), shuning uchun bu yerda teglar juft.
 */
export type Heading = { id: string; text: string };
export type Doc = { blocks: string[]; toc: Heading[] };

const VOID = /^(br|hr|img)$/;
export const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/** Eng yuqori darajadagi bloklar: <p>…</p>, <ul>…</ul>, <table>…</table> */
export function blocks(html: string): string[] {
  const out: string[] = [];
  let depth = 0, from = 0;
  const push = (to: number) => { const s = html.slice(from, to).trim(); if (s) out.push(/^<(p|h[2-4]|ul|ol|table|blockquote|figure|hr|iframe|img)\b/.test(s) ? s : `<p>${s}</p>`); from = to; };
  for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/g)) {
    const block = /^(p|h[2-4]|ul|ol|table|blockquote|figure|hr)$/.test(m[2]!), end = m.index + m[0].length;
    if (m[1]) { depth--; if (!depth && block) push(end); }
    else if (VOID.test(m[2]!)) { if (!depth && m[2] === 'hr') { push(m.index); push(end); } }
    else { if (!depth && block) push(m.index); depth++; }
  }
  push(html.length);
  return out;
}

const PHONE = /\(?\+\s?998[\s()–-]*\d{2}[\s()–-]*\d{3}[\s–-]*\d{2}[\s–-]*\d{2}(?!\d)/g;
const EMAIL = /(?<![\w.@/+-])[\w+-][\w.+-]*@[\w-]+(?:\.[\w-]+)+/g;
/** Havola ichida bo'lmagan telefon va emailni bosiladigan qiladi */
export function linkify(html: string): string {
  let inside = 0;
  return html.split(/(<[^>]+>)/).map((x, i) => {
    if (i % 2) { if (/^<a\b/.test(x)) inside++; else if (x === '</a>') inside--; return x; }
    return inside ? x : x.replace(PHONE, (t) => `<a href="tel:${t.replace(/[^+\d]/g, '')}">${t}</a>`).replace(EMAIL, (t) => `<a href="mailto:${t}">${t}</a>`);
  }).join('');
}

const inner = (b: string) => b.replace(/^<[^>]+>|<\/[a-z0-9]+>$/g, '');
const level = (b: string) => Number(/^<h([2-4])\b/.exec(b)?.[1] ?? 0);
const wordy = (t: string) => (t.match(/\p{L}/gu)?.length ?? 0) >= 3;
/** Butunlay qalin yozilgan qisqa xatboshi. Nuqta bilan tugagani gap, sarlavha emas */
const bold = (b: string) => b.startsWith('<p>') && !/<(img|iframe|br)\b/.test(b) && !plain(b.replace(/<strong>[\s\S]*?<\/strong>/g, ''));
const title = (b: string) => { const t = plain(b); return bold(b) && t.length <= 110 && wordy(t) && !/[.;,]$|@/.test(t); };
const NOISE = /^(the|of|an?|at|and|no|about|general|information|va|haqida|umumiy|qisqaça|malumot|и|об?|общая|информация)$/;
const words = (t: string) => [...new Set(t.toLowerCase().replace(/[’‘ʻʼ'`]/g, '').match(/[\p{L}\d]+/gu))].filter((w) => !NOISE.test(w));
/** Sarlavha nomning takrorimi: «Ingliz tili birinçi fakulteti» va «Ingliz tili №1 fakulteti». Yangi gap qo'shilgani («… bölimi vazifalari») takror emas. */
const repeats = (head: string, names: string[]) => {
  const h = words(head), known = names.flatMap(words), extra = h.filter((w) => !known.includes(w)).length;
  return names.map(words).some((y) => {
    const common = y.filter((w) => h.includes(w)).length, least = Math.min(y.length, h.length);
    return least > 0 && common >= (least < 3 ? least : least * 0.7) && extra <= y.length - common;
  });
};
/** «Kafedra tarixi: 1970-yilda…»: qalin yozilgan boshi sarlavha, davomi matn bo'ladi */
const split = (b: string) => {
  const m = /^<p>\s*<strong>([^<]{3,60}?)\s*(?::\s*<\/strong>|<\/strong>\s*:)\s*([\s\S]*)<\/p>$/.exec(b);
  return m && wordy(m[1]!) && plain(m[2]!).length > 200 ? [`<p><strong>${m[1]}</strong></p>`, `<p>${m[2]}</p>`] : [b];
};

/** `names`: sahifa va universitet nomi. Matn shu nomlar bilan boshlansa, takrori chiqmaydi */
export function prose(html: string, ...names: string[]): Doc {
  let list = blocks(html).flatMap(split);
  while (list[1] && (level(list[0]!) || title(list[0]!)) && repeats(plain(list[0]!), names)) list = list.slice(1);
  // Butun matn qalin bo'lsa, bu sarlavha emas, muallifning uslubi
  const text = list.filter((b) => b.startsWith('<p>')), heads = text.filter(title).length;
  const convert = heads > 0 && text.filter(bold).length <= text.length * 0.6;
  const real = list.map(level).filter(Boolean);
  // Sarlavha qilib qo'yilgan butun xatboshi oddiy matnga qaytadi
  list = list.map((b) => { const t = plain(b); return level(b) && (t.length > 140 || (t.length > 90 && t.endsWith('.'))) ? `<p>${inner(b).replace(/<\/?strong>/g, '')}</p>` : b; });
  const own = list.map(level).filter(Boolean), top = own.length ? Math.min(...own) : 2, as = own.length && real.length > 2 ? Math.min(top + 1, 4) : top;
  list = list.map((b, i) => (convert && title(b) && list[i + 1] && !(title(list[i + 1]!) && !list[i + 2]) ? `<h${as}>${inner(b)}</h${as}>` : b));

  // Birinchi sarlavha yolg'iz katta bo'lsa, u ham qolganlari bilan teng
  const levels = list.map(level).filter(Boolean), [lead = 2, ...rest] = levels, first = rest.length > 1 && Math.min(...rest) > lead ? Math.min(...rest) : Math.min(lead, ...rest), toc: Heading[] = [];
  const out = list.map((b) => {
    const n = level(b);
    if (!n) return linkify(b.startsWith('<table') ? `<div class="table" tabindex="0">${b}</div>` : b);
    const h = Math.min(4, Math.max(n, first) - first + 2), body = inner(b).replace(/<\/?strong>/g, '').replace(/\s*:\s*$/, '').trim(), id = `b${toc.length + 1}`;
    if (h > 2) return `<h${h}>${body}</h${h}>`;
    toc.push({ id, text: plain(body) });
    return `<h2 id="${id}">${body}</h2>`;
  });
  return { blocks: out, toc };
}

/** Uzun matnni ikkiga bo'ladi: ko'rinib turadigan boshi va ochiladigan davomi. Boshi sarlavha bilan tugamaydi. */
export function fold(list: string[], size = 900): [string[], string[]] {
  const total = list.reduce((n, b) => n + plain(b).length, 0);
  if (total < size * 1.6) return [list, []];
  let n = 0, i = 0;
  while (i < list.length && n < size) n += plain(list[i++]!).length;
  while (i > 1 && level(list[i - 1]!)) i--;
  return [list.slice(0, i), list.slice(i)];
}
