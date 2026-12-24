import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import { connect } from './connect.js';

const { db, pool } = connect();
await db.execute(sql`create extension if not exists pg_trgm`);
await migrate(db, { migrationsFolder: fileURLToPath(new URL('../../../drizzle', import.meta.url)) });
await pool.end();
console.log('Migratsiyalar bajarildi');
