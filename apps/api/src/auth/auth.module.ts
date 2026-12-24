import { Body, Controller, Get, Global, HttpCode, Inject, Ip, Headers, Module, Post, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { FastifyReply } from 'fastify';
import { z } from 'zod';
import { isProd } from '../config.js';
import { Zod } from '../common/http.js';
import { AuthGuard, Roles, User } from './auth.guard.js';
import { AuthService, SESSION_COOKIE, SESSION_HOURS, type SessionUser } from './auth.service.js';

export const passwordSchema = z.string().min(12, 'Kamida 12 ta belgi').max(200);
const loginSchema = z.object({ email: z.email(), password: z.string().min(1).max(200), code: z.string().regex(/^\d{6}$/).optional() });
const passSchema = z.object({ current: z.string().min(1).max(200), next: passwordSchema });
const codeSchema = z.object({ code: z.string().regex(/^\d{6}$/) });
const cookie = { httpOnly: true, secure: isProd, sameSite: 'strict' as const, path: '/' };

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('login') @HttpCode(200) @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async login(@Body(new Zod(loginSchema)) body: z.output<typeof loginSchema>, @Ip() ip: string,
    @Headers('user-agent') ua: string | undefined, @Res({ passthrough: true }) res: FastifyReply) {
    const r = await this.auth.login(body, ip, ua);
    if (r.needCode) return { needCode: true };
    res.setCookie(SESSION_COOKIE, r.token, { ...cookie, maxAge: SESSION_HOURS * 3600 });
    return { needCode: false };
  }

  @Get('me') @UseGuards(AuthGuard) @Roles('admin', 'editor', 'reception')
  me(@User() { tokenHash: _, ...user }: SessionUser) { return user; }

  @Post('logout') @HttpCode(204) @UseGuards(AuthGuard) @Roles('admin', 'editor', 'reception')
  async logout(@User() u: SessionUser, @Res({ passthrough: true }) res: FastifyReply) {
    await this.auth.logout(u.tokenHash);
    res.clearCookie(SESSION_COOKIE, cookie);
  }

  @Post('password') @HttpCode(204) @UseGuards(AuthGuard) @Roles('admin', 'editor', 'reception') @Throttle({ default: { limit: 5, ttl: 60_000 } })
  password(@User() u: SessionUser, @Body(new Zod(passSchema)) b: z.output<typeof passSchema>) { return this.auth.changePassword(u, b.current, b.next); }

  @Post('totp/start') @HttpCode(200) @UseGuards(AuthGuard) @Roles('admin', 'editor', 'reception')
  totpStart(@User() u: SessionUser) { return this.auth.startTotp(u); }

  @Post('totp/confirm') @HttpCode(204) @UseGuards(AuthGuard) @Roles('admin', 'editor', 'reception') @Throttle({ default: { limit: 5, ttl: 60_000 } })
  totpConfirm(@User() u: SessionUser, @Body(new Zod(codeSchema)) b: { code: string }) { return this.auth.confirmTotp(u, b.code); }
}

@Global()
@Module({ controllers: [AuthController], providers: [AuthService, AuthGuard], exports: [AuthService, AuthGuard] })
export class AuthModule {}
