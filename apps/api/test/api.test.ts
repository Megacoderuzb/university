import './env.js';
import 'reflect-metadata';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const { connect } = await import('../src/db/connect.js');
const { createApp } = await import('../src/create-app.js');
const { hashPassword } = await import('../src/auth/auth.service.js');
const { totpAt } = await import('../src/common/crypto.js');
const s = await import('../src/db/schema.js');

const { db, pool } = connect();
let app: NestFastifyApplication;
const PASS = 'juda-uzun-parol-1';
let ipSeq = 1;
type Opt = { cookie?: string; csrf?: string; body?: unknown; ip?: string; origin?: string; headers?: Record<string, string>; raw?: Buffer };
/** Har so'rov yangi IP'dan: tezlik cheklovi faqat o'z testida ishga tushsin */
async function call(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', url: string, o: Opt = {}) {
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
  for (const q of ["o'quv", 'oʻquv yili boshlandi', 'ÖQUV']) {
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
  assert.equal((await a('DELETE', '/admin/sections/sinov')).status, 204);
});

test('sozlamalar: shakli tekshiriladi, muharrirga yopiq', async () => {
  const a = await boss(), e = await login('editor@x.test');
  assert.equal((await a('PUT', '/admin/settings/emails', { value: ['a@b.uz'] })).status, 204);
  assert.deepEqual((await call('GET', '/site')).body.settings.emails, ['a@b.uz']);
  for (const [k, value] of [['emails', []], ['buildings', []], ['services', [{ name: 'X', url: 'javascript:alert(1)', key: 'x' }]], ['social', { telegram: 'yoq' }]] as const) {
    assert.equal((await a('PUT', `/admin/settings/${k}`, { value })).status, 400, k);
  }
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
  await db.execute(sql`update pages set updated_at = '2026-01-05' where slug = 'universitet-nizomi'`);
  assert.equal(await applyFixes(db), true);
  const got = Object.fromEntries((await db.select().from(s.pages)).map((p) => [p.slug, p]));
  assert.equal(got['kontingent']!.status, 'draft');
  assert.equal(got['rektor-tabrigi']!.status, 'published');
  assert.equal(got['universitet-nizomi']!.title.cn, '大学章程');
  assert.ok(got['universitet-nizomi']!.search.includes('大学章程') && got['universitet-nizomi']!.search.includes('universitet nizomi'));
  assert.ok(got['universitet-nizomi']!.updatedAt < new Date('2026-02-01'));
  assert.equal(got['wur']!.title.cn, undefined);
  assert.equal(got['devonxona']!.title.cn, '秘书处');
  assert.equal(got['devonxona']!.body.uz, '<p>Ma’lumot, qö’şma <a href="/a`b">`kod`</a></p>');
  const [f] = (await db.select().from(s.faculties)).filter((x) => x.slug === 'tarjimonlik-fakulteti');
  assert.deepEqual(f!.name, { uz: 'Tarjimonlik fakulteti', cn: '翻译学院' });
  assert.equal((await call('GET', '/pages/kontingent')).status, 404);
  await db.execute(sql`update pages set status = 'published' where slug = 'kontingent'`);
  assert.equal(await applyFixes(db), false);
  assert.equal((await call('GET', '/pages/kontingent')).status, 200);
});
