import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { config } from '../config.js';
import * as schema from './schema.js';

/** Buyruq qatori skriptlari (migrate, seed, import) uchun ulanish */
export function connect() {
  const pool = new pg.Pool({ connectionString: config.DATABASE_URL, max: 5 });
  return { db: drizzle(pool, { schema }), pool };
}
