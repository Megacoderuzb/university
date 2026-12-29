import './env.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const { alive, mixed } = await import('../src/db/fixes.js');

test('lotincha so‘z ichidagi kirill harflari almashadi, kirillcha so‘z va havolaga tegilmaydi', () => {
  assert.equal(mixed('<p>Muvofiqlaşтирuvçi kengaş yöлga qöydi, Bыkova</p>'), '<p>Muvofiqlaştiruvçi kengaş yölga qöydi, Bikova</p>');
  assert.equal(mixed('<p>Книга <a href="/uploads/файл-doc.pdf">русский язык</a></p>'), '<p>Книга <a href="/uploads/файл-doc.pdf">русский язык</a></p>');
});

test('o‘lik tashqi havolalar: ko‘chgani yangi manzilga ulanadi, ochilmaydigani matn bo‘lib qoladi', () => {
  assert.equal(alive('<p>oktabrgaça http://</strong><a href="http://www.daraja.ilmiy.uz/" target="_blank"><strong>www.daraja.ilmiy.uz</strong></a></p>'), '<p>oktabrgaça </strong><a href="https://daraja.ilmiy.uz/" target="_blank"><strong>daraja.ilmiy.uz</strong></a></p>');
  assert.equal(alive('<a href="https://anjumanlar.uz/conference/5397">Batafsil</a> <a href="http://ish3.mehnat.uz/">İş</a>'), '<a href="https://anjumanlar.uz/conferences">Batafsil</a> <a href="https://ish.mehnat.uz/">İş</a>');
  assert.equal(alive('<p>как <a href="https://OTT.mehnat.uz" rel="x">https://OTT.mehnat.uz</a> и <a href="http://d-arxiv.edu.uz">d-arxiv</a></p>'), '<p>как OTT.mehnat.uz и <a href="http://d-arxiv.edu.uz">d-arxiv</a></p>');
  assert.equal(alive('<p>töplami. <u>C</u><a href="http://admin.uzswlu.uz/kcfinder/a.pdf"><u>hop etiş</u></a></p>'), '<p>töplami.</p>');
});
