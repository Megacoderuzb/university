import assert from 'node:assert/strict';
import test from 'node:test';
import { keeper } from '../src/lib/keep.ts';

const setup = (max) => {
  const t = { now: 0, calls: 0, answer: { status: 200, text: 'a' } };
  return { t, read: keeper(async () => { t.calls++; if (t.answer instanceof Error) throw t.answer; return t.answer; }, 60, max, () => t.now) };
};

test('nusxa: muddat ichida qayta so‘ralmaydi, keyin yangilanadi', async () => {
  const { t, read } = setup();
  await Promise.all([read('/x'), read('/x')]);
  assert.equal(t.calls, 1);
  t.answer = { status: 200, text: 'b' }; t.now = 59;
  assert.equal((await read('/x')).text, 'a');
  t.now = 60;
  assert.equal((await read('/x')).text, 'b');
});
test('yashirilgan sahifa: muddat o‘tishi bilan 404 bo‘ladi, qaytarilsa yana ochiladi', async () => {
  const { t, read } = setup();
  await read('/x');
  t.answer = { status: 404, text: '{}' }; t.now = 60;
  assert.equal((await read('/x')).status, 404);
  t.answer = { status: 200, text: 'a' }; t.now = 120;
  assert.equal((await read('/x')).status, 200);
});
test('API ishlamasa: oxirgi nusxa, nusxa bo‘lmasa xato va keyingi so‘rov qayta urinadi', async () => {
  const { t, read } = setup();
  await read('/x');
  t.answer = new Error('ulanmadi'); t.now = 60;
  assert.equal((await read('/x')).text, 'a');
  t.answer = { status: 503, text: '' }; t.now = 120;
  assert.equal((await read('/x')).text, 'a');
  await assert.rejects(read('/y'));
  t.answer = { status: 200, text: 'y' };
  assert.equal((await read('/y')).text, 'y');
});
test('nusxalar soni cheklangan', async () => {
  const { t, read } = setup(2);
  for (const u of ['/1', '/2', '/3']) await read(u);
  await read('/3'); assert.equal(t.calls, 3);
  await read('/1'); assert.equal(t.calls, 4);
});
