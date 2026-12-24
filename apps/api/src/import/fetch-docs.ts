/**
 * Bazada bor, lekin diskda yo'q hujjatlarni (PDF, DOCX, …) eski saytdan yuklab oladi.
 * Zaxira nusxaga faqat rasmlar kiritilgan: hujjatlar 3 GB dan ortiq. To'xtab qolsa, qayta ishga tushirish kifoya.
 */
import { and, isNotNull, not, like } from 'drizzle-orm';
import { mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { connect } from '../db/connect.js';
import { media } from '../db/schema.js';
import { UPLOAD_ROOT } from '../media/store.js';

const { db, pool } = connect();
const rows = await db.select({ path: media.path, url: media.sourceUrl, size: media.size }).from(media)
  .where(and(isNotNull(media.sourceUrl), not(like(media.path, '%.webp'))));
await pool.end();
let done = 0, failed = 0;
const queue = [...rows];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let m = queue.shift(); m; m = queue.shift()) {
    const file = join(UPLOAD_ROOT, m.path);
    try {
      if ((await stat(file).catch(() => null))?.size !== m.size) {
        const r = await fetch(m.url!, { signal: AbortSignal.timeout(300_000) });
        const buf = Buffer.from(await r.arrayBuffer());
        if (!r.ok || buf.length !== m.size) throw new Error(`HTTP ${r.status}, ${buf.length} bayt`);
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file + '.part', buf);
        await rename(file + '.part', file);
      }
      done++;
    } catch (e) { failed++; console.log(`- ${m.url}: ${(e as Error).message}`); }
    if ((done + failed) % 25 === 0) console.log(`${done + failed} / ${rows.length}`);
  }
}));
console.log(`Tayyor: ${done}, olinmadi: ${failed}`);
process.exitCode = failed ? 1 : 0;
