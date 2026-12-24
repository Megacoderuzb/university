/** backup/content.sql (ko'chirilgan kontent) ni bo'sh bazaga yuklaydi. psql kerak emas. --if-empty: kontent bo'lsa yoki fayl bo'lmasa, xatosiz o'tib ketadi. */
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from '../config.js';

const args = process.argv.slice(2), ifEmpty = args.includes('--if-empty');
const file = args.find((a) => !a.startsWith('--')) ?? new URL('../../../../../backup/content.sql', import.meta.url);
if (ifEmpty && !existsSync(file)) { console.log('Kontent fayli yo‘q, o‘tkazib yuborildi'); process.exit(0); }
const client = new pg.Client({ connectionString: config.DATABASE_URL });
await client.connect();
try {
  const { rows } = await client.query('select (select count(*) from pages) + (select count(*) from posts) as n');
  if (Number(rows[0].n) > 0 && ifEmpty) { console.log('Bazada kontent bor, tegilmadi'); await client.end(); process.exit(0); }
  if (Number(rows[0].n) > 0) throw new Error('Bazada kontent bor. db:load faqat bo‘sh bazaga ishlaydi.');
  await client.query('begin');
  // pg_dump qo'shadigan psql buyruqlari (\restrict) SQL emas
  await client.query((await readFile(file, 'utf8')).replace(/^\\.*$/gm, ''));
  await client.query('commit');
  console.log('Kontent yuklandi');
} catch (e) {
  await client.query('rollback');
  console.error((e as Error).message);
  process.exitCode = 1;
} finally { await client.end(); }
