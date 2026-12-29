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

type Cell = { tag: string; attrs: string; html: string };
/** Jadvalning o'z qatorlari: katak ichidagi boshqa jadval katak matnida qoladi */
function cells(table: string): Cell[][] {
  const out: Cell[][] = [];
  let depth = 0, open: { tag: string; attrs: string; from: number } | null = null;
  for (const m of table.matchAll(/<(\/?)(table|tr|t[dh])\b([^>]*)>/g)) {
    const [all, close, tag, attrs] = m;
    if (tag === 'table') { depth += close ? -1 : 1; continue; }
    if (depth !== 1) continue;
    if (tag === 'tr') { if (!close) out.push([]); }
    else if (!close) open = { tag: tag!, attrs: attrs!, from: m.index + all.length };
    else if (open) { out.at(-1)?.push({ tag: open.tag, attrs: open.attrs, html: table.slice(open.from, m.index).trim() }); open = null; }
  }
  return out;
}
const hollow = (c: Cell | undefined) => !c || (!plain(c.html) && !/<(img|iframe)\b/.test(c.html));
const NUMBER = /^(?:№|#|t\/?r|no?\.?|№? ?п\/п|s\/n|序号)$/i;
/** Butunlay bo'sh qator va ustunlar tushib qoladi, birinchi qatori nom bo'lsa sarlavhaga aylanadi. Bitta ustunli jadval aslida matn: bo'laklarga ajraladi */
function table(b: string): string[] {
  if (!b.startsWith('<table')) return [b];
  const all = cells(b), rows = all.filter((r) => !r.every(hollow)), width = Math.max(0, ...rows.map((r) => r.length));
  if (width < 2) return rows.flatMap((r) => blocks(r[0]!.html)).flatMap(table);
  const spans = /\s(?:col|row)span="(?!1")/.test(b.replace(/^<table[^>]*>/, '')), keep = Array.from({ length: width }, (_, i) => i).filter((i) => spans || rows.some((r) => !hollow(r[i])));
  const [first, second] = rows as [Cell[], Cell[] | undefined], strong = (r: Cell[]) => r.every((c) => hollow(c) || bold(`<p>${c.html.replace(/<\/?p>/g, '')}</p>`));
  const headless = !/<th\b/.test(b) && rows.length > 2 && (NUMBER.test(plain(first[keep[0]!]?.html ?? '')) || (strong(first) && !strong(second!)));
  if (rows.length === all.length && keep.length === width && !headless) return [b];
  const line = (r: Cell[], tag?: string) => `<tr>${(spans ? r : keep.map((i) => r[i] ?? { tag: 'td', attrs: '', html: '' })).map((c) => `<${tag ?? c.tag}${c.attrs}>${c.html}</${tag ?? c.tag}>`).join('')}</tr>`;
  const top = headless || first.every((c) => c.tag === 'th');
  return [`<table>${top ? `<thead>${line(first, 'th')}</thead>` : ''}<tbody>${rows.slice(top ? 1 : 0).map((r) => line(r)).join('')}</tbody></table>`];
}

const PHONE = /\(?\+\s?998[\s()–-]*\d{2}[\s()–-]*\d{3}[\s–-]*\d{2}[\s–-]*\d{2}(?!\d)/g;
const EMAIL = /(?<![\w.@/+-])[\w+-][\w.+-]*@[\w-]+(?:\.[\w-]+)+/g;
const SITE = /(?<![a-z\d@/.])(?:https?:\/\/|www\.)[^\s<>"'“”，。；、（）()\p{sc=Han}]*[^\s<>"'“”，。；、（）()\p{sc=Han}.,;:!?]/giu;
/** Havola ichida bo'lmagan matnga `f` ni qo'llaydi */
function loose(html: string, f: (text: string) => string): string {
  let inside = 0;
  return html.split(/(<[^>]+>)/).map((x, i) => {
    if (i % 2) { if (/^<a\b/.test(x)) inside++; else if (x === '</a>') inside--; return x; }
    return inside ? x : f(x);
  }).join('');
}
/** Matnda yozilgan sayt manzili, telefon va emailni bosiladigan qiladi */
export const linkify = (html: string) => loose(
  loose(html, (x) => x.replace(SITE, (t) => `<a href="${/^www/i.test(t) ? `https://${t}` : t}" target="_blank" rel="noopener noreferrer">${t}</a>`)),
  (x) => x.replace(PHONE, (t) => `<a href="tel:${t.replace(/[^+\d]/g, '')}">${t}</a>`).replace(EMAIL, (t) => `<a href="mailto:${t}">${t}</a>`),
);

const inner = (b: string) => b.replace(/^<[^>]+>|<\/[a-z0-9]+>$/g, '');
const level = (b: string) => Number(/^<h([2-4])\b/.exec(b)?.[1] ?? 0);
const wordy = (t: string) => (t.match(/\p{L}/gu)?.length ?? 0) >= 3;
/** Butunlay qalin yozilgan qisqa xatboshi, tartib raqami («1. ») oddiy yozilgan bo'lishi mumkin. Nuqta bilan tugagani gap, sarlavha emas */
const bold = (b: string) => b.startsWith('<p>') && !/<(img|iframe|br)\b/.test(b) && /^(?:(?:\d+|[IVX]+)[.)])?$/.test(plain(b.replace(/<strong>[\s\S]*?<\/strong>/g, '')));
/** Faqat havoladan iborat qator sarlavha emas, bosiladigan joy */
const LINK = /^<p>\s*(?:<strong>\s*)?<a\b[^>]*>[^<]*<\/a>\s*(?:<\/strong>\s*)?<\/p>$/;
const title = (b: string) => { const t = plain(b); return bold(b) && !LINK.test(b) && t.length <= 110 && wordy(t) && !/[.;,]$|@|__/.test(t); };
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

const DASH = /^\s*(?:&nbsp;)?\s*[–—•▪·-]\s*(?=\S)/, COUNT = /^\s*(\d{1,2})[.)]\s+(?=\S)/;
const even = (s: string) => [...s.matchAll(/<(\/?)(strong|em|u|a|span|sub|sup)\b/g)].reduce((n, m) => n + (m[1] ? -1 : 1), 0) === 0;
/** Gap oxiri: «A. Navoiy», «prof. Karimov» kabi qisqartmalar gap oxiri emas */
const SENTENCE = /(?<=[\p{Ll}\d)»”’"]{2}[.!?…]["»”)]?)(?<!(?<!\p{L})(?:prof|dots|akad|kand|filol|ped|dr|mr|mrs|st|vol|str|проф|доц|акад|канд|докт|филол|пед|им|ул|стр)\.)\s+(?=["«“(]?\p{Lu})/iu;
const BR = /\s*<br\s*\/?>\s*/;
/** Yaxlit uzun matn: <br> bilan ajratilgan qismlar alohida xatboshi bo'ladi, juda uzun xatboshi gaplar orasidan bo'linadi */
function airy(b: string): string[] {
  if (!b.startsWith('<p>') || /<(img|iframe)\b/.test(b)) return [b];
  // Bir nechta qatorni qamragan qalin yozuv har bir qatorda o'zi yopiladi
  const rows = b.slice(3, -4).replace(/<(strong|em)>([^<]*(?:<br\s*\/?>[^<]*)+)<\/\1>/g, (_, t: string, x: string) => x.split(BR).map((y) => (y.trim() ? `<${t}>${y}</${t}>` : '')).join('<br>')).split(BR).filter((x) => plain(x));
  const parts = rows.length > 1 && rows.some((x) => plain(x).length > 200) && rows.every(even) ? rows : [b.slice(3, -4)];
  return parts.flatMap((x) => {
    const out: string[] = [];
    if (plain(x).length > 900) for (const s of x.split(SENTENCE)) { const last = out.at(-1); if (last && (plain(last).length < 420 || !even(last))) out[out.length - 1] = `${last} ${s}`; else out.push(s); }
    if (out.length > 1 && plain(out.at(-1)!).length < 160) out.splice(-2, 2, out.slice(-2).join(' '));
    return out.length > 1 && out.every(even) ? out : [x];
  }).map((x) => `<p>${x}</p>`);
}
/** Nuqtali vergul bilan tugagan ketma-ket qisqa xatboshilar: ro'yxat bandlari */
const item = (b: string | undefined, end: RegExp) => !!b?.startsWith('<p>') && !/<(img|iframe|br)\b/.test(b) && plain(b).length < 400 && end.test(plain(b)) && !/^\p{L}\)/u.test(plain(b));
/** Bandlar «34.», «35.» deb boshlansa, tartib raqami saqlanadi */
const listed = (list: string[]) => {
  const items = list.map((b) => b.slice(3, -4).replace(/^\s*[*–—•▪·-]\s*(?=\S)/, '')), nums = items.map((x) => Number(/^\s*(\d{1,3})\.\s*(?=\D)/.exec(x)?.[1])), run = nums.every((n, i) => n === nums[0]! + i);
  return run ? `<ol${nums[0] === 1 ? '' : ` start="${nums[0]}" style="counter-reset:band ${nums[0]! - 1}"`}>${items.map((x) => `<li>${x.replace(/^\s*\d{1,3}\.\s*/, '')}</li>`).join('')}</ol>` : `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
};
/** Tire yoki raqam bilan boshlangan ketma-ket qatorlar haqiqiy ro'yxatga aylanadi, bitta xatboshida <br> bilan yozilganlari ham */
function lists(list: string[]): string[] {
  const lines = list.flatMap((b) => {
    if (!b.startsWith('<p>') || !/<br\b/.test(b)) return [b];
    const parts = b.slice(3, -4).split(/<br\s*\/?>/), marked = (re: RegExp) => parts.filter((x) => re.test(x)).length;
    return Math.max(marked(DASH), marked(COUNT)) > 2 && parts.every(even) ? parts.filter((x) => plain(x)).map((x) => `<p>${x.trim()}</p>`) : [b];
  });
  const out: string[] = [];
  for (let i = 0; i < lines.length;) {
    const run = (ok: (b: string, n: number) => boolean) => { let n = 0; while (i + n < lines.length && lines[i + n]!.startsWith('<p>') && ok(lines[i + n]!.slice(3), n)) n++; return n; };
    const dash = run((x) => DASH.test(x)), nums = run((x, n) => Number(COUNT.exec(x)?.[1]) === n + 1);
    const n = Math.max(dash, nums), re = dash >= nums ? DASH : COUNT;
    let semi = 0;
    while (item(lines[i + semi], /;$/)) semi++;
    if (n < 2 && semi > 1) {
      if (item(lines[i + semi], /[^:;]$/) && !title(lines[i + semi]!)) semi++;
      out.push(listed(lines.slice(i, i + semi)));
      i += semi;
      continue;
    }
    if (n < 2 || (re === COUNT && n < 3)) { out.push(lines[i++]!); continue; }
    const tag = re === DASH ? 'ul' : 'ol';
    out.push(`<${tag}>${lines.slice(i, i + n).map((b) => `<li>${b.slice(3, -4).replace(re, '')}</li>`).join('')}</${tag}>`);
    i += n;
  }
  return out;
}
const TERM = /^<li>\s*(?:<p>\s*)?<strong>([^<]{2,60}?)\s*(?:[:：–—-]\s*<\/strong>|<\/strong>\s*[:：–—-])\s*/;
/** «AQŞ: Arizona universiteti, …»: har bir bandi nom va izohdan iborat ro'yxat kartalar bo'lib chiqadi */
function terms(b: string): string {
  if (!b.startsWith('<ul>')) return b;
  const items = b.slice(4, -5).match(/<li>[\s\S]*?<\/li>/g) ?? [];
  if (items.length < 3 || b.slice(4, -5).includes('<ul') || !items.every((x) => TERM.test(x) && plain(x).length < 260)) return b;
  return `<ul class="terms">${items.map((x) => { const p = /^<li>\s*<p>/.test(x); return x.replace(TERM, (_, t: string) => `<li><strong>${t}</strong>${p ? '<p>' : ''}`); }).join('')}</ul>`;
}

const FRAME = /^<p>\s*(<iframe\b[^>]*><\/iframe>)\s*<\/p>$/;
/** "Ğoya → Ta’lim → Mentorlik → Loyiha": bosqichlar ketma-ketligi */
function flow(b: string): string {
  const list = b.startsWith('<p>') && !/<(a|img|iframe)\b/.test(b) ? plain(b).split(/\s*→\s*/) : [];
  return list.length > 2 && list.every((x) => x && x.length < 60) ? `<ol class="flow">${list.map((x) => `<li>${x.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('')}</ol>` : b;
}

/** Ketma-ket turgan videolar yonma-yon chiqadi, har biri o'z nomi bilan: «Xitoy tili, video 2» */
function frames(list: string[], name: string): string[] {
  const all = list.filter((b) => FRAME.test(b)).length, out: string[] = [];
  let n = 0, open = false;
  for (const b of list) {
    const frame = FRAME.exec(b)?.[1]?.replace(/ title="[^"]*"/, ` title="${name.replace(/"/g, '&quot;')}, video${all > 1 ? ` ${++n}` : ''}"`);
    if (frame && open) out[out.length - 1] = out.at(-1)!.replace(/<\/div>$/, `${frame}</div>`); else out.push(frame ? `<div class="frames">${frame}</div>` : b);
    open = !!frame;
  }
  return out;
}

const HEAD = /^(?:<h[2-4](?: id="([^"]+)")?>|<p>\s*<strong>)((?:(?!<\/?strong>)[\s\S])*)(?:<\/h[2-4]>|<\/strong>\s*<\/p>)$/, WHEN = /^<p>\s*(\d{1,2}(?:\s*[–-]\s*\d{1,2})?)\s*[-\s]\s*(\p{L}{3,})[^<]{0,20}<br\s*\/?>([\s\S]*)<\/p>$/u;
/** «Nomi», ostida «19-fevral, 2026-yil / Xalqaro anjuman / Batafsil»: ketma-ket kelsa, tadbirlar jadvali. Kartalarga aylanadi, nomlari mundarijadan tushadi */
function talks(list: string[], toc: Heading[]): Doc {
  const pair = (i: number) => { const h = HEAD.exec(list[i] ?? ''), w = WHEN.exec(list[i + 1] ?? ''); return h && w && { id: h[1], name: h[2]!, day: w[1]!.replace(/\s*[–-]\s*/, '–'), month: w[2]!, rows: w[3]!.split(BR).filter((x) => plain(x)) }; };
  const out: string[] = [], gone: (string | undefined)[] = [];
  for (let i = 0; i < list.length;) {
    const run: Exclude<ReturnType<typeof pair>, null>[] = [];
    for (let x = pair(i); x; x = pair(i + run.length * 2)) run.push(x);
    if (run.length < 3 || !run.every((x) => x.rows.every(even))) { out.push(list[i++]!); continue; }
    out.push(`<ul class="talks">${run.map((x) => `<li><p class="when"><b>${x.day}</b> ${x.month}</p><div><h3>${x.name}</h3>${x.rows.map((r) => `<p>${r.trim()}</p>`).join('')}</div></li>`).join('')}</ul>`);
    gone.push(...run.map((x) => x.id));
    i += run.length * 2;
  }
  return { blocks: out, toc: toc.filter((h) => !gone.includes(h.id)) };
}

/** `names`: sahifa va universitet nomi. Matn shu nomlar bilan boshlansa, takrori chiqmaydi */
export function prose(html: string, ...names: string[]): Doc {
  // Manzilsiz havola va tagiga chizilgan yozuv bosiladigan joydek ko'rinadi; qavs ichidagi ortiqcha bo'shliq ham olinadi, so'z o'rtasida uzilgan qalin yozuv so'z oxirigacha cho'ziladi
  const clean = html.replace(/<a\b(?![^>]*\shref=)[^>]*>([\s\S]*?)<\/a>/g, '$1').replace(/<\/?u>/g, '').replace(/<\/(strong|em)>(\p{L}{1,3})(?!\p{L})/gu, '$2</$1>').replace(/\((?:\s|&nbsp;)+(?=\S)/g, '(').replace(/(?<=\S)(?:\s|&nbsp;)+\)/g, ')');
  let list = lists(frames(blocks(clean).flatMap(table).flatMap(split).flatMap(airy), names[0] ?? '')).map(terms).map(flow);
  while (list[1] && (level(list[0]!) || title(list[0]!)) && repeats(plain(list[0]!), names)) list = list.slice(1);
  // Butun matn qalin bo'lsa, bu sarlavha emas, muallifning uslubi
  const text = list.filter((b) => b.startsWith('<p>')), heads = text.filter(title).length, size = (all: string[]) => all.reduce((n, b) => n + plain(b).length, 0), loud = size(text.filter(bold)) > size(list) * 0.6;
  const convert = heads > 0 && !loud;
  if (loud && text.length > 3) list = list.map((b) => (bold(b) ? b.replace(/<\/?strong>/g, '') : b));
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
  return talks(out, toc);
}

/** Matndagi ro'yxat `names`ni qaytarsa (masalan, kafedralar kartalar bo'lib chiqqan sahifada), sarlavhasi bilan tushib qoladi */
export function without(doc: Doc, names: string[]): Doc {
  const at = doc.blocks.findIndex((b) => { const items = /^<[uo]l\b/.test(b) ? b.split(/<li\b[^>]*>/).slice(1).map(plain) : []; return items.length > 1 && items.every((x) => x.length < 120 && names.some((n) => repeats(x, [n]))); });
  if (at < 0) return doc;
  const before = doc.blocks[at - 1] ?? '', next = doc.blocks[at + 1], lead = (level(before) && (!next || level(next))) || (before.startsWith('<p>') && /:$/.test(plain(before)) && plain(before).length < 160);
  const from = lead ? at - 1 : at, id = lead && /^<h2 id="([^"]+)"/.exec(before)?.[1];
  return { blocks: doc.blocks.filter((_, i) => i < from || i > at), toc: doc.toc.filter((h) => h.id !== id) };
}

/** Matnda havola va videodan boshqa hech narsa bo'lmasa, havolalar ajraladi: ular ro'yxat bo'lib chiqadi, matnda videolar qoladi */
export function links(doc: Doc): { list: { title: string; url: string }[]; doc: Doc } {
  const html = doc.blocks.join(''), heads = doc.blocks.filter(level).length;
  // Havolalar ustidagi bitta sarlavha matn hisoblanmaydi: ro'yxatning o'z sarlavhasi bor
  const text = heads === 1 && level(doc.blocks[0]!) ? doc.blocks.slice(1).join('') : html;
  if (/<(img|table)\b/.test(html) || wordy(plain(text.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ' ')))) return { list: [], doc };
  const list = [...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, url, t]) => ({ url: url!.replace(/&amp;/g, '&'), title: plain(t!) })).filter((x) => x.title);
  return { list, doc: { toc: [], blocks: doc.blocks.filter((b) => b.includes('<iframe')) } };
}

const IMG = /(?:<br\s*\/?>|\s)*<img\b[^>]*>(?:<br\s*\/?>|\s)*/;
/**
 * Yangilik matni: suratlar alohida ajraladi (ular galereyada chiqadi), bitta xatboshida <br> bilan yozilgan gaplar alohida xatboshiga aylanadi.
 * Suratdan boshqa hech narsa bo'lmasa, matn bo'sh qaytadi.
 */
export function story(html: string): { html: string; shots: string[] } {
  const shots = [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1]!);
  const out = blocks(html).flatMap((b) => {
    if (!b.startsWith('<p>')) return [b.replace(/<img\b[^>]*>/g, '')];
    const parts = b.slice(3, -4).split(IMG).flatMap((x) => x.split(/(?<=[.!?…»”"])(?:\s*<br\s*\/?>)+/)).map((x) => x.replace(/^(?:<br\s*\/?>|\s)+|(?:<br\s*\/?>|\s)+$/g, ''));
    return parts.every(even) ? parts.filter((x) => plain(x) || /<iframe\b/.test(x)).map((x) => `<p>${x}</p>`) : [b.replace(/<img\b[^>]*>/g, '')];
  }).filter((b) => plain(b) || /<(iframe|hr)\b/.test(b));
  return { html: out.join('\n'), shots };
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
