import './env.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillNumbers } from '../src/common/site-data.js';
import { around, cut, normalize } from '../src/common/text.js';
import { distance, hinted, nearest, vocabOf } from '../src/public/words.js';

test('matn so‘z o‘rtasidan uzilmaydi', () => {
  assert.equal(cut('Qisqa matn.', 20), 'Qisqa matn.');
  assert.equal(cut('Birinçi gap tugadi, ikkinçisi davom etmoqda', 24), 'Birinçi gap tugadi…');
  assert.equal(cut('乌兹别克斯坦国立世界语言大学校长', 6), '乌兹别克斯坦…');
});

test('qidiruv parchasi topilgan so‘z atrofidan olinadi', () => {
  const t = 'Universitet haqida umumiy gaplar bir necha marta yozilgan. Söng nemis tili şöbasi oçilgan va davom etgan.';
  assert.equal(around(t, ['shobasi'], 40), '…nemis tili şöbasi oçilgan va davom…');
  assert.equal(around(t, ['yoq'], 30), 'Universitet haqida umumiy…');
});

test('kirillcha va lotincha yozuv qidiruvda bitta so‘z', () => {
  for (const [a, b] of [['ўқув', 'öquv'], ['Қабул', 'qabul'], ['шартнома', 'şartnoma'], ['ғоя', "g'oya"], ['ҳуқуқ', 'huquq'], ['чет эл', 'çet el'], ['ечим', 'yeçim']]) assert.equal(normalize(a!), normalize(b!));
});

test('xato yozilgan so‘zga eng yaqini topiladi', () => {
  const v = vocabOf(['stipendiyalar haqida stipendiya', 'kutubxona', 'huquq va burch', 'qabul kvotasi', 'mahoratlilik nemis tili'].map(normalize));
  assert.deepEqual(['stipendya', 'kutibxona', 'xukuk', 'qabil', 'tlili', 'zzzzqqq', '2026'].map((w) => nearest(w, v)), ['stipendiya', 'kutubxona', 'huquq', 'qabul', 'tili', null, null]);
  assert.equal(distance('ialmiy', 'ilamiy', 2), 1); assert.equal(distance('abc', 'xyzabc', 2), 3);
});

test('admin yozgan so‘zlar: qo‘shimchali so‘z, ibora va xitoycha', () => {
  const h = [{ words: 'kutubxona, library, 图书馆', pages: ['arm'] }, { words: 'turar joy', pages: ['yotoq'] }, { words: 'ish', pages: ['vakansiya'] }];
  assert.deepEqual(['Kutubxonada', 'кутубхона', '大学图书馆', 'talabalar turar joyi', 'ishonch', 'ish'].map((q) => hinted(q, h)), [['arm'], ['arm'], ['arm'], ['yotoq'], [], ['vakansiya']]);
});

test('matndagi sonlar o‘rniga hozirgisi, har tilda o‘z yozuvida', () => {
  const n = { founded: 1948, age: 78, partners: 112, countries: 29, students: 23168, staff: 1100 };
  assert.equal(fillNumbers('{founded}: {students}, {boshqa}', n, 'uz'), '1948: 23 168, {boshqa}');
  assert.equal(fillNumbers('{founded}: {students}', n, 'en'), '1948: 23,168');
});
