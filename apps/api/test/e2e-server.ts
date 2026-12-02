/**
 * The API as the web e2e tests use it (apps/web/playwright.config.ts): the real app (routes,
 * in-process queue, SSE, signed downloads, limits) on a throwaway storage folder.
 */
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { buildApp } from '../src/app.ts';
import { loadEnv } from '../src/env.ts';

const env = loadEnv({
  NODE_ENV: 'test',
  PORT: process.env.PORT ?? '4000',
  CORS_ORIGINS: process.env.CORS_ORIGINS ?? 'http://localhost:3000',
  LOG_LEVEL: 'warn',
  STORAGE_LOCAL_DIR: await mkdtemp(path.join(tmpdir(), 'web-tool-e2e-')),
  RATE_LIMIT_PER_MINUTE: '10000',
  FREE_DAILY_QUOTA: '10000',
});
const app = await buildApp({ env });
await app.listen({ host: '127.0.0.1', port: env.PORT });
