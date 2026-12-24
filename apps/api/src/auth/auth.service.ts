import { HttpException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import argon2 from 'argon2';
import { and, eq, gt, lt, ne, sql } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';
import { isProd } from '../config.js';
import { AuditService } from '../common/audit.service.js';
import { decrypt, encrypt, matchTotp, newTotpSecret, sha256 } from '../common/crypto.js';
import { DB, type Db } from '../db/db.module.js';
import { sessions, users } from '../db/schema.js';

export const SESSION_COOKIE = isProd ? '__Host-sid' : 'sid';
export const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export type SessionUser = {
  id: string; email: string; fullName: string; role: 'admin' | 'editor' | 'reception';
  totpEnabled: boolean; csrfToken: string; tokenHash: string;
};

export const hashPassword = (p: string) => argon2.hash(p, { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 });
// Mavjud bo'lmagan foydalanuvchida ham bir xil vaqt sarflanadi.
const dummyHash = hashPassword(randomBytes(16).toString('hex'));

@Injectable()
export class AuthService {
  constructor(@Inject(DB) private readonly db: Db, @Inject(AuditService) private readonly audit: AuditService) {}

  async login(input: { email: string; password: string; code?: string }, ip: string, userAgent?: string) {
    const [u] = await this.db.select().from(users).where(eq(users.email, input.email.toLowerCase()));
    const ok = await argon2.verify(u?.passwordHash ?? (await dummyHash), input.password);
    if (u?.lockedUntil && u.lockedUntil > new Date()) {
      throw new HttpException('Koʻp marta notöğri urinildi. 15 daqiqadan söng qayta kiring', 429);
    }
    if (!u || !ok || !u.active) {
      if (u) await this.fail(u.id, ip);
      throw new UnauthorizedException('Email yoki parol notöğri');
    }
    if (u.totpEnabled) {
      if (!input.code) return { needCode: true as const };
      const step = matchTotp(decrypt(u.totpSecret!), input.code, u.totpLastStep);
      // Shart bilan yangilash: bir kod parallel so'rovlarda ham faqat bir marta o'tadi.
      const used = step && (await this.db.update(users).set({ totpLastStep: step })
        .where(and(eq(users.id, u.id), lt(users.totpLastStep, step))).returning({ id: users.id })).length;
      if (!used) {
        await this.fail(u.id, ip);
        throw new UnauthorizedException('Tasdiqlaş kodi notöğri');
      }
    }
    await this.db.update(users).set({ failedLogins: 0, lockedUntil: null }).where(eq(users.id, u.id));
    await this.db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
    const token = randomBytes(32).toString('base64url');
    await this.db.insert(sessions).values({
      tokenHash: sha256(token), userId: u.id, csrfToken: randomBytes(24).toString('base64url'), ip,
      userAgent: userAgent?.slice(0, 300), expiresAt: new Date(Date.now() + SESSION_HOURS * 3_600_000),
    });
    await this.audit.log({ userId: u.id, action: 'login', ip });
    return { needCode: false as const, token };
  }

  private async fail(userId: string, ip: string) {
    await this.db.update(users).set({
      failedLogins: sql`case when ${users.failedLogins} + 1 >= ${MAX_FAILS} then 0 else ${users.failedLogins} + 1 end`,
      lockedUntil: sql`case when ${users.failedLogins} + 1 >= ${MAX_FAILS} then now() + make_interval(mins => ${LOCK_MINUTES}) else ${users.lockedUntil} end`,
    }).where(eq(users.id, userId));
    await this.audit.log({ userId, action: 'login_failed', ip });
  }

  async resolve(token: string): Promise<SessionUser | null> {
    const [r] = await this.db.select({
      id: users.id, email: users.email, fullName: users.fullName, role: users.role,
      totpEnabled: users.totpEnabled, csrfToken: sessions.csrfToken, tokenHash: sessions.tokenHash,
    }).from(sessions).innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date()), eq(users.active, true)));
    return r ?? null;
  }

  logout(tokenHash: string) { return this.db.delete(sessions).where(eq(sessions.tokenHash, tokenHash)); }

  async changePassword(user: SessionUser, current: string, next: string) {
    const [u] = await this.db.select().from(users).where(eq(users.id, user.id));
    if (!u || !(await argon2.verify(u.passwordHash, current))) throw new UnauthorizedException('Amaldagi parol notöğri');
    await this.db.update(users).set({ passwordHash: await hashPassword(next) }).where(eq(users.id, user.id));
    await this.db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.tokenHash, user.tokenHash)));
    await this.audit.log({ userId: user.id, action: 'password_changed' });
  }

  async startTotp(user: SessionUser) {
    if (user.totpEnabled) throw new HttpException('Ikki bosqiçli himoya allaqaçon yoqilgan', 409);
    const secret = newTotpSecret();
    await this.db.update(users).set({ totpSecret: encrypt(secret) }).where(eq(users.id, user.id));
    return { secret, uri: `otpauth://totp/UzSWLU:${encodeURIComponent(user.email)}?secret=${secret}&issuer=UzSWLU` };
  }

  async confirmTotp(user: SessionUser, code: string) {
    const [u] = await this.db.select().from(users).where(eq(users.id, user.id));
    const step = u?.totpSecret && !u.totpEnabled ? matchTotp(decrypt(u.totpSecret), code, 0) : null;
    if (!step) throw new UnauthorizedException('Tasdiqlaş kodi notöğri');
    await this.db.update(users).set({ totpEnabled: true, totpLastStep: step }).where(eq(users.id, user.id));
    await this.audit.log({ userId: user.id, action: 'totp_enabled' });
  }
}
