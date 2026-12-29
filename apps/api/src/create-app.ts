import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import statics from '@fastify/static';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { AppModule } from './app.module.js';
import { config, isProd } from './config.js';
import { ensureSize, UPLOAD_ROOT } from './media/store.js';

export async function createApp(): Promise<NestFastifyApplication> {
  await mkdir(UPLOAD_ROOT, { recursive: true });
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: config.TRUST_PROXY.split(','), bodyLimit: 2 * 1024 * 1024, genReqId: () => randomUUID(),
      // Eski saytdagi ayrim manzillar 100 belgidan (standart chegara) uzun
      routerOptions: { maxParamLength: 500 } }),
    { logger: isProd ? ['error', 'warn', 'log'] : ['error', 'warn'] },
  );
  // Yuklangan fayl brauzerda sahifa sifatida ishga tushmasligi uchun CSP to'liq yopiq.
  await app.register(helmet, {
    contentSecurityPolicy: { useDefaults: false, directives: { defaultSrc: ["'none'"], frameAncestors: ["'self'"] } },
    crossOriginResourcePolicy: { policy: 'same-site' },
  });
  await app.register(cookie);
  await app.register(multipart, { limits: { fileSize: 25 * 1024 * 1024, files: 1, fields: 0 } });
  app.getHttpAdapter().getInstance().addHook('onRequest', async (req) => { if (req.url.startsWith('/uploads/')) await ensureSize(req.url); });
  await app.register(statics, { root: UPLOAD_ROOT, prefix: '/uploads/', index: false, dotfiles: 'deny', immutable: true, maxAge: '365d' });
  app.setGlobalPrefix('v1');
  app.enableShutdownHooks();
  return app;
}
