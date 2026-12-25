import assert from 'node:assert/strict';
import test from 'node:test';
import { contacts, dial } from '../src/lib/contacts.ts';

const phones = (c) => c.phones.map((p) => p.text);
test('xodim izohidan vaqt, telefon, ichki raqam va email ajraladi', () => {
  const c = contacts('Duşanba: 15.00-17.00 Telefon: (+998 71) 230-13-40 (Içki raqam 1009) E-mail: v.sadiyev@uzswlu.uz');
  assert.deepEqual(c, { hours: 'Duşanba, 15:00–17:00', phones: [{ tel: '+998712301340', text: '+998 71 230 13 40' }], ext: '1009', emails: ['v.sadiyev@uzswlu.uz'], rest: '' });
  assert.equal(dial(c.phones[0].tel, c.ext), 'tel:+998712301340,1009');
});
test('to‘rt tildagi yozuvlar', () => {
  assert.deepEqual([contacts('Рабочее время: 8:30-16:30Телефон: (+998 71) 230-12-93 (внутренний номер 1007)')].map((c) => [c.hours, ...phones(c), c.ext, c.rest])[0], ['8:30–16:30', '+998 71 230 12 93', '1007', '']);
  assert.deepEqual([contacts('接待时间：星期一 15:00–17:00 电话：71-230-13-73（分机号：1052）')].map((c) => [c.hours, ...phones(c), c.ext, c.rest])[0], ['星期一, 15:00–17:00', '+998 71 230 13 73', '1052', '']);
  assert.equal(contacts('Рабочее время: с 8:30 до 16:30').hours, '8:30–16:30');
});
test('bo‘sh yorliq ko‘rinmaydi, boshqa matn saqlanadi', () => {
  assert.deepEqual(contacts('Iş vaqti'), { hours: '', phones: [], ext: '', emails: [], rest: '' });
  assert.equal(contacts('1-toifali kutubxonaçi').rest, '1-toifali kutubxonaçi');
  assert.equal(contacts('会计').rest, '会计');
});
