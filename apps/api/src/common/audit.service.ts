import { Global, Inject, Injectable, Module } from '@nestjs/common';
import { DB, type Db } from '../db/db.module.js';
import { auditLogs } from '../db/schema.js';

@Injectable()
export class AuditService {
  constructor(@Inject(DB) private readonly db: Db) {}
  async log(e: { userId?: string | null; action: string; entity?: string; entityId?: string | number; ip?: string }) {
    await this.db.insert(auditLogs).values({ ...e, entityId: e.entityId == null ? null : String(e.entityId) });
  }
}

@Global()
@Module({ providers: [AuditService], exports: [AuditService] })
export class AuditModule {}
