import assert from 'node:assert/strict';
import { test } from 'node:test';
import { around, cut } from '../src/common/text.js';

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
