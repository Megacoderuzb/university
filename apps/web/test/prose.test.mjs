import assert from 'node:assert/strict';
import test from 'node:test';
import { blocks, fold, linkify, links, plain, prose, story, without } from '../src/lib/prose.ts';

test('qalin qator sarlavhaga aylanadi, mundarija yig‘iladi', () => {
  const d = prose('<p>Kafedra 1994-yilda ochilgan.</p><p><strong>Kafedra tarixi:</strong></p><p>Matn. Yana matn.</p><p><strong>Telefon orqali murojaat qiling.</strong></p><p>Oxiri</p><p>Yana</p>');
  assert.deepEqual(d.toc, [{ id: 'b1', text: 'Kafedra tarixi' }]);
  assert.equal(d.blocks[1], '<h2 id="b1">Kafedra tarixi</h2>');
  assert.equal(d.blocks[3], '<p><strong>Telefon orqali murojaat qiling.</strong></p>');
});
test('boshdan oyoq qalin matn sarlavhalarga bo‘linmaydi, email va jadval ichi ham', () => {
  assert.equal(prose('<p><strong>Birinchi qator</strong></p><p><strong>Ikkinchi qator</strong></p>').toc.length, 0);
  assert.equal(prose('<p><strong>E-mail: a@uzswlu.uz</strong></p><p>x</p><p>y</p>').toc.length, 0);
  assert.equal(prose('<table><tbody><tr><td><p><strong>Kurslar</strong></p></td><td>1</td></tr></tbody></table><p>x</p>').toc.length, 0);
});
test('sarlavhaga yozilgan butun xatboshi oddiy matn bo‘ladi, bosqichlar tartibga keladi', () => {
  const long = 'Universitet dunyoning 180 dan ortiq oliy ta’lim muassasasi bilan yaqindan hamkorlik qiladi va bu ro‘yxat har yili kengayib bormoqda.';
  const d = prose(`<h2><strong>${long}</strong></h2><h3>Maqsad</h3><p>a</p><h4>Vazifa</h4><p>b</p>`);
  assert.equal(d.blocks[0], `<p>${long}</p>`);
  assert.deepEqual(d.blocks.slice(1), ['<h2 id="b1">Maqsad</h2>', '<p>a</p>', '<h3>Vazifa</h3>', '<p>b</p>']);
});
test('sahifa nomining takrori olib tashlanadi, matn yo‘qolmaydi', () => {
  assert.deepEqual(prose('<p><strong>“Rus tili” kafedrasi</strong></p><p>Matn</p>', 'Rus tili kafedrasi').blocks, ['<p>Matn</p>']);
  const html = 'boshida ochiq matn <strong>va qalin</strong><p>a</p><ul><li>b<ul><li>c</li></ul></li></ul><hr /><p>d</p>';
  assert.equal(plain(blocks(html).join('')), plain(html));
  assert.deepEqual(blocks(html).map((b) => b.slice(0, 4)), ['<p>b', '<p>a', '<ul>', '<hr ', '<p>d']);
});
test('nomning boshqacha yozilgani ham takror, yolg‘iz katta sarlavha qolganlari bilan tenglashadi', () => {
  const d = prose('<h2>Ingliz tili birinçi fakulteti</h2><h3>Tarix</h3><p>a</p><h3>Rahbariyat</h3><h4>Dekan</h4><p>b</p>', 'Ingliz tili №1 fakulteti');
  assert.deepEqual(d.blocks, ['<h2 id="b1">Tarix</h2>', '<p>a</p>', '<h2 id="b2">Rahbariyat</h2>', '<h3>Dekan</h3>', '<p>b</p>']);
  assert.deepEqual(prose('<h2>Biz haqimizda</h2><p>a</p><h3>Imkoniyatlar</h3><p>b</p><h3>Hujjatlar</h3><p>c</p>', 'Qo‘shma dasturlar').toc.map((x) => x.text), ['Biz haqimizda', 'Imkoniyatlar', 'Hujjatlar']);
  assert.equal(prose('<h2>Fakultet tarixi</h2><p>a</p>', 'Rus filologiyasi fakulteti').toc.length, 1);
  assert.equal(prose('<h2>Reja-moliya bölimi boşliği vazifalari</h2><p>a</p>', 'Reja-moliya bölimi').toc.length, 1);
});
test('qalin boshlangan uzun xatboshi sarlavha va matnga ajraladi', () => {
  const long = 'Kafedra 1970-yilda tashkil topgan. '.repeat(8).trim();
  assert.deepEqual(prose(`<p><strong>Kafedra tarixi:</strong> ${long}</p><p>b</p>`).blocks, ['<h2 id="b1">Kafedra tarixi</h2>', `<p>${long}</p>`, '<p>b</p>']);
  assert.equal(prose('<p><strong>Dekan:</strong> Azzamov Yusufjon</p><p>b</p>').toc.length, 0);
});
test('telefon va email bosiladigan bo‘ladi, bori takrorlanmaydi', () => {
  assert.equal(linkify('Tel: (+998 71) 230-13-73, a@uzswlu.uz'), 'Tel: <a href="tel:+998712301373">(+998 71) 230-13-73</a>, <a href="mailto:a@uzswlu.uz">a@uzswlu.uz</a>');
  const has = '<a href="mailto:a@uzswlu.uz">a@uzswlu.uz</a>';
  assert.equal(linkify(has), has);
  assert.equal(linkify('Şifr 60230100, 2026-yil'), 'Şifr 60230100, 2026-yil');
});
test('uzun matnning davomi ajraladi, boshi sarlavha bilan tugamaydi', () => {
  const p = `<p>${'a'.repeat(500)}</p>`, [head, rest] = fold([p, p, '<h2 id="b1">X</h2>', p, p]);
  assert.deepEqual([head.length, rest.length], [2, 3]);
  assert.deepEqual(fold([p, p])[1], []);
  assert.equal(fold([p, '<h2>X</h2>', p, p, p], 501)[0].length, 1);
});
test('bitta ustunli jadval matnga aylanadi, bo‘sh ustun va qator tushib qoladi, nomli qator sarlavha bo‘ladi', () => {
  const row = (...c) => `<tr>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`, t = (...r) => `<table><tbody>${r.join('')}</tbody></table>`;
  assert.deepEqual(prose(t(row('<p><strong>Muddati:</strong></p>'), row('<p>Yiliga 4 marta</p><ul><li>a</li></ul>'))).blocks, ['<h2 id="b1">Muddati</h2>', '<p>Yiliga 4 marta</p>', '<ul><li>a</li></ul>']);
  assert.equal(prose(t(row('', '№', 'Ism'), row('', '1', 'Aziz'), row('', '', ''), row('', '2', 'Bahor'))).blocks[0].match(/<th>/g).length, 2);
  assert.match(prose(t(row('№', 'Ism'), row('1', 'Aziz'), row('2', 'Bahor'))).blocks[0], /<thead><tr><th>№<\/th><th>Ism<\/th><\/tr><\/thead><tbody><tr><td>1<\/td>/);
  // O'zgartirishga hojat yo'q jadval qanday bo'lsa, shunday qoladi
  const same = t(row('60230100', 'Filologiya'), row('60230200', 'Tarjima'));
  assert.equal(prose(same).blocks[0], `<div class="table" tabindex="0">${same}</div>`);
  // Jadval ichidagi jadval: tashqisi bitta katak bo'lsa, ichidagisi qoladi
  assert.deepEqual(prose(t(row(`<p>Fanlar</p>${same}`))).blocks.map((b) => b.slice(0, 8)), ['<p>Fanla', '<div cla']);
  assert.equal(prose('<table><tbody><tr><td> </td></tr></tbody></table>').blocks.length, 0);
});
test('matndagi sayt manzili bosiladigan bo‘ladi, tinish belgisi havolaga kirmaydi', () => {
  const a = (u, t = u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  assert.equal(linkify('Qarang: https://t.me/uzdjtu. Keyingi'), `Qarang: ${a('https://t.me/uzdjtu')}. Keyingi`);
  assert.equal(linkify('网址www.phd.uz）和 https://lex.uz/docs/-1?a=1，'), `网址${a('https://www.phd.uz', 'www.phd.uz')}）和 ${a('https://lex.uz/docs/-1?a=1')}，`);
  assert.equal(linkify(a('https://x.uz')), a('https://x.uz'));
});
test('faqat havolalardan iborat matn ro‘yxatga aylanadi, videolar matnda qoladi', () => {
  const list = (html) => links(prose(html)).list, frame = '<p><iframe src="https://www.youtube.com/embed/a" title="YouTube video player"></iframe></p>';
  assert.deepEqual(list('<ul><li><a href="/ec">EC</a></li><li><a href="https://a.uz/?x=1&amp;y=2">Nizom</a>;</li></ul>'), [{ url: '/ec', title: 'EC' }, { url: 'https://a.uz/?x=1&y=2', title: 'Nizom' }]);
  assert.deepEqual(list('<p>Batafsil: <a href="/ec">EC</a></p>'), []);
  const mixed = links(prose(`<p><a href="/a.mp4">Video</a></p>${frame}${frame}`, 'Ispan tili'));
  assert.equal(mixed.list.length, 1);
  assert.deepEqual(mixed.doc.blocks, ['<div class="frames"><iframe src="https://www.youtube.com/embed/a" title="Ispan tili, video 1"></iframe><iframe src="https://www.youtube.com/embed/a" title="Ispan tili, video 2"></iframe></div>']);
  // Gap bor joyda hech narsa ko'chmaydi
  assert.equal(links(prose(`<p>Kiriş so‘zi</p>${frame}`)).doc.blocks.length, 2);
});

test('yangilik matnidan suratlar ajraladi, gaplar alohida xatboshi bo‘ladi', () => {
  const got = story('<p><strong>Sarlavha</strong><br>\n<img alt="" src="/a.webp"><br>\nBirinçi gap.<br>\nIkkinçi gap<br>davomi.</p><p><img src="/b.webp"></p>');
  assert.deepEqual(got, { html: '<p><strong>Sarlavha</strong></p>\n<p>Birinçi gap.</p>\n<p>Ikkinçi gap<br>davomi.</p>', shots: ['/a.webp', '/b.webp'] });
  // Teg ichidagi surat teglarni buzmaydi
  assert.equal(story('<p><strong>Bir <img src="/a.webp"> ikki</strong></p>').html, '<p><strong>Bir  ikki</strong></p>');
  assert.deepEqual(story('<p><img src="/a.webp"></p>'), { html: '', shots: ['/a.webp'] });
});
test('manzilsiz havola va tagiga chizilgan yozuv oddiy matn bo‘ladi, haqiqiy havola qoladi', () => {
  assert.deepEqual(prose('<p><a name="x">Matn</a> va <u>yozuv</u> <a href="/a">havola</a></p>').blocks, ['<p>Matn va yozuv <a href="/a">havola</a></p>']);
  assert.equal(prose('<p>a</p><p><strong><a href="/a">Ariza topshirish</a></strong></p><p>b</p>').toc.length, 0);
});
test('yaxlit uzun matn xatboshilarga bo‘linadi, qisqartmalar gap oxiri emas, matn yo‘qolmaydi', () => {
  const line = 'Kafedra 1999-yilda prof. Karimov va A. Navoiy nomidagi jamg‘arma yordamida tashkil etilgan bo‘lib, hozir unda o‘ttizta o‘qituvchi ishlaydi. ', long = `<p>${line.repeat(10).trim()}</p>`;
  const { blocks: out } = prose(long);
  assert.ok(out.length > 1 && out.every((b) => plain(b).length < 900 && b.endsWith('ishlaydi.</p>')));
  assert.equal(out.map(plain).join(' '), plain(long));
  const br = prose(`<p><strong>Kafedra mudiri:<br>Tarixi</strong><br />${line.repeat(3)}<br>Oxirgi qator</p><p>x</p>`).blocks;
  assert.deepEqual([br[0], br[1], br.at(-2)], ['<h2 id="b1">Kafedra mudiri</h2>', '<h2 id="b2">Tarixi</h2>', '<p>Oxirgi qator</p>']);
  assert.equal(prose('<p>Manzil: Toshkent<br>Tel: 1</p>').blocks.length, 1);
});
test('nuqtali vergul bilan tugagan qatorlar ro‘yxat bo‘ladi, tartib raqami saqlanadi', () => {
  assert.deepEqual(prose('<p>Vazifalari:</p><p>- dars jadvali;</p><p>ariza qabuli;</p><p>ma’lumotnoma berish.</p>').blocks, ['<p>Vazifalari:</p>', '<ul><li>dars jadvali;</li><li>ariza qabuli;</li><li>ma’lumotnoma berish.</li></ul>']);
  assert.deepEqual(prose('<p>34. Ariza;</p><p>35. Shartnoma;</p>').blocks, ['<ol start="34" style="counter-reset:band 33"><li>Ariza;</li><li>Shartnoma;</li></ol>']);
  assert.equal(prose('<p>a) birinchi;</p><p>b) ikkinchi;</p>').blocks.length, 2);
});
test('kartalarni takrorlagan kafedralar ro‘yxati sarlavhasi bilan tushib qoladi', () => {
  const doc = prose('<h2>Tarix</h2><p>a</p><h2>Fakultet kafedralari</h2><ul><li>Rus tili kafedrasi</li><li>Koreys tili kafedrasi</li></ul><h2>Hamkorlik</h2><p>b</p>');
  assert.deepEqual(without(doc, ['Rus tili kafedrasi', 'Koreys tili kafedrasi']).toc.map((h) => h.text), ['Tarix', 'Hamkorlik']);
  assert.equal(without(doc, ['Rus tili kafedrasi']), doc);
});
test('nomi va sanasi ketma-ket yozilgan anjumanlar kartalarga aylanadi, mundarijaga tushmaydi', () => {
  const one = (n, when) => `<p><strong>“Tilşunoslik masalalari ${n}”</strong></p><p>${when}, 2026-yil<br>\nXalqaro anjuman<br>\n<a href="https://x.uz/${n}">Batafsil</a></p>`;
  const d = prose(`<p>Kirish matni shu yerda.</p>${one(1, '19-fevral')}${one(2, '22–23-aprel')}${one(3, '4-mart')}<p><strong>Aloqa uchun</strong></p><p>Matn</p>`);
  assert.equal(d.blocks.length, 4);
  assert.match(d.blocks[1], /^<ul class="talks"><li><p class="when"><b>19<\/b> fevral<\/p><div><h3>“Tilşunoslik masalalari 1”<\/h3><p>Xalqaro anjuman<\/p><p><a /);
  assert.match(d.blocks[1], /<b>22–23<\/b> aprel/);
  assert.deepEqual(d.toc.map((x) => x.text), ['Aloqa uchun']);
  assert.equal(prose(`<p>Kirish.</p>${one(1, '19-fevral')}${one(2, '4-mart')}`).toc.length, 2);
});
test('so‘z o‘rtasida uzilgan qalin yozuv so‘z oxirigacha cho‘ziladi', () => {
  assert.equal(prose('<p>Talaba <strong>Umirzakov Esenkeldiyevi</strong>ç oltin medal oldi.</p>').blocks[0], '<p>Talaba <strong>Umirzakov Esenkeldiyeviç</strong> oltin medal oldi.</p>');
  assert.equal(prose('<p><strong>Dekan</strong> Azzamov</p>').blocks[0], '<p><strong>Dekan</strong> Azzamov</p>');
});
