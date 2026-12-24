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
