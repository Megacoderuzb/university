import assert from 'node:assert/strict';
import test from 'node:test';
import { chunks, pickVoice, speakable } from '../src/lib/speech.ts';

const v = (...l) => l.map((lang) => ({ lang }));

test('ovoz: sahifa tili, keyin turkcha faqat o‘zbekcha uchun', () => {
  assert.equal(pickVoice(v('en-US', 'tr-TR', 'uz-UZ'), 'uz')?.lang, 'uz-UZ');
  assert.equal(pickVoice(v('en-US', 'tr-TR'), 'uz')?.lang, 'tr-TR');
  assert.equal(pickVoice(v('zh-HK', 'zh_CN'), 'zh-CN')?.lang, 'zh_CN');
  assert.equal(pickVoice(v('en-US', 'tr-TR'), 'ru'), null);
  assert.equal(pickVoice([], 'uz'), null);
});
test('uzun gap bo‘linadi, so‘z yo‘qolmaydi', () => {
  const s = `Birinchi gap. ${'uzun so‘z, '.repeat(60)}oxiri!`, c = chunks(s, 'uz');
  assert.ok(c.every((x) => x.length <= 160));
  assert.equal(c.join(' ').replace(/\s/g, ''), s.replace(/\s/g, ''));
  assert.ok(chunks('汉'.repeat(400), 'zh-CN').every((x) => x.length <= 160));
  assert.deepEqual(chunks(' • — ', 'uz'), []);
});
test('o‘zbekcha yozuv ovozga moslanadi', () => {
  assert.equal(speakable("Ta'lim, köçma şahar, mağiz", 'uz', 'uz-UZ'), 'Ta’lim, ko‘chma shahar, mag‘iz');
  assert.equal(speakable('ta’lim haqida xalq', 'uz', 'tr-TR'), 'talim hakida halk');
  assert.equal(speakable("don't", 'en', 'en-US'), "don't");
});
