import { tmpdir } from 'node:os';
import { join } from 'node:path';
// Testlar alohida bazada ishlaydi: asosiy bazaga tegmaydi.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://uzswlu:uzswlu@localhost:5432/uzswlu_test';
process.env.PUBLIC_ORIGIN = 'http://localhost:3000';
process.env.APPEALS_KEY = 'ab'.repeat(32);
process.env.INTERNAL_KEY = 'k'.repeat(32);
process.env.UPLOAD_DIR = join(tmpdir(), 'uzswlu-test-uploads');
process.env.TRUST_PROXY = 'loopback';
