import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { buildApp } from '../src/app.ts';
import { loadEnv } from '../src/env.ts';
import { initMonitoring, scrub } from '../src/lib/monitoring.ts';

describe('error monitoring', () => {
  it('is off without a DSN', async () => {
    const report = await initMonitoring(loadEnv({ NODE_ENV: 'test' }));
    expect(() => report(new Error('x'))).not.toThrow();
  });

  it('reports unexpected errors, not client errors', async () => {
    const reported: unknown[] = [];
    const app = await buildApp({
      env: loadEnv({
        NODE_ENV: 'test',
        STORAGE_LOCAL_DIR: await mkdtemp(path.join(tmpdir(), 'web-tool-test-')),
      }),
      logger: false,
      report: (error) => reported.push(error),
    });
    app.get('/boom', async () => {
      throw new Error('disk on fire');
    });
    expect((await app.inject({ method: 'GET', url: '/boom' })).statusCode).toBe(500);
    expect((await app.inject({ method: 'GET', url: '/v1/nope' })).statusCode).toBe(404);
    expect(reported).toHaveLength(1);
    expect(String(reported[0])).toContain('disk on fire');
    await app.close();
  });

  it('removes download tokens and file paths from error texts', () => {
    expect(scrub('GET /v1/files/abc.def.ghi failed')).toBe('GET /v1/files/[token] failed');
    expect(scrub('cannot read /tmp/jobs/1234/result.json')).toBe('cannot read [path]');
  });
});
