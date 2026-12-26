import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mixed } from '../src/db/fixes.js';

test('lotincha so‘z ichidagi kirill harflari almashadi, kirillcha so‘z va havolaga tegilmaydi', () => {
  assert.equal(mixed('<p>Muvofiqlaşтирuvçi kengaş yöлga qöydi, Bыkova</p>'), '<p>Muvofiqlaştiruvçi kengaş yölga qöydi, Bikova</p>');
  assert.equal(mixed('<p>Книга <a href="/uploads/файл-doc.pdf">русский язык</a></p>'), '<p>Книга <a href="/uploads/файл-doc.pdf">русский язык</a></p>');
});
