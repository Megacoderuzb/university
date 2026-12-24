import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  PUBLIC_ORIGIN: z.url().default('http://localhost:3000'),
  APPEALS_KEY: z.string().regex(/^[0-9a-f]{64}$/i, '64 ta hex belgi bo‘lishi kerak (openssl rand -hex 32)'),
  INTERNAL_KEY: z.string().min(32),
  UPLOAD_DIR: z.string().default('./uploads'),
  TRUST_PROXY: z.string().default('loopback,uniquelocal'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Sozlamalar (env) xato:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}
export const config = parsed.data;
export const isProd = config.NODE_ENV === 'production';
