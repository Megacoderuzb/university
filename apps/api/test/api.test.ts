import './env.js';
import 'reflect-metadata';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { eq, sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const { connect } = await import('../src/db/connect.js');
const { createApp } = await import('../src/create-app.js');
const { hashPassword } = await import('../src/auth/auth.service.js');
const { totpAt } = await import('../src/common/crypto.js');
const s = await import('../src/db/schema.js');
const { programFiles } = await import('../src/public/program-files.js');

const { db, pool } = connect();
let app: NestFastifyApplication;
const PASS = 'juda-uzun-parol-1';
let ipSeq = 1;
type Opt = { cookie?: string; csrf?: string; body?: unknown; ip?: string; origin?: string; headers?: Record<string, string>; raw?: Buffer };
/** Har so'rov yangi IP'dan: tezlik cheklovi faqat o'z testida ishga tushsin */
async function call(method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', url: string, o: Opt = {}) {
  const r = await app.inject({
    method, url: '/v1' + url, payload: (o.raw ?? o.body) as object | undefined,
    headers: { 'x-forwarded-for': o.ip ?? `10.1.${ipSeq >> 8}.${ipSeq++ & 255}`, ...(o.cookie ? { cookie: o.cookie } : {}), ...(o.csrf ? { 'x-csrf-token': o.csrf } : {}), ...(o.origin ? { origin: o.origin } : {}), ...o.headers },
  });
  return { status: r.statusCode, headers: r.headers, body: r.body ? (() => { try { return JSON.parse(r.body); } catch { return r.body; } })() : null };
}
async function login(email: string, code?: string) {
  const r = await call('POST', '/auth/login', { body: { email, password: PASS, code } });
  const cookie = String(r.headers['set-cookie'] ?? '').split(';')[0]!;
  const me = cookie ? await call('GET', '/auth/me', { cookie }) : null;
  return { r, cookie, csrf: me?.body.csrfToken as string };
}

before(async () => {
  if (!/_test$/.test(new URL(process.env.DATABASE_URL!).pathname)) throw new Error('Test bazasi nomi _test bilan tugashi kerak');
  await db.execute(sql`drop schema public cascade`); await db.execute(sql`create schema public`);
  await db.execute(sql`drop schema if exists drizzle cascade`); await db.execute(sql`create extension if not exists pg_trgm`);
  await migrate(db, { migrationsFolder: fileURLToPath(new URL('../../drizzle', import.meta.url)) });
  const passwordHash = await hashPassword(PASS);
  await db.insert(s.users).values([
    { email: 'admin@x.test', fullName: 'Admin', role: 'admin', passwordHash }, { email: 'editor@x.test', fullName: 'Muharrir', role: 'editor', passwordHash },
    { email: 'qabul@x.test', fullName: 'Qabulxona', role: 'reception', passwordHash }, { email: 'lock@x.test', fullName: 'Lock', role: 'editor', passwordHash },
  ]);
  app = await createApp(); await app.init(); await app.getHttpAdapter().getInstance().ready();
});
after(async () => { await app.close(); await pool.end(); });

const appeal = { type: 'ariza', addressee: 'study', fullName: 'Aliyev Ali Valiyeviç', address: 'Toşkent, Çilonzor 5', phone: '+998 90 123 45 67', email: '', text: 'Diplom nusxasini olmoqçiman, yordam bering.', consent: true };

test('murojaat: shifrlanadi, 15 kun muddat, kod bilan kuzatiladi, javob beriladi', async () => {
  const c = await call('POST', '/appeals', { body: appeal });
  assert.equal(c.status, 201);
  assert.match(c.body.code, /^[A-Z2-9]{10}$/);
  const days = (+new Date(c.body.dueAt) - Date.now()) / 86_400_000;
  assert.ok(days > 14.9 && days <= 15);
  const raw = (await db.execute(sql`select * from appeals where number = ${c.body.number}`)).rows[0]!;
  assert.ok(!JSON.stringify(raw).includes('Aliyev') && !JSON.stringify(raw).includes('Diplom') && !JSON.stringify(raw).includes(c.body.code));

  assert.equal((await call('POST', '/appeals/status', { body: { number: c.body.number, code: 'AAAAAAAAAA' } })).status, 404);
  const q = await login('qabul@x.test');
  const id = raw.id as string;
  assert.equal((await call('GET', `/admin/appeals/${id}`, { cookie: q.cookie })).body.name, appeal.fullName);
  assert.equal((await call('PATCH', `/admin/appeals/${id}`, { cookie: q.cookie, csrf: q.csrf, body: { status: 'answered' } })).status, 400);
  assert.equal((await call('PATCH', `/admin/appeals/${id}`, { cookie: q.cookie, csrf: q.csrf, body: { status: 'answered', answer: 'Hujjat tayyor.' } })).status, 204);
  assert.equal((await call('PATCH', `/admin/appeals/${id}`, { cookie: q.cookie, csrf: q.csrf, body: { status: 'in_review' } })).status, 409);
  const st = await call('POST', '/appeals/status', { body: { number: c.body.number, code: c.body.code.toLowerCase() } });
  assert.equal(st.body.status, 'answered'); assert.equal(st.body.answer, 'Hujjat tayyor.');
  const log = (await db.execute(sql`select action from audit_logs where entity = 'appeal' order by id`)).rows.map((r) => r.action);
  assert.deepEqual(log, ['appeal_viewed', 'appeal_answered']);
});

test('murojaat: rozilik, manzil va to‘liq ism majburiy; bot maydoni rad etiladi', async () => {
  for (const bad of [{ consent: false }, { address: '' }, { fullName: 'Ali' }, { website: 'http://spam' }, { addressee: 'xyz' }]) {
    assert.equal((await call('POST', '/appeals', { body: { ...appeal, ...bad } })).status, 400, JSON.stringify(bad));
  }
});

test('murojaat: bitta IP dan soatiga 5 ta', async () => {
  const st: number[] = [];
  for (let i = 0; i < 6; i++) st.push((await call('POST', '/appeals', { body: appeal, ip: '10.9.9.9' })).status);
  assert.deepEqual(st, [201, 201, 201, 201, 201, 429]);
});

test('huquqlar: kirmagan, boshqa rol, CSRF va begona Origin', async () => {
  assert.equal((await call('GET', '/admin/posts')).status, 401);
  const e = await login('editor@x.test'), q = await login('qabul@x.test');
  assert.equal((await call('GET', '/admin/appeals', { cookie: e.cookie })).status, 403);
  assert.equal((await call('GET', '/admin/posts', { cookie: q.cookie })).status, 403);
  assert.equal((await call('GET', '/admin/users', { cookie: e.cookie })).status, 403);
  const post = { kind: 'news', title: { uz: 'Sinov' }, body: { uz: '<p>x</p>' }, cover: null, status: 'published', publishedAt: '2026-01-01' };
  assert.equal((await call('POST', '/admin/posts', { cookie: e.cookie, body: post })).status, 403);
  assert.equal((await call('POST', '/admin/posts', { cookie: e.cookie, csrf: e.csrf, origin: 'https://evil.test', body: post })).status, 403);
  const ok = await call('POST', '/admin/posts', { cookie: e.cookie, csrf: e.csrf, origin: 'http://localhost:3000', body: post });
  assert.equal(ok.status, 201);
  assert.equal((await call('DELETE', `/admin/posts/${ok.body.id}`, { cookie: e.cookie, csrf: e.csrf })).status, 403);
  await call('POST', '/auth/logout', { cookie: e.cookie, csrf: e.csrf });
  assert.equal((await call('GET', '/auth/me', { cookie: e.cookie })).status, 401);
});

test('yangilik: XSS tozalanadi, qoralama ko‘rinmaydi, eski va yangi yozuvda qidiriladi', async () => {
  const e = await login('editor@x.test');
  const base = { kind: 'news', cover: null, publishedAt: '2026-02-01' };
  const p = await call('POST', '/admin/posts', { cookie: e.cookie, csrf: e.csrf, body: { ...base, status: 'published', title: { uz: 'Öquv yili boşlandi' }, body: { uz: '<p onclick="x()">Salom<script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">h</a></p><iframe src="https://evil.test"></iframe>' } } });
  const got = (await call('GET', `/posts/${p.body.slug}`)).body.body as string;
  assert.ok(!/script|onerror|onclick|evil/.test(got), got);
  const d = await call('POST', '/admin/posts', { cookie: e.cookie, csrf: e.csrf, body: { ...base, status: 'draft', title: { uz: 'Maxfiy qoralama' }, body: {} } });
  assert.equal((await call('GET', `/posts/${d.body.slug}`)).status, 404);
  for (const q of ["o'quv", 'oʻquv yili boshlandi', 'ÖQUV', 'boshlandi oquv']) {
    assert.equal((await call('GET', `/search?q=${encodeURIComponent(q)}`)).body.posts.length, 1, q);
  }
  assert.equal((await call('GET', `/search?q=${encodeURIComponent('maxfiy')}`)).body.posts.length, 0);
  assert.equal((await call('GET', `/search?q=${encodeURIComponent('%%')}`)).body.posts.length, 0);
});

test('parol 5 marta xato: hisob qulflanadi, to‘g‘ri parol ham o‘tmaydi', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/auth/login', { body: { email: 'lock@x.test', password: 'xato' } })).status, 401);
  assert.equal((await login('lock@x.test')).r.status, 429);
});

test('ikki bosqichli kirish: kod talab qilinadi va qayta ishlatilmaydi', async () => {
  const a = await login('admin@x.test');
  const { secret } = (await call('POST', '/auth/totp/start', { cookie: a.cookie, csrf: a.csrf })).body;
  const step = Math.floor(Date.now() / 30_000);
  assert.equal((await call('POST', '/auth/totp/confirm', { cookie: a.cookie, csrf: a.csrf, body: { code: totpAt(secret, step) } })).status, 204);
  assert.equal((await login('admin@x.test')).r.body.needCode, true);
  assert.equal((await login('admin@x.test', totpAt(secret, step))).r.status, 401);
  const next = await login('admin@x.test', totpAt(secret, step + 1));
  assert.equal(next.r.status, 200); assert.ok(next.csrf);
});

test('fayl: tarkibi tekshiriladi, rasm webp bo‘ladi, HTML rad etiladi', async () => {
  const e = await login('editor@x.test');
  const up = (name: string, buf: Buffer) => {
    const raw = Buffer.concat([Buffer.from(`--b\r\nContent-Disposition: form-data; name="file"; filename="${name}"\r\nContent-Type: image/png\r\n\r\n`), buf, Buffer.from('\r\n--b--\r\n')]);
    return call('POST', '/admin/media', { cookie: e.cookie, csrf: e.csrf, raw, headers: { 'content-type': 'multipart/form-data; boundary=b' } });
  };
  assert.equal((await up('rasm.png', Buffer.from('<html><script>alert(1)</script></html>'))).status, 400);
  const ok = await up('../../rasm.png', await sharp({ create: { width: 20, height: 20, channels: 3, background: 'red' } }).png().toBuffer());
  assert.equal(ok.status, 201); assert.match(ok.body.url, /^\/uploads\/[0-9a-f]{2}\/[0-9a-f]{32}\.webp$/);
  const f = await app.inject({ url: ok.body.url });
  assert.equal(f.headers['content-type'], 'image/webp'); assert.match(String(f.headers['content-security-policy']), /default-src 'none'/);
});

test('xato so‘rovlar 500 bermaydi', async () => {
  assert.equal((await call('GET', '/people/abc')).status, 400);
  assert.equal((await call('GET', '/posts?page=-1')).status, 400);
  assert.equal((await call('GET', '/pages/yoq')).status, 404);
  const long = await call('GET', '/pages/' + 'a'.repeat(200));
  assert.equal(long.status, 404); assert.doesNotMatch(JSON.stringify(long.body), /Cannot GET/); // yo'l topilgan, sahifa yo'q
  assert.equal((await call('POST', '/auth/login', { raw: Buffer.from('{bad'), headers: { 'content-type': 'application/json' } })).status, 400);
});

const person = { name: 'Karimova Nodira', photo: null, email: '', phone: '', bio: {}, positions: [] as unknown[] };
/** Admin sinovida ikki bosqichli kirish yoqiladi, shuning uchun bu yerda alohida administrator */
async function boss() {
  await db.insert(s.users).values({ email: 'boss@x.test', fullName: 'Boshliq', role: 'admin', passwordHash: await hashPassword(PASS) }).onConflictDoNothing();
  const a = await login('boss@x.test');
  return (method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', url: string, body?: unknown) => call(method as 'GET', url, { cookie: a.cookie, csrf: a.csrf, body });
}

test('xodim: fakultet va kafedraga biriktiriladi, saytda ko‘rinadi, o‘chiriladi', async () => {
  const a = await boss();
  const f = await a('POST', '/admin/faculties', { slug: 'sinov-fakulteti', name: { uz: 'Sinov fakulteti' }, body: {}, image: null, order: 1 });
  assert.equal(f.status, 201);
  assert.equal((await a('POST', '/admin/faculties', { slug: 'sinov-fakulteti', name: { uz: 'X' }, body: {}, image: null, order: 1 })).status, 409);
  const c = await a('POST', '/admin/chairs', { slug: 'sinov-kafedrasi', name: { uz: 'Sinov kafedrasi' }, body: {}, facultyId: f.body.id, order: 1 });
  const pos = [{ type: 'faculty', unitId: f.body.id, position: 'Dekan', order: 1 }, { type: 'chair', unitId: c.body.id, position: 'Dotsent', order: 2 }];
  const p = await a('POST', '/admin/people', { ...person, phone: '+998 71 230 00 00', bio: { uz: '<p>Filolog<script>x</script></p>' }, positions: pos });
  assert.equal(p.status, 201); assert.ok(p.body.id >= 1_000_000);
  const pub = (await call('GET', `/people/${p.body.id}`)).body;
  assert.equal(pub.positions.length, 2); assert.equal(pub.bio, '<p>Filolog</p>'); assert.equal(pub.email, null);
  assert.equal((await call('GET', '/faculties/sinov-fakulteti')).body.staff[0].position, 'Dekan');
  assert.equal((await a('GET', '/admin/people?q=nodira')).body.items[0].position, 'Dekan');
  assert.equal((await a('PATCH', `/admin/people/${p.body.id}`, { ...person, positions: [pos[1]] })).status, 204);
  assert.deepEqual((await a('GET', `/admin/people/${p.body.id}`)).body.positions, [pos[1]]);
  // Yo'q bo'linma: butun o'zgarish bekor bo'ladi, eski lavozim saqlanadi
  assert.equal((await a('PATCH', `/admin/people/${p.body.id}`, { ...person, positions: [{ ...pos[0], unitId: 99999 }] })).status, 400);
  assert.equal((await a('GET', `/admin/people/${p.body.id}`)).body.positions.length, 1);
  assert.equal((await a('DELETE', `/admin/faculties/${f.body.id}`)).status, 409);
  const two = await Promise.all([a('POST', '/admin/people', person), a('POST', '/admin/people', person)]);
  assert.deepEqual(two.map((x) => x.status), [201, 201]);
  assert.equal((await a('DELETE', `/admin/people/${p.body.id}`)).status, 204);
  assert.equal((await call('GET', `/people/${p.body.id}`)).status, 404);
  assert.equal((await a('DELETE', `/admin/chairs/${c.body.id}`)).status, 204);
  assert.equal((await a('DELETE', `/admin/faculties/${f.body.id}`)).status, 204);
});

test('dastur, menyu bo‘limi va sahifa: yaratish, bog‘liqlik, o‘chirish', async () => {
  const a = await boss();
  const g = { code: '60230100', level: 'bachelor', form: 'day', name: { uz: 'Filologiya' }, language: 'en', order: 1 };
  const p = await a('POST', '/admin/programs', g);
  assert.equal(p.status, 201); assert.equal((await a('POST', '/admin/programs', g)).status, 409);
  assert.equal((await a('PATCH', `/admin/programs/${p.body.id}`, { ...g, form: 'evening' })).status, 204);
  assert.equal((await call('GET', '/programs')).body.find((x: { code: string }) => x.code === g.code).form, 'evening');
  assert.equal((await a('DELETE', `/admin/programs/${p.body.id}`)).status, 204);

  assert.equal((await a('POST', '/admin/sections', { key: 'sinov', title: { uz: 'Sinov' }, order: 9 })).status, 201);
  const page = { slug: 'ota', sectionKey: 'sinov', parentId: null as number | null, externalUrl: null, title: { uz: 'Ota' }, body: {}, documents: [], staff: [{ name: { uz: 'Rahbar' }, role: { uz: 'Rektor' }, note: {}, photo: null, href: null }], order: 1, status: 'published' };
  const x = await a('POST', '/admin/pages', page), y = await a('POST', '/admin/pages', { ...page, slug: 'bola', parentId: x.body.id });
  assert.equal((await call('GET', '/pages/ota')).body.staff[0].role, 'Rektor');
  assert.equal((await a('PATCH', `/admin/pages/${x.body.id}`, { ...page, parentId: y.body.id })).status, 400);
  assert.equal((await a('DELETE', `/admin/pages/${x.body.id}`)).status, 409);
  assert.equal((await a('DELETE', '/admin/sections/sinov')).status, 409);
  for (const id of [y.body.id, x.body.id]) assert.equal((await a('DELETE', `/admin/pages/${id}`)).status, 204);
  // Menyu ikki qavatdan oshmaydi, ichida guruhi bor bo'lim o'chmaydi
  const g1 = { key: 'guruh', title: { uz: 'Guruh' }, order: 1, parentKey: 'sinov' };
  assert.equal((await a('POST', '/admin/sections', g1)).status, 201);
  assert.equal((await a('POST', '/admin/sections', { ...g1, key: 'guruh2', parentKey: 'guruh' })).status, 400);
  assert.equal((await a('PATCH', '/admin/sections/sinov', { title: { uz: 'Sinov' }, order: 9, parentKey: 'sinov' })).status, 400);
  assert.equal((await a('DELETE', '/admin/sections/sinov')).status, 409);
  assert.equal((await a('DELETE', '/admin/sections/guruh')).status, 204);
  assert.equal((await a('DELETE', '/admin/sections/sinov')).status, 204);
});

test('sozlamalar: shakli tekshiriladi, muharrirga yopiq', async () => {
  const a = await boss(), e = await login('editor@x.test');
  assert.equal((await a('PUT', '/admin/settings/emails', { value: ['a@b.uz'] })).status, 204);
  assert.deepEqual((await call('GET', '/site')).body.settings.emails, ['a@b.uz']);
  for (const [k, value] of [['emails', []], ['buildings', []], ['services', [{ name: 'X', url: 'javascript:alert(1)', key: 'x' }]], ['social', { telegram: 'yoq' }]] as const) {
    assert.equal((await a('PUT', `/admin/settings/${k}`, { value })).status, 400, k);
  }
  const line = { name: { uz: 'Magistratura' }, ext: '1029, 1030' }, office = { phone: '+998 71 230 13 73', hours: { uz: 'Duşanba–şanba' }, telegram: '', lines: [line] };
  assert.equal((await a('PUT', '/admin/settings/admission', { value: office })).status, 204);
  assert.deepEqual((await call('GET', '/site')).body.settings.admission, office);
  for (const bad of [{ phone: 'yöq' }, { telegram: 't.me/x' }, { lines: [{ ...line, ext: '1029 yoki 1030' }] }]) assert.equal((await a('PUT', '/admin/settings/admission', { value: { ...office, ...bad } })).status, 400);
  for (const k of ['_seeded', 'constructor']) assert.equal((await a('PUT', `/admin/settings/${k}`, { value: 1 })).status, 404);
  assert.equal((await call('GET', '/admin/settings', { cookie: e.cookie })).status, 403);
  assert.equal((await call('GET', '/admin/stats', { cookie: e.cookie })).status, 200);
});

test('fayl: ishlatilayotgani o‘chmaydi', async () => {
  const a = await boss(), b = await login('boss@x.test');
  const img = await sharp({ create: { width: 20, height: 20, channels: 3, background: 'blue' } }).png().toBuffer();
  const raw = Buffer.concat([Buffer.from('--b\r\nContent-Disposition: form-data; name="file"; filename="kok.png"\r\nContent-Type: image/png\r\n\r\n'), img, Buffer.from('\r\n--b--\r\n')]);
  const { url } = (await call('POST', '/admin/media', { cookie: b.cookie, csrf: b.csrf, raw, headers: { 'content-type': 'multipart/form-data; boundary=b' } })).body;
  const m = (await a('GET', '/admin/media?q=kok&type=image')).body.items[0];
  assert.equal(m.url, url);
  const p = await a('POST', '/admin/people', { ...person, photo: url });
  assert.equal((await a('DELETE', `/admin/media/${m.id}`)).status, 409);
  await a('DELETE', `/admin/people/${p.body.id}`);
  assert.equal((await a('DELETE', `/admin/media/${m.id}`)).status, 204);
  assert.equal((await app.inject({ url })).statusCode, 404);
});

test('rasm: kichik nusxasi so‘ralganda yasaladi, boshqa o‘lcham yo‘q; saytga qo‘yilgani o‘chmaydi', async () => {
  const a = await boss(), b = await login('boss@x.test');
  const img = await sharp({ create: { width: 1500, height: 900, channels: 3, background: 'green' } }).png().toBuffer();
  const raw = Buffer.concat([Buffer.from('--b\r\nContent-Disposition: form-data; name="file"; filename="katta.png"\r\nContent-Type: image/png\r\n\r\n'), img, Buffer.from('\r\n--b--\r\n')]);
  const { url } = (await call('POST', '/admin/media', { cookie: b.cookie, csrf: b.csrf, raw, headers: { 'content-type': 'multipart/form-data; boundary=b' } })).body as { url: string };
  const at = (w: number | string) => url.replace('.webp', `-${w}.webp`);
  for (const w of [320, 640, 1080]) {
    const all = await Promise.all([1, 2, 3].map(() => app.inject({ url: at(w) })));
    assert.deepEqual(all.map((r) => r.statusCode), [200, 200, 200]);
    assert.equal((await sharp(all[0]!.rawPayload).metadata()).width, w);
  }
  for (const w of [1, 321, '1080-320', '../320']) assert.equal((await app.inject({ url: at(w) })).statusCode, 404);
  assert.equal((await a('PUT', '/admin/settings/shots', { value: { facade: url } })).status, 204);
  assert.equal((await call('GET', '/live')).body.shots.facade, url);
  const m = (await a('GET', '/admin/media?q=katta&type=image')).body.items[0];
  assert.equal((await a('DELETE', `/admin/media/${m.id}`)).status, 409);
  assert.equal((await a('DELETE', '/admin/settings/shots')).status, 204);
  assert.equal((await a('DELETE', `/admin/media/${m.id}`)).status, 204);
  for (const w of [320, 640, 1080]) assert.equal((await app.inject({ url: at(w) })).statusCode, 404);
});

test('sayt yozuvlari: bittasi o‘zgarsa, boshqasi qoladi; bo‘shatilsa, asl matn qaytadi', async () => {
  const a = await boss(), e = await login('editor@x.test'), put = (key: string, value: unknown) => a('PUT', '/admin/texts', { key, value });
  assert.deepEqual((await Promise.all([put('site.admission', { uz: 'Qabul', ru: '' }), put('page.fees.title', { en: 'Fees' })])).map((r) => r.status), [204, 204]);
  assert.deepEqual((await call('GET', '/live')).body.texts, { 'site.admission': { uz: 'Qabul' }, 'page.fees.title': { en: 'Fees' } });
  assert.equal((await put('site.admission', null)).status, 204); assert.equal((await put('page.fees.title', { en: ' ' })).status, 204);
  assert.deepEqual((await call('GET', '/live')).body.texts, {});
  for (const [k, v] of [['boshqa.x', { uz: 'a' }], ['site', { uz: 'a' }], ['site.x', { fr: 'a' }], ['site.x', 'a']] as const) assert.equal((await put(k, v)).status, 400, k);
  assert.equal((await call('PUT', '/admin/texts', { cookie: e.cookie, csrf: e.csrf, body: { key: 'site.x', value: null } })).status, 403);
});

test('sozlamalar: qabul, hamkorlar va mas’ullar', async () => {
  const a = await boss(), { intake, partners, addressees } = (await a('GET', '/admin/settings')).body;
  assert.deepEqual([partners.length, addressees[0].key], [112, 'rector']);
  assert.equal((await a('PUT', '/admin/settings/intake', { value: { ...intake, from: '2027-06-05', to: '2027-06-25' } })).status, 204);
  assert.equal((await call('GET', '/live')).body.intake.from, '2027-06-05');
  for (const bad of [{ year: '2026' }, { from: '2027-07-01', to: '2027-06-25' }, { rows: [{ ...intake.rows[0], fee: 'yoq' }] }, { rows: [intake.rows[0], intake.rows[0]] }]) assert.equal((await a('PUT', '/admin/settings/intake', { value: { ...intake, ...bad } })).status, 400, JSON.stringify(bad).slice(0, 80));
  // Ro'yxatdan bitta hamkor olinsa, sayt va matnlardagi son ham kamayadi
  assert.equal((await a('PUT', '/admin/settings/partners', { value: partners.slice(1) })).status, 204);
  assert.equal((await call('GET', '/site')).body.settings.stats.partners, 111);
  for (const k of ['partners', 'intake']) assert.equal((await a('DELETE', `/admin/settings/${k}`)).status, 204);
  assert.equal((await call('GET', '/site')).body.settings.stats.partners, 112);
  assert.equal((await a('DELETE', '/admin/settings/emails')).status, 404);
  // Murojaat faqat ro'yxatdagi mas'ulga yuboriladi
  assert.equal((await call('POST', '/appeals', { body: { ...appeal, addressee: 'rector' } })).status, 201);
  assert.equal((await a('PUT', '/admin/settings/addressees', { value: addressees.slice(1) })).status, 204);
  assert.equal((await call('POST', '/appeals', { body: { ...appeal, addressee: 'rector' } })).status, 400);
  assert.equal((await a('DELETE', '/admin/settings/addressees')).status, 204);
});

test('sahifa: sana faqat mazmuni o‘zgarganda yangilanadi, eski manzili yangisiga olib boradi', async () => {
  const a = await boss(), base = { slug: 'sinov-bir', sectionKey: null, parentId: null, externalUrl: null, title: { uz: 'Sinov kutubxonasi' }, body: { uz: '<p>Matn</p>' }, documents: [{ title: { uz: 'Nizom hujjati' }, url: 'https://uzswlu.uz/a.pdf' }], staff: [{ name: { uz: 'Sardorbek Sinovov' }, role: { uz: 'Rektor' }, note: {}, photo: null, href: null }], order: 1, status: 'published' };
  const { id } = (await a('POST', '/admin/pages', base)).body, get = async (slug: string) => (await call('GET', `/pages/${slug}`)).body;
  await db.execute(sql`update pages set edited_at = null where id = ${id}`);
  assert.equal((await a('PATCH', `/admin/pages/${id}`, { ...base, order: 5, title: { uz: 'Sinov kutubxonasi', ru: '' } })).status, 204);
  assert.equal((await get('sinov-bir')).editedAt, null);
  assert.equal((await a('PATCH', `/admin/pages/${id}`, { ...base, body: { uz: '<p>Yangi matn</p>' } })).status, 204);
  assert.ok((await get('sinov-bir')).editedAt);
  assert.equal((await a('PATCH', `/admin/pages/${id}`, { ...base, slug: 'sinov-ikki' })).status, 204);
  assert.deepEqual(await get('sinov-bir'), { redirect: '/sinov-ikki', permanent: true });
  assert.deepEqual((await get('sinov-ikki')).aka, ['sinov-bir']);
  assert.equal((await a('PATCH', `/admin/pages/${id}`, base)).status, 204);
  assert.deepEqual([(await get('sinov-bir')).aka, (await get('sinov-ikki')).redirect], [['sinov-ikki'], '/sinov-bir']);

  // Qidiruv: hujjat va rahbar nomi, xato yozilgan so'z, kirillcha so'rov, admin belgilagan so'z
  const find = async (q: string) => (await call('GET', `/search?q=${encodeURIComponent(q)}`)).body;
  assert.equal((await find('низом ҳужжати')).pages[0].slug, 'sinov-bir');
  const x = await find('sinovof'); assert.deepEqual([x.fixed, x.people[0].name, x.people[0].href], ['sinovov', 'Sardorbek Sinovov', '/sinov-bir']);
  const { hints } = (await a('GET', '/admin/settings')).body;
  assert.equal((await a('PUT', '/admin/settings/hints', { value: [...hints, { words: 'wifi, internet', pages: ['sinov-bir'] }] })).status, 204);
  assert.equal((await find('Wi-Fi')).pages.length, 0); assert.equal((await find('wifi')).pages[0].slug, 'sinov-bir');
  assert.equal((await a('DELETE', '/admin/settings/hints')).status, 204);
  assert.equal((await a('DELETE', `/admin/pages/${id}`)).status, 204);
});

test('administrator boshqa foydalanuvchi parolini tiklaydi, eski seansi yopiladi', async () => {
  const a = await boss(), q = await login('qabul@x.test');
  const id = (await a('GET', '/admin/users')).body.find((u: { email: string }) => u.email === 'qabul@x.test').id;
  assert.equal((await a('PATCH', `/admin/users/${id}`, { password: 'yangi-uzun-parol-2' })).status, 204);
  assert.equal((await call('GET', '/auth/me', { cookie: q.cookie })).status, 401);
  assert.equal((await login('qabul@x.test')).r.status, 401);
  assert.equal((await call('POST', '/auth/login', { body: { email: 'qabul@x.test', password: 'yangi-uzun-parol-2' } })).status, 200);
});

test('bir martalik tuzatish: bo‘sh sahifa yashiriladi, soxta xitoycha nom almashadi, ikkinchi marta tegmaydi', async () => {
  const { applyFixes } = await import('../src/db/fixes.js');
  const fake = 'Oʻzbekiston davlat jahon tillari universiteti', t = (uz: string, cn?: string) => ({ uz, ...(cn ? { cn } : {}) });
  await db.insert(s.pages).values([
    { slug: 'kontingent', title: t('Kontingent', '学生人数') }, { slug: 'rektor-tabrigi', title: t('Rektor tabrigi'), body: { uz: '<p>Matn bor</p>' } },
    { slug: 'universitet-nizomi', title: t('Universitet nizomi', fake) }, { slug: 'wur', title: t('WUR', fake) }, { slug: 'devonxona', title: t('Devonxona', '秘书处'), body: { uz: '<p>Ma`lumot, qö`şma <a href="/a`b">`kod`</a></p>' } },
  ]).onConflictDoNothing();
  await db.insert(s.faculties).values({ slug: 'tarjimonlik-fakulteti', name: t('Tarjimonlik fakulteti') });
  await db.insert(s.sections).values([{ key: 'applicants', title: t('Abituriyentlar') }, { key: 'sdg', title: t('BRM') }]).onConflictDoNothing();
  const [box] = await db.insert(s.pages).values({ slug: 'ilmiy-faoliyat', title: t('Ilmiy faoliyat') }).returning();
  await db.insert(s.pages).values([
    { slug: 'ilmiy-kengash', title: t('Ilmiy kengaş'), parentId: box!.id }, { slug: 'dasturlar', title: t('Dasturlar') },
    { slug: 'universitet-haqida', title: { uz: 'Universitet haqida', cn: '联系我们' }, body: { uz: '<p>180 dan ortiq oliy ta’lim muassasalari bilan</p>' } }, { slug: 'vakansiya', title: { uz: 'Boş iş örinlari', en: 'Vacancy' } }, { slug: 'talim-grantlar-soni', title: t("Ta'lim grantlar soni") },
  ]);
  await db.insert(s.posts).values([
    { slug: 'talaba-1797923929', title: { uz: 'MAKTABLAR BILAN HAMKORLIK', ru: 'Своё название', cn: '合作' }, status: 'published' },
    { slug: 'dissertatsiya-1797682121', kind: 'announcement', title: t('Dissertatsiya işining Kengaytirilgan kafedra ilmiy muhokamasi'), status: 'published' },
    { slug: 'rasmiy-1', kind: 'event', title: t('RASMIY MUNOSABAT'), status: 'published' }, { slug: 'rasmiy-munosabat-1791969900', kind: 'event', title: t('Rasmiy munosabat'), status: 'published' },
  ]);
  await db.execute(sql`update pages set updated_at = '2026-01-05' where slug = 'universitet-nizomi'`);
  const [loudOne] = await db.insert(s.people).values({ id: 990001, name: 'QODIROVA NODIRA ALIŞER QIZI', email: 'nodira@defaultuzswlu.uz' }).returning();
  await db.insert(s.pages).values([
    { slug: 'yerostisuvlari', title: t('Yer osti suvlari') },
    { slug: 'ishonch', title: { uz: 'Admin yozgan nom' }, body: { uz: '<h2>ÖQUV JARAYONI</h2><p>Dars boşlandi.Ular keldi, <strong>О‘z</strong><strong>bеkistоn</strong> PhD</p>', cn: '<p>Here is the translation of the provided text into Chinese:</p><p>學習</p>' } },
  ]);
  await db.insert(s.pages).values([
    { slug: 'bakalavriat', title: t('Bakalavriat'), body: { uz: '<table><tbody><tr><td>60110900</td></tr></tbody></table>', ru: '<p>60110900</p>' } }, { slug: 'magistratura', title: t('Magistratura'), body: { uz: '<p>Admin yozgan matn</p>' } },
    { slug: 'viza', title: t('Viza'), body: { uz: '<p>Bir</p>\n<p>Ikki</p>\n<p>Bir</p>\n<p>Ikki</p>' } },
  ]);
  const pdf = (title: Record<string, string>) => ({ title, url: 'https://uzswlu.uz/a.pdf' });
  await db.insert(s.pages).values([
    { slug: 'psixologik-xizmat', title: t('Psixologik xizmat'), body: { uz: '<p><a href="https://buxdu.uz/19/99-otm/" target="_blank"><strong>Xizmat turlari:</strong></a></p>' }, documents: [pdf({ uz: 'ИТИЛ' }), pdf({ uz: 'Fubol', en: 'Football' })] },
  ]);
  assert.equal((await applyFixes(db)).length, 8);
  const office = (await db.select().from(s.settings)).find((x) => x.key === 'admission');
  assert.equal((office!.value as { lines: { ext: string }[] }).lines[0]!.ext, '1029, 1030');
  const got = Object.fromEntries((await db.select().from(s.pages)).map((p) => [p.slug, p]));
  assert.equal(got['kontingent']!.status, 'draft');
  assert.equal(got['rektor-tabrigi']!.status, 'published');
  assert.equal(got['universitet-nizomi']!.title.cn, '大学章程');
  assert.ok(got['universitet-nizomi']!.search.includes('大学章程') && got['universitet-nizomi']!.search.includes('universitet nizomi'));
  assert.ok(got['universitet-nizomi']!.updatedAt < new Date('2026-02-01'));
  // Soxta nom olib tashlandi, o'rniga haqiqiy tarjimalari yozildi
  assert.deepEqual(got['wur']!.title, { uz: 'Jahon universitetlari reytingi (WUR)', ru: 'Мировой рейтинг университетов (WUR)', en: 'World University Rankings (WUR)', cn: '世界大学排名（WUR）' });
  assert.equal(got['devonxona']!.title.cn, '秘书处');
  assert.equal(got['devonxona']!.body.uz, '<p>Ma’lumot, qö’şma <a href="/a`b">`kod`</a></p>');
  const [f] = (await db.select().from(s.faculties)).filter((x) => x.slug === 'tarjimonlik-fakulteti');
  assert.deepEqual(f!.name, { uz: 'Tarjimonlik fakulteti', cn: '翻译学院' });
  assert.equal((await call('GET', '/pages/kontingent')).status, 404);
  // Xato nomlar almashadi, admin panelda o'zgartirilgani qoladi
  assert.deepEqual(got['universitet-haqida']!.title, { uz: 'Universitet haqida', cn: '关于大学' });
  assert.deepEqual(got['vakansiya']!.title, { uz: 'Boş iş örinlari', en: 'Vacancies' });
  assert.equal(got['talim-grantlar-soni']!.title.uz, 'Ta’lim grantlari soni');
  // /dasturlar ta'lim dasturlariniki, shu manzildagi eski hujjatlar sahifasi o'ziga alohida manzil oldi
  assert.equal(got['dasturlar']!.externalUrl, '/dasturlar');
  assert.equal(got['magistratura-oquv-dasturlari']!.title.uz, 'Dasturlar');
  // Yozuvlar: bosh harflar, yopishgan gap, lotin ichidagi kirill harflar, tarjimondan qolgan gap; admin yozgan nomga tegilmaydi
  const [person] = await db.select().from(s.people).where(eq(s.people.id, loudOne!.id));
  assert.deepEqual([person!.name, person!.email, person!.search], ['Qodirova Nodira Alişer qizi', null, 'qodirova nodira alisher qizi']);
  assert.equal(got['yerostisuvlari']!.status, 'draft');
  assert.equal(got['ishonch']!.title.uz, 'Admin yozgan nom');
  assert.deepEqual(got['ishonch']!.body, { uz: '<h2>Öquv jarayoni</h2><p>Dars boşlandi. Ular keldi, <strong>Özbekiston</strong> PhD</p>', cn: '<p>学习</p>' });

  // Begona havola olinadi, matni qoladi; hujjat nomlari o'zbekcha va xatosiz
  assert.equal(got['psixologik-xizmat']!.body.uz, '<p><strong>Xizmat turlari:</strong></p>');
  assert.deepEqual(got['psixologik-xizmat']!.documents.map((d) => d.title.uz), ['Ixtisosliklar böyiça tadqiqotçilar ilmiy laboratoriyasi', 'Futbol']);

  // Dasturlar jadvali o'rniga dasturlar ro'yxati chiqadi, qo'lda yozilgan matn qoladi; ikki marta yopishtirilgan matn bitta bo'ladi
  assert.deepEqual([got['bakalavriat']!.body, got['magistratura']!.body.uz, got['viza']!.body.uz], [{}, '<p>Admin yozgan matn</p>', '<p>Bir</p>\n<p>Ikki</p>']);

  // Menyu: besh bo'lim va guruhlari, BRM yashirin, o'z matni yo'q sahifa manziliga olib boradi
  const { menu } = (await call('GET', '/site')).body as { menu: { key: string; title: string; hidden: boolean; groups: { key: string; items: { slug: string }[] }[] }[] };
  assert.deepEqual(menu.filter((m) => !m.hidden).map((m) => m.title), ['Universitet', 'Qabul', 'Ta’lim', 'Ilm-fan', 'Talabalarga']);
  assert.ok(menu.find((m) => m.key === 'sdg')!.hidden);
  assert.deepEqual(menu[0]!.groups.map((g) => g.items.map((i) => i.slug)), [['universitet-haqida', 'vakansiya', 'aloqa'], ['universitet-nizomi', 'ochiq-malumotlar'], ['brm']]);
  assert.deepEqual(menu[3]!.groups[1]!.items.map((i) => i.slug), ['ilmiy-kengash']);
  assert.deepEqual((await call('GET', '/pages/ilmiy-faoliyat')).body, { redirect: '/ilmiy-tadqiqot-faoliyati', permanent: true });
  assert.deepEqual((await call('GET', '/pages/talaba-kabineti')).body, { redirect: 'https://student.uzswlu.uz/dashboard/login', permanent: false });

  // Sarlavhalar: faqat bosh harfda yozilgani va bir xil nomlilari almashadi
  const post = Object.fromEntries((await db.select().from(s.posts)).map((p) => [p.slug, p]));
  assert.deepEqual(post['talaba-1797923929']!.title, { uz: 'Maktablar bilan hamkorlik doirasida trening va mahorat darslari', ru: 'Своё название', cn: '合作' });
  assert.equal(post['dissertatsiya-1797682121']!.title.uz, 'Rustamov Feruz Ravşan öğli: dissertatsiya işining kafedra muhokamasi');
  assert.equal(post['dissertatsiya-1797682121']!.eventAt!.toISOString(), '2026-12-29T07:00:00.000Z');
  assert.equal(post['rasmiy-1']!.title.uz, 'Rasmiy munosabat');
  // Rasmiy munosabat o'z bo'limiga o'tadi va nima haqida ekani yoziladi; matndagi son hamkorlar ro'yxatidan olinadi
  assert.deepEqual([post['rasmiy-munosabat-1791969900']!.kind, post['rasmiy-munosabat-1791969900']!.title.uz], ['statement', 'Universitetning axborot siyosati: rasmiy munosabat']);
  assert.equal((await call('GET', '/pages/universitet-haqida')).body.body, '<p>112 ta oliy ta’lim muassasasi bilan</p>');
  // Tadbir suratlari o'rnatildi
  const cover = Object.values(post).find((p) => p.featured)!.cover!;
  for (const url of [cover, cover.replace('.webp', '-640.webp')]) assert.equal((await app.inject({ url })).statusCode, 200);

  await db.execute(sql`update pages set status = 'published' where slug = 'kontingent'`);
  assert.deepEqual(await applyFixes(db), []);
  assert.equal((await call('GET', '/pages/kontingent')).status, 200);
});

test('eski saytdan ko‘chgan uzun va “--” li manzilli xabar ham saqlanadi, manzili o‘zgarmaydi', async () => {
  const slug = `eski--xabar-${'x'.repeat(170)}`, [p] = await db.insert(s.posts).values({ slug, title: { uz: 'Eski' }, status: 'published' }).returning();
  const e = await login('editor@x.test');
  const body = { slug: 'boshqa', kind: 'event', title: { uz: 'Yangi nom' }, body: {}, cover: null, status: 'published', publishedAt: '2026-02-01', eventAt: '2027-01-06T09:00:00Z', featured: true };
  assert.equal((await call('PATCH', `/admin/posts/${p!.id}`, { cookie: e.cookie, csrf: e.csrf, body })).status, 204);
  const got = (await call('GET', `/posts/${slug}`)).body;
  assert.deepEqual([got.title, got.eventAt], ['Yangi nom', '2027-01-06T09:00:00.000Z']);
});

test('bosh sahifa: eng yangi uchta xabar, keyin tanlanganlari; taqvimda faqat kelgusi tadbirlar', async () => {
  await db.execute(sql`delete from posts`);
  const day = 86_400_000, at = (n: number) => new Date(Date.now() + n * day);
  await db.insert(s.posts).values([
    ...[1, 2, 3, 4, 5].map((n) => ({ slug: `yangi-${n}`, title: { uz: `Yangi ${n}` }, status: 'published' as const, publishedAt: at(-n) })),
    { slug: 'tanlangan', title: { uz: 'Tanlangan' }, status: 'published', publishedAt: at(-40), featured: true, cover: '/uploads/a.webp' },
    { slug: 'eskirgan', title: { uz: 'Eskirgan' }, status: 'published', publishedAt: at(-200), featured: true, cover: '/uploads/b.webp' },
    { slug: 'erta', kind: 'announcement', title: { uz: 'Erta' }, status: 'published', publishedAt: at(-1), eventAt: at(1) },
    { slug: 'indin', kind: 'event', title: { uz: 'Indin' }, status: 'published', publishedAt: at(-1), eventAt: at(2) },
    { slug: 'otgan', kind: 'event', title: { uz: 'Ötgan' }, status: 'published', publishedAt: at(-9), eventAt: at(-1) },
    { slug: 'qoralama', kind: 'event', title: { uz: 'Qoralama' }, eventAt: at(1) },
  ]);
  const slugs = async (url: string) => (await call('GET', url)).body.map((p: { slug: string }) => p.slug);
  assert.deepEqual(await slugs('/posts/life'), ['yangi-1', 'yangi-2', 'yangi-3', 'tanlangan', 'yangi-4', 'yangi-5']);
  assert.deepEqual(await slugs('/posts/calendar'), ['erta', 'indin']);
  assert.deepEqual(await slugs('/posts/calendar?size=1'), ['erta']);
});

test('dastur fayllari hujjatlar ro‘yxatidan nomi va tili bo‘yicha topiladi', () => {
  const doc = (uz: string, url: string) => ({ title: { uz }, url });
  const docs = new Map([
    ['bakalavriat-talim-yonalishlari-malaka-talablari', [doc('Filologiya va tillarni öqitiş', '/t1'), doc('Axborot xizmati malaka talabi', '/t2')]],
    ['bakalavriat-oquv-rejalari', [doc('Filologiya va tillarni öqitiş (roman-german tillari)', '/eski'), doc('Filologiya va tillarni öqitiş (şarq tillari)', '/sharq'), doc('Filologiya va tillarni öqitiş (rus)', '/rus'), doc('60230100 Işçi öquv reja - Filologiya va tillarni öqitiş (roman-german tillari)', '/yangi')]],
    ['magistratura-oquv-rejalari', [doc('Qiyosiy tilşunoslik, tarjimaşunoslik (ingliz va italyan tillari)', '/m1'), doc('Lingvistika (şarq tillari)', '/icon/17441948051152.pdf'), doc('Adabiyotşunoslik (rus adabiyoti)', '/m2')]],
  ]);
  const f = (level: 'bachelor' | 'master', uz: string, language: string | null, form = 'day') => { const x = programFiles({ level, form, language, name: { uz } }, docs); return [x.standard, x.plan]; };
  assert.deepEqual(f('bachelor', 'Filologiya va tillarni öqitiş (nemis tili)', 'de'), ['/t1', '/yangi']);
  assert.deepEqual(f('bachelor', 'Filologiya va tillarni o‘qitish (koreys tili)', 'ko'), ['/t1', '/sharq']);
  assert.deepEqual(f('bachelor', 'Filologiya va tillarni öqitiş (rus tili)', 'ru', 'evening'), ['/t1', null]);
  assert.deepEqual(f('bachelor', 'Axborot xizmati', null), ['/t2', null]);
  assert.deepEqual(f('bachelor', 'Özbek tili va adabiyoti', 'uz'), [null, null]);
  assert.deepEqual(f('master', 'Qiyosiy tilşunoslik, tarjimaşunoslik (italyan tili)', 'it'), [null, '/m1']);
  assert.deepEqual(f('master', 'Lingvistika (yapon tili)', 'ja'), [null, null]);
  assert.deepEqual(f('master', 'Adabiyotşunoslik: rus adabiyoti', 'ru'), [null, '/m2']);
});
