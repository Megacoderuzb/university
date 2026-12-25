import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calm, loud, personName } from '../src/common/calm.js';
import { latin } from '../src/db/tidy.js';

test('ism bosh harflardan oddiy yozuvga o‘tadi', () => {
  assert.equal(personName('RADJABOV SARDOR BAXTIYOROVIÇ'), 'Radjabov Sardor Baxtiyoroviç');
  assert.equal(personName('AXMEDOV BOBUR ALIŞER ÖĞLI'), 'Axmedov Bobur Alişer öğli');
  assert.equal(personName('ALIMBAYEVA IRODAXON ERKIN-QIZI'), 'Alimbayeva Irodaxon Erkin qizi');
  assert.equal(personName('TANATAROVA NORGUL XXX'), 'Tanatarova Norgul');
  assert.equal(personName('E&#039;ZOZA ÇULLIYEVA'), 'E’zoza Çulliyeva');
  // Oddiy yozilgan ismga tegilmaydi
  assert.equal(personName('Mohammed Abdelhalim Obaid'), 'Mohammed Abdelhalim Obaid');
});

test('sarlavha oddiy yozuvga o‘tadi, qisqartma va atoqli otlar joyida qoladi', () => {
  const cases: [string, string][] = [
    ['ÖZDJTUDA KUZGI KÖÇAT EKIŞ IŞLARI DAVOM ETMOQDA', 'ÖzDJTUda kuzgi köçat ekiş işlari davom etmoqda'],
    ['«ÖZBEK TILI — DAVLAT TILI»', '«Özbek tili — davlat tili»'],
    ['104-MAKTABDA XORIJIY TILLARNI ÖQITIŞ HOLATI ÖRGANILDI', '104-maktabda xorijiy tillarni öqitiş holati örganildi'],
    ['16.03.23 TALABA QIZLARIMIZ UNIVERSIADADA', '16.03.23 Talaba qizlarimiz universiadada'],
    ['FOREIGN LANGUAGE TEACHING AT SCHOOL NO. 104 ASSESSED', 'Foreign language teaching at school No. 104 assessed'],
    ['MINISTRY OF HIGHER EDUCATION, SCIENCE AND INNOVATION OF THE REPUBLIC OF UZBEKISTAN', 'Ministry of Higher Education, Science and Innovation of the Republic of Uzbekistan'],
    ['В УЗБЕКСКОМ ГОСУДАРСТВЕННОМ УНИВЕРСИТЕТЕ МИРОВЫХ ЯЗЫКОВ', 'В Узбекском государственном университете мировых языков'],
    ['ОБЩЕОБРАЗОВАТЕЛЬНАЯ ШКОЛА № 193', 'Общеобразовательная школа № 193'],
    ['N I Z O M', 'Nizom'],
    ['MADJIDOVA RA’NO URIŞEVNA', 'Madjidova Ra’no Urişevna'],
  ];
  for (const [from, to] of cases) assert.equal(calm(from), to);
});

test('qisqartma, guruh kodi va oddiy gap baqirish hisoblanmaydi', () => {
  for (const t of ['PhD', 'IELTS, TOEFL', 'FKOR 2125', 'UzSWLU va HEMIS', 'OAK tasarrufidagi nashrlar', 'Universitet haqida', '2411']) {
    assert.equal(loud(t), false, t);
    assert.equal(calm(t), t);
  }
});

test('kirill yozuvida qolgan o‘zbekcha gap yangi alifboga o‘tadi', () => {
  assert.equal(latin('Бугун ЎзДЖТУ профессор-ўқитувчилари'), 'Bugun ÖzDJTU professor-öqituvçilari');
  assert.equal(latin('Яшнобод туманидаги ёшлар'), 'Yaşnobod tumanidagi yoşlar');
  assert.equal(latin('Европа ва Осиё, маънавий, ЯНГИ'), 'Yevropa va Osiyo, ma’naviy, YANGI');
  assert.equal(latin('PhD даражаси 3 та'), 'PhD darajasi 3 ta');
});
