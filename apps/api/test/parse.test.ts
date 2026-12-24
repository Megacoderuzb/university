import './env.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const { absolute, fixHref, parseEmail, internalPath, parsePage, parsePeople, parsePost } = await import('../src/import/parse.js');
const { normalize } = await import('../src/common/text.js');

test('eski va yangi lotin yozuvi bitta shaklga keladi', () => {
  assert.equal(normalize('Öquv şo‘basi ĞOLIB çempion'), normalize("O'quv shoʻbasi G‘OLIB chempion"));
});

test('havolalar', () => {
  assert.equal(absolute('/page?url=%2Fbackend%2Fweb%2Ffiles%2FO%2527z%2520n.pdf'), 'https://uzswlu.uz/backend/web/files/O%27z%20n.pdf');
  assert.equal(absolute('/../backend/web/uploads/a.pdf'), 'https://uzswlu.uz/backend/web/uploads/a.pdf');
  assert.equal(internalPath('https://uzswlu.uz/en/about-the-university'), '/about-the-university');
  assert.equal(internalPath('https://t.me/UzSWLU'), null);
  assert.equal(absolute('javascript:void(0)'), null);
});

test('sahifa: matn, hujjat, xodim va ichki sahifalar ajratiladi', () => {
  const p = parsePage(`<h1 class="visually-hidden">Bölim</h1><section class="course-content"><div class="col-xl-3 col-lg-3"><a href="/x">yon menyu</a></div><div class="col-lg-9">
    <div class="instructor-box"><a href="#"><img src="/backend/a.jpg"></a><div class="instructor-content"><h6>Aliyev Ali</h6><h6>Boşliq</h6><p>Iş vaqti: 9-18</p></div></div>
    <div class="student-list"><div class="student-img"><a href="https://uzswlu.uz/buyruqlar"></a></div><div class="student-content"><h5><a href="https://uzswlu.uz/buyruqlar"> Buyruqlar </a></h5></div></div>
    <div class="blog"><div class="blog-content"><p style="x"><span style="font-size:20px">Matn <b>qalin</b><br><br>Ikkinçi</span></p></div></div>
    <div class="notify-item"><h6>Kodeks</h6><a class="btn" href="/../backend/web/uploads/k.pdf">Yuklab oliş</a></div></div></section>`);
  assert.equal(p.title, 'Bölim');
  assert.equal(p.body, '<p>Matn <strong>qalin</strong></p><p>Ikkinçi</p>');
  assert.deepEqual(p.children, [{ slug: 'buyruqlar', title: 'Buyruqlar' }]);
  assert.deepEqual(p.documents, [{ title: 'Kodeks', url: 'https://uzswlu.uz/backend/web/uploads/k.pdf' }]);
  assert.deepEqual(p.staff, [{ name: 'Aliyev Ali', role: 'Boşliq', note: 'Iş vaqti: 9-18', photo: 'https://uzswlu.uz/backend/a.jpg', href: null }]);
});

test('yangilik: Toshkent vaqti va sarlavha takrori', () => {
  const p = parsePost(`<h1>Çempion</h1><div class="blog"><div class="blog-image"><img src="/backend/web/uploads/news/1.jpg"></div><div class="blog-info"><div class="post-author"><span>MUALLIF</span></div> 2026-12-22 12-27 </div><div class="blog-content"><p><b>ÇEMPION</b><br><br>Matn</p></div></div>`);
  assert.equal(p.publishedAt?.toISOString(), '2026-12-22T07:27:00.000Z');
  assert.equal(p.body, '<p>Matn</p>'); assert.equal(p.author, 'MUALLIF');
});

test('xodim lavozimi aynan shu bo‘linmadan olinadi', () => {
  const [p] = parsePeople(`<div class="student-list fac-staff-card"><a href="/teacher/7911"><img src="https://hemis.uzswlu.uz/a.jpg"></a><h5>OMONOV</h5><p>Umumiy kafedra: <strong>Stajer</strong></p><p>Ingliz filologiyasi fakulteti: <strong>Dekan muovini</strong></p></div>`, 'Ingliz filologiyasi fakulteti');
  assert.deepEqual(p, { id: 7911, name: 'OMONOV', photo: 'https://hemis.uzswlu.uz/a.jpg', position: 'Dekan muovini' });
});

test('öquv binolari kartalari va mahalliy video saqlanadi', () => {
  const p = parsePage(`<section class="share-knowledge"><h2> Öquv binolari </h2><div class="card-details"><h3>Boş bino</h3><img src="/dream/a.jpg"><div class="contact-info"><p>Telefon </p><p>+998 71</p></div></div></section>`);
  assert.equal(p.title, 'Öquv binolari');
  assert.match(p.body, /<h2>Boş bino<\/h2><p><img src="https:\/\/uzswlu.uz\/dream\/a.jpg"[^>]*><\/p><p><strong>Telefon:<\/strong> \+998 71<\/p>/);
  const v = parsePage(`<h1>Fransuz tili</h1><section class="course-content"><div class="blog-content"><iframe src="/backend/web/files/v.mp4"></iframe></div></section>`);
  assert.match(v.body, /<a href="https:\/\/uzswlu.uz\/backend\/web\/files\/v.mp4"/);
});

test('röyxatdagi tashqi havola matnga tushadi', () => {
  const p = parsePage(`<h1>Qonunlar</h1><section class="course-content"><div class="student-content"><h5><a href="https://lex.uz/docs/165079"> "Elektron hujjat"
    Qonuni </a></h5></div><div class="student-content"><h5><a href="/buyruqlar">Buyruqlar</a></h5></div></section>`);
  assert.deepEqual(p.children, [{ slug: 'buyruqlar', title: 'Buyruqlar' }]);
  assert.match(p.body, /^<ul><li><a href="https:\/\/lex.uz\/docs\/165079"[^>]*>"Elektron hujjat" Qonuni<\/a><\/li><\/ul>$/);
});

test('buzuq havolalar tuzatiladi yoki olib tashlanadi', () => {
  assert.equal(fixHref('/en/my.uzbmb.uz'), 'https://my.uzbmb.uz');
  assert.equal(fixHref('http://https//www.mslu.by/?utm_source=chatgpt.com'), 'https://www.mslu.by/');
  assert.equal(fixHref('/admission)%E3%80%82'), '/admission');
  assert.equal(fixHref('http://file///C:/Users/a.html'), null);
  assert.equal(fixHref('http://Для 2024'), null);
  assert.equal(fixHref('/buyruqlar'), '/buyruqlar');
  assert.equal(fixHref('https://lex.uz/docs/1?a=b'), 'https://lex.uz/docs/1?a=b');
  assert.equal(parseEmail('<aside class="tp-profile"><a href="mailto:A.B@uzswlu.uz">x</a></aside>'), 'a.b@uzswlu.uz');
});
