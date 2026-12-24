import {
  BadRequestException, Catch, createParamDecorator, HttpException, Injectable, Logger,
  type ArgumentsHost, type ExceptionFilter, type ExecutionContext, type PipeTransform,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { config } from '../config.js';
import { LOCALES, type Locale } from '../db/schema.js';
import { safeEqual } from './crypto.js';

export class Zod<T extends z.ZodType> implements PipeTransform<unknown, z.output<T>> {
  constructor(private readonly schema: T) {}
  transform(value: unknown): z.output<T> {
    const r = this.schema.safeParse(value);
    if (r.success) return r.data;
    throw new BadRequestException({
      message: 'Maʼlumotlar notöğri kiritilgan',
      fields: Object.fromEntries(r.error.issues.map((i) => [i.path.join('.'), i.message])),
    });
  }
}

export const i18nSchema = z.object({
  uz: z.string().optional(), ru: z.string().optional(), en: z.string().optional(), cn: z.string().optional(),
}).strict();

export const Lang = createParamDecorator((_: unknown, ctx: ExecutionContext): Locale => {
  const l = (ctx.switchToHttp().getRequest<FastifyRequest>().query as Record<string, unknown>).lang;
  return LOCALES.includes(l as Locale) ? (l as Locale) : 'uz';
});

/** Next.js serverining o'z so'rovlari cheklanmaydi: aks holda barcha tashrifchilar bitta IP bo'lib ko'rinadi. */
@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  protected override async shouldSkip(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<FastifyRequest>();
    const k = req.headers['x-internal-key'];
    return req.method === 'GET' && typeof k === 'string' && safeEqual(k, config.INTERNAL_KEY);
  }
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly log = new Logger('Error');
  catch(err: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<FastifyReply>();
    const req = host.switchToHttp().getRequest<FastifyRequest>();
    if (err instanceof HttpException) {
      const b = err.getResponse();
      return res.status(err.getStatus()).send(typeof b === 'string' ? { message: b } : b);
    }
    const code = (err as { statusCode?: number }).statusCode;
    if (code && code >= 400 && code < 500) return res.status(code).send({ message: 'Söröv notöğri' });
    this.log.error(`${req.method} ${req.url.split('?')[0]}`, err instanceof Error ? err.stack : String(err));
    return res.status(500).send({ message: 'Ichki xatolik', requestId: req.id });
  }
}
