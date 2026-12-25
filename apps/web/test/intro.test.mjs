import assert from 'node:assert/strict';
import { test } from 'node:test';
import { intro } from '../src/lib/intro.ts';
import { prose } from '../src/lib/prose.ts';

const read = (html) => { const { card, doc } = intro(prose(html)); return { card, rest: doc.blocks.join(''), toc: doc.toc.map((h) => h.text) }; };

test('mudirning aloqa qatorlari kartaga o‘tadi, matnning qolgani joyida qoladi', () => {
  const { card, rest, toc } = read(`<h2>Gulyamova Mavluda Xamitovna</h2><p><strong>Lavozimi: </strong>Kafedra mudiri</p><p><strong>Qabul vaqtlari: </strong>Payşanba 9:00-12:00</p>
    <p>Tel.: +998994438707</p><p>E-mail: mavluda@mail.ru</p><p>Kafedra joylaşgan bino - Birinçi fakultet, 101-xona</p><h2>Kafedra tarixi</h2><p>2019-yilda ochilgan.</p>`);
  assert.deepEqual([card.name, card.hours, card.phones[0].tel, card.emails, card.place, card.rest], ['Gulyamova Mavluda Xamitovna', 'Payşanba, 9:00–12:00', '+998994438707', ['mavluda@mail.ru'], 'Birinçi fakultet, 101-xona', '']);
  assert.match(rest, /^<h2 id="b2">Kafedra tarixi<\/h2><p>2019-yilda/);
  assert.deepEqual(toc, ['Kafedra tarixi']);
});

test('ilmiy daraja nom yonidan olinadi, lavozim takrorlanmaydi; to‘rt tilda ham ishlaydi', () => {
  assert.deepEqual((({ name, rest, hours }) => [name, rest, hours])(read('<p>Заведующий кафедрой:<br>Кушиева Нодира, доктор педагогических наук (DSc), заведующий кафедрой</p><p>Приемное время: понедельник-суббота (9:00-19:00)</p><p>Matn</p>').card), ['Кушиева Нодира', 'Доктор педагогических наук (DSc)', 'Понедельник–суббота, 9:00–19:00']);
  assert.deepEqual((({ name, hours, place }) => [name, hours, place])(read('<p>Head of Department: Omanov Polatjon</p><p>Office hours: Mondays, 8:00 a.m. – 5:00 p.m.</p><p>Location: Main Building, Room 320</p><p>Text</p>').card), ['Omanov Polatjon', 'Mondays, 8:00 a.m.–5:00 p.m.', 'Main Building, Room 320']);
  assert.deepEqual((({ name, rest, hours }) => [name, rest, hours])(read('<p>系主任：久拉耶夫·杜斯穆罗德（教育学博士，教授）</p><p>接待时间：周一至周五 14:00–16:00</p><p>正文</p>').card), ['久拉耶夫·杜斯穆罗德', '教育学博士，教授', '周一至周五，14:00–16:00']);
});

test('aloqa qatori bo‘lmagan yoki chala tushunilgan matn o‘zgarmaydi', () => {
  for (const html of [
    '<p>Kafedra 1970-yilda tashkil etilgan.</p><p>Tel.: +998994438707</p>',
    '<p>Kafedra mudiri</p><p>2021-yildan ishlaydi</p>',
    '<p>Kafedra mudiri: Aliyev Ali<br>Telefon: +99897044667<br>Boshqa gap</p>',
  ]) { const { card, rest } = read(html); assert.equal(card.name, ''); assert.equal(rest, prose(html).blocks.join('')); }
});
