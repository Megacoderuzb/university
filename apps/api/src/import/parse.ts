import * as cheerio from 'cheerio';
import { cleanHtml, normalize } from '../common/text.js';

export const ORIGIN = 'https://uzswlu.uz';
const LANG_PREFIX = /^\/(uz|ru|en|cn)(?=\/|$)/;

/** Eski saytdagi havolani to'liq manzilga keltiradi; PDF ko'ruvchi /page?url=… ni ochib beradi. */
export function absolute(href: string | undefined, base = ORIGIN): string | null {
  if (!href || href.startsWith('#') || /^(javascript|data):/i.test(href)) return null;
  try {
    const u = new URL(href, base + '/');
    if (u.host === 'www.uzswlu.uz') u.host = 'uzswlu.uz';
    const inner = u.host === new URL(ORIGIN).host && /\/page$/.test(u.pathname) ? u.searchParams.get('url') : null;
    return inner ? new URL(inner, ORIGIN).href : u.href;
  } catch { return null; }
}

/** uzswlu.uz ichidagi sahifa bo'lsa — til prefiksisiz yo'li, aks holda null */
export function internalPath(href: string | undefined): string | null {
  const abs = absolute(href);
  if (!abs || !/^https?:/.test(abs)) return null;
  const u = new URL(abs);
  if (u.host !== new URL(ORIGIN).host || /^\/(backend|dream|assets|img)\//.test(u.pathname) || /\.[a-z0-9]{2,5}$/i.test(u.pathname)) return null;
  return decodeURI(u.pathname).replace(/\/\.\//g, '/').replace(LANG_PREFIX, '') || '/';
}
export const pageSlug = (href: string | undefined) => internalPath(href)?.match(/^\/([\w-]+)$/)?.[1] ?? null;

const txt = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Word'dan ko'chirilgan <br><br> larni abzasga aylantiradi va sarlavha takrorini olib tashlaydi */
export function tidyBody(html: string, title = ''): string {
  let out = cleanHtml(html).replace(/(?:<br\s*\/?>\s*){2,}/g, '</p><p>');
  out = cleanHtml(cheerio.load(out, null, false).html());
  if (title) {
    const $ = cheerio.load(out, null, false);
    const first = $.root().children().first();
    if (first.length && normalize(first.text()) === normalize(title)) { first.remove(); out = $.html().trim(); }
  }
  return out;
}

export type RawStaff = { name: string; role: string; note: string; photo: string | null; href: string | null };
export type RawPage = { title: string; body: string; children: { slug: string; title: string }[]; documents: { title: string; url: string }[]; staff: RawStaff[] };

export function parsePage(html: string): RawPage {
  const $ = cheerio.load(html);
  $('script,style,header,footer,noscript').remove();
  const title = txt($('h1').first().text()) || txt($('section.share-knowledge h2').first().text());
  const col = $('section.course-content .col-lg-9').first();
  const main = col.length ? col : $('section.course-content').first();

  // Saytning o'zidagi videofayllar iframe'da turadi: havolaga aylantiramiz
  main.find('iframe[src$=".mp4"]').each((_, el) => { $(el).replaceWith($('<a>').attr('href', absolute($(el).attr('src')) ?? '').text('Video (MP4)')); });

  const staff: RawStaff[] = [];
  main.find('.instructor-box').each((_, el) => {
    const h = $(el).find('h6');
    staff.push({
      name: txt(h.eq(0).text()), role: txt(h.eq(1).text()), note: txt($(el).find('.instructor-content > p').text()).replace(/^\.$/, ''),
      photo: absolute($(el).find('img').attr('src')), href: internalPath($(el).find('a').attr('href')),
    });
  });
  main.find('.grid-blog').each((_, el) => {
    staff.push({ name: txt($(el).find('.blog-title').text()), role: txt($(el).find('h5').text()), note: txt($(el).find('.blog-content > p').text()), photo: absolute($(el).find('img').attr('src')), href: null });
  });

  const children = main.find('.student-content h5 a').toArray()
    .map((a) => ({ slug: pageSlug($(a).attr('href')) ?? '', title: txt($(a).text()) })).filter((c) => c.slug && c.title);
  // Ro'yxatdagi tashqi havolalar (lex.uz, magistr.uzswlu.uz, fayllar) bizda sahifa emas: matnga qo'shamiz
  const outside = main.find('.student-content h5 a').toArray()
    .map((a) => ({ url: pageSlug($(a).attr('href')) ? null : absolute($(a).attr('href')), title: txt($(a).text()) })).filter((c) => c.url && c.title);
  const links = outside.length ? $('<div>').append($('<ul>').append(outside.map((c) => $('<li>').append($('<a>').attr('href', c.url!).text(c.title))[0]!))).html() ?? '' : '';
  const documents = main.find('.notify-item').toArray().map((el) => ({
    title: txt($(el).find('h6').text()) || 'Hujjat', url: absolute($(el).find('a[href]').attr('href')) ?? '',
  })).filter((d) => d.url);
  // "Öquv binolari" sahifasidagi bino kartalari
  const campus = $('section.share-knowledge .card-details').toArray().map((el) => {
    const out = $('<div>').append($('<h2>').text(txt($(el).find('h3').first().text())));
    const img = absolute($(el).find('img').attr('src'));
    if (img) out.append($('<p>').append($('<img>').attr({ src: img, alt: txt($(el).find('h3').first().text()) })));
    $(el).find('.contact-info').each((_, info) => {
      const ps = $(info).find('p');
      out.append($('<p>').append($('<strong>').text(txt(ps.eq(0).text()) + ':'), ' ', ps.eq(1).html() ?? ''));
    });
    return out.html() ?? '';
  }).join('');
  const body = campus + main.find('.blog-content').toArray().filter((el) => !$(el).closest('.grid-blog').length).map((el) => $(el).html() ?? '').join('') + links;
  return { title, body: tidyBody(body, title), children, documents, staff: staff.filter((s) => s.name) };
}

export function parsePost(html: string) {
  const $ = cheerio.load(html);
  $('script,style,header,footer,noscript').remove();
  const title = txt($('h1').first().text());
  const d = $('.blog-info').text().match(/(\d{4})-(\d\d)-(\d\d)(?:\s+(\d\d)-(\d\d))?/);
  return {
    title, cover: absolute($('.blog-image img').first().attr('src')), author: txt($('.post-author span').first().text()) || null,
    publishedAt: d ? new Date(`${d[1]}-${d[2]}-${d[3]}T${d[4] ?? '09'}:${d[5] ?? '00'}:00+05:00`) : null,
    body: tidyBody($('.blog .blog-content').first().html() ?? '', title),
  };
}

export const parsePostList = (html: string): string[] => {
  const $ = cheerio.load(html);
  return [...new Set($('.news-grid a.news-card-link').toArray().map((a) => internalPath($(a).attr('href'))?.replace(/^\/news\//, '') ?? '').filter(Boolean))];
};

export type RawPerson = { id: number; name: string; photo: string | null; position: string };

/** Fakultet, kafedra va /staff sahifalaridagi xodimlar. `unit` — lavozimni to'g'ri bo'linmadan olish uchun. */
export function parsePeople(html: string, unit = ''): RawPerson[] {
  const $ = cheerio.load(html);
  const found = new Map<number, RawPerson>();
  $('.wishlist-item, .instructor-box, .student-list').each((_, el) => {
    const id = Number($(el).find('a[href*="/teacher/"]').attr('href')?.match(/\/teacher\/(\d+)/)?.[1]);
    const name = $(el).find('h5, h6').toArray().map((h) => txt($(h).text())).find(Boolean);
    if (!id || !name || found.has(id)) return;
    const ps = $(el).find('p').toArray().map((p) => ({ strong: txt($(p).find('strong').text()), all: txt($(p).text()) })).filter((p) => p.all);
    const mine = ps.find((p) => p.strong && unit && normalize(p.all).startsWith(normalize(unit))) ?? ps.find((p) => p.strong);
    found.set(id, { id, name, photo: absolute($(el).find('img').attr('src')), position: mine?.strong ?? ps.at(-1)?.all ?? '' });
  });
  return [...found.values()];
}

export function parseUnit(html: string) {
  const $ = cheerio.load(html);
  const title = txt($('h1').first().text());
  const chairs = $('a[href*="/chair/"]').toArray().map((a) => ({ slug: internalPath($(a).attr('href'))?.split('/')[2] ?? '', name: txt($(a).text()) }));
  $('script,style,header,footer,noscript').remove();
  return {
    title, body: tidyBody($('.blog .blog-content').first().html() ?? '', title),
    chairs: chairs.filter((c, i) => c.slug && c.name && chairs.findIndex((x) => x.slug === c.slug) === i),
  };
}

/** Menyudagi havolalar tartibi barcha tillarda bir xil, shuning uchun tarjima slug'lari tartib bo'yicha juftlanadi. */
export const parseMenu = (html: string) => {
  const $ = cheerio.load(html);
  return $('.main-nav ul a').toArray().map((a) => ({ slug: pageSlug($(a).attr('href')), title: txt($(a).text()) }));
};

/** Eski matnlardagi buzuq havolalarni tuzatadi; tuzatib bo'lmasa null (havola olib tashlanadi) */
export function fixHref(h: string): string | null {
  let x = h.trim().replace(/[)）\]]*(%E3%80%82|。)+$/i, '').replace(/^https?:\/\/(https?)\/\/?/i, '$1://');
  if (/^(https?:\/\/)?file:?\/\//i.test(x) || /^https?:\/\/file\//i.test(x)) return null;
  // "/my.uzbmb.uz" yoki "/en/my.uzbmb.uz": sxemasi yozilmagan tashqi sayt
  const host = x.match(/^\/?(?:(?:uz|ru|en|cn)\/)?((?:[a-z0-9-]+\.)+(?:uz|com|org|net|ru))(\/.*)?$/i);
  if (host) x = `https://${host[1]}${host[2] ?? ''}`;
  if (/^(mailto|tel):/i.test(x)) return x;
  if (x.startsWith('/') || x.startsWith('#')) return x;
  try {
    const u = new URL(x);
    if (!/^https?:$/.test(u.protocol) || /xn--/.test(u.hostname) || u.username || !/\.[a-z]{2,}$/i.test(u.hostname)) return null;
    if (u.searchParams.get('utm_source') === 'chatgpt.com') { u.searchParams.delete('utm_source'); return u.href; }
    return x;
  } catch { return null; }
}

export const parseEmail = (html: string): string | null => {
  const m = cheerio.load(html)('.tp-profile a[href^="mailto:"], #card-contact a[href^="mailto:"]').first().attr('href')?.slice(7).split('?')[0]?.trim().toLowerCase();
  return m && /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/.test(m) ? m : null;
};
