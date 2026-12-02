import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { JobView } from '@starter/types';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../src/app.ts';
import { loadEnv } from '../src/env.ts';

/** A test app with its own storage folder and a clock the test can move. */
export async function testApp(vars: Record<string, string> = {}, redisPrefix?: string) {
  const dir = await mkdtemp(path.join(tmpdir(), 'web-tool-test-'));
  const clock = { now: Date.UTC(2026, 10, 30, 12) };
  const app = await buildApp({
    env: loadEnv({ NODE_ENV: 'test', STORAGE_LOCAL_DIR: dir, ...vars }),
    logger: false,
    now: () => clock.now,
    ...(redisPrefix ? { redisPrefix } : {}),
  });
  return { app, dir, clock };
}

/** POST /v1/jobs with the example task. */
export function createJob(
  app: FastifyInstance,
  payload: unknown = { task: 'text-stats', input: { text: 'Hello world' } },
  remoteAddress?: string,
) {
  return app.inject({
    method: 'POST',
    url: '/v1/jobs',
    payload: payload as Record<string, unknown>,
    ...(remoteAddress ? { remoteAddress } : {}),
  });
}

/** Polls GET /jobs/:id until the job is finished. */
export async function waitForJob(app: FastifyInstance, id: string): Promise<JobView> {
  for (let i = 0; i < 200; i++) {
    const res = await app.inject({ method: 'GET', url: `/v1/jobs/${id}` });
    const job = res.json<JobView>();
    if (!['queued', 'processing'].includes(job.status)) return job;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error(`job ${id} did not finish`);
}

/** The result of a finished job (fails the test when there is none). */
export function resultOf(job: JobView): NonNullable<JobView['result']> {
  if (!job.result) throw new Error(`job ${job.id} has no result (${job.status})`);
  return job.result;
}
