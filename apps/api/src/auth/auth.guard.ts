import {
  CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Inject, Injectable, SetMetadata, UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import { config } from '../config.js';
import { safeEqual } from '../common/crypto.js';
import { AuthService, SESSION_COOKIE, type SessionUser } from './auth.service.js';

type Role = SessionUser['role'];
export type AuthedRequest = FastifyRequest & { user: SessionUser };

export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
export const User = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthedRequest>().user);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly auth: AuthService, @Inject(Reflector) private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const token = (req as unknown as { cookies: Record<string, string | undefined> }).cookies[SESSION_COOKIE];
    const user = token ? await this.auth.resolve(token) : null;
    if (!user) throw new UnauthorizedException('Tizimga kiring');

    if (!['GET', 'HEAD'].includes(req.method)) {
      const csrf = req.headers['x-csrf-token'];
      const origin = req.headers.origin;
      if (typeof csrf !== 'string' || !safeEqual(csrf, user.csrfToken) || (origin && origin !== new URL(config.PUBLIC_ORIGIN).origin)) {
        throw new ForbiddenException('CSRF tekşiruvidan ötmadi');
      }
    }
    // Rol ko'rsatilmagan admin marshrut yopiq turadi: unutilgan @Roles teshik ochmasligi kerak.
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>('roles', [ctx.getHandler(), ctx.getClass()]);
    if (!roles?.includes(user.role)) throw new ForbiddenException('Ruxsat yöq');
    req.user = user;
    return true;
  }
}
