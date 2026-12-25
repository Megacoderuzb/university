import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AdminModule } from './admin/admin.module.js';
import { ContentModule } from './admin/content.module.js';
import { AppealsModule } from './appeals/appeals.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AuditModule } from './common/audit.service.js';
import { ErrorFilter, RateLimitGuard } from './common/http.js';
import { DbModule } from './db/db.module.js';
import { PublicController } from './public/public.controller.js';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 240 }]), DbModule, AuditModule, AuthModule, AppealsModule, AdminModule, ContentModule],
  controllers: [PublicController],
  providers: [{ provide: APP_GUARD, useClass: RateLimitGuard }, { provide: APP_FILTER, useClass: ErrorFilter }],
})
export class AppModule {}
