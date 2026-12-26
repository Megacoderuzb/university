import assert from 'node:assert/strict';
import test from 'node:test';
import { docNames } from '../src/lib/doc-names.ts';

const names = (...titles) => docNames(titles.map((title) => ({ title })), 'Transport', 'Körsatkiç').map((x) => x.title);
test('ko‘rsatkich raqamlari tushunarli nom oladi va raqam tartibida turadi', () => {
  assert.deepEqual(names('5.10', '5.9', '5.4', '7.17.1', '6-7'), ['Körsatkiç 5.4', 'Körsatkiç 5.9', 'Körsatkiç 5.10', 'Körsatkiç 6.7', 'Körsatkiç 7.17.1']);
  assert.deepEqual(names('Nizom', '5.10', '5.9'), ['Nizom', 'Körsatkiç 5.10', 'Körsatkiç 5.9']);
  assert.deepEqual(names('1.9', '1.9'), ['Körsatkiç 1.9, №1', 'Körsatkiç 1.9, №2']);
});
test('fayl nomidagi belgilar, bir harf va quruq raqam', () => {
  assert.deepEqual(names('UzSWLU_Water__Reuse_Policy ', 'a', '3515'), ['UzSWLU Water Reuse Policy', 'Transport', 'Transport, 3515']);
  assert.deepEqual(names('Filologiya ( ingliz tili', 'Lug‘at ( rus )'), ['Filologiya (ingliz tili)', 'Lug‘at (rus)']);
  assert.deepEqual(names('Video', 'Reja', 'Video'), ['Video 1', 'Reja', 'Video 2']);
});
