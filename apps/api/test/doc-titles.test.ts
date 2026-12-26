import assert from 'node:assert/strict';
import { test } from 'node:test';
import { docTitle } from '../src/db/doc-titles.js';

test('hujjat nomi: faqat xato so‘z almashadi, harf kattaligi saqlanadi, to‘g‘ri nomga tegilmaydi', () => {
  const uz = (s: string) => docTitle({ uz: s }).uz;
  assert.equal(uz('Tili örganilayotgn mamlakatlr dabiyoti'), 'Tili örganilayotgan mamlakatlar adabiyoti');
  assert.equal(uz('AKKREDATSIYA 13'), 'AKKREDITATSIYA 13');
  assert.equal(uz('Modul description'), 'Module description');
  assert.equal(uz('Kredit modul tizimi'), 'Kredit modul tizimi');
  assert.equal(uz('Май 2021'), 'May 2021');
  const fine = { uz: 'Boş mutaxassis yöriqnomasi', ru: 'Инструкция' };
  assert.equal(docTitle(fine), fine);
});
