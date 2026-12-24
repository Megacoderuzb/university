/** backup/content.sql (ko'chirilgan kontent) ni bo'sh bazaga yuklaydi. psql kerak emas. */
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from '../config.js';

const file = process.argv[2] ?? new URL('../../../../../backup/content.sql', import.meta.url);
const client = new pg.Client({ connectionString: config.DATABASE_URL });
await client.connect();
try {
  const { rows } = await client.query('select (select count(*) from pages) + (select count(*) from posts) as n');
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
