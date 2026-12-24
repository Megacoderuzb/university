/**
 * Bazada bor, lekin diskda yo'q fayllarni (eski xabarlarning rasmlari, PDF, DOCX, …) eski saytdan yuklab oladi.
 * Zaxira nusxaga faqat sahifalar va so'nggi xabarlarning rasmlari kiritilgan. Avval rasmlar, keyin hujjatlar olinadi. To'xtab qolsa, qayta ishga tushirish kifoya.
 */
import { isNotNull } from 'drizzle-orm';
import { mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { connect } from '../db/connect.js';
import { media } from '../db/schema.js';
import { encodeImage, UPLOAD_ROOT, writeThumb } from '../media/store.js';

const { db, pool } = connect();
const rows = await db.select({ path: media.path, url: media.sourceUrl, size: media.size }).from(media)
  .where(isNotNull(media.sourceUrl));
await pool.end();
let done = 0, failed = 0;
const isImage = (p: string) => p.endsWith('.webp');
const queue = [...rows].sort((a, b) => +isImage(b.path) - +isImage(a.path));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let m = queue.shift(); m; m = queue.shift()) {
    const file = join(UPLOAD_ROOT, m.path), image = isImage(m.path);
    try {
      const have = (await stat(file).catch(() => null))?.size;
      if (image ? !have : have !== m.size) {
        const r = await fetch(m.url!, { signal: AbortSignal.timeout(300_000) });
        let buf: Buffer = Buffer.from(await r.arrayBuffer());
        if (!r.ok || (!image && buf.length !== m.size)) throw new Error(`HTTP ${r.status}, ${buf.length} bayt`);
        await mkdir(dirname(file), { recursive: true });
        if (image) { buf = (await encodeImage(buf)).data; await writeThumb(file, buf); }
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
