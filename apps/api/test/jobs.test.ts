import { readdir } from 'node:fs/promises';

import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';

import { TASKS } from '../src/lib/tasks.ts';
import { createJob, resultOf, testApp, waitForJob } from './helpers.ts';

let app: FastifyInstance | undefined;

/** The in-process queue always; BullMQ too when a Redis is available (CI). */
const drivers = [
  { name: 'memory queue', vars: {} as Record<string, string> },
  ...(process.env.REDIS_URL_TEST
    ? [{ name: 'BullMQ queue', vars: { REDIS_URL: process.env.REDIS_URL_TEST } }]
    : []),
];
const prefix = () => `test-${Date.now()}-${Math.random().toString(16).slice(2)}`;

afterEach(async () => {
  vi.restoreAllMocks();
  await app?.close();
  app = undefined;
});

for (const driver of drivers) {
  describe(`job flow (${driver.name})`, () => {
    it('queues a job, runs it and serves its result through a signed link', async () => {
      const t = await testApp(driver.vars, prefix());
      app = t.app;
      const res = await createJob(app, {
        task: 'text-stats',
        input: { text: 'Hello big\nworld' },
      });
      expect(res.statusCode).toBe(202);
      const { jobId, expiresAt } = res.json<{ jobId: string; expiresAt: string }>();
      expect(jobId).toMatch(/^[0-9a-f-]{36}$/);
      expect(Date.parse(expiresAt) - t.clock.now).toBe(3600_000);

      const job = await waitForJob(app, jobId);
      expect(job).toMatchObject({ status: 'done', progress: 100 });
      const result = resultOf(job);
      expect(result.contentType).toBe('application/json');

      const file = await app.inject({ method: 'GET', url: result.url });
      expect(file.statusCode).toBe(200);
      expect(file.json()).toEqual({ characters: 15, charactersNoSpaces: 13, words: 3, lines: 2 });

      const health = await app.inject({ method: 'GET', url: '/v1/health' });
      expect(health.json()).toMatchObject({ queue: { waiting: 0, active: 0 } });

      expect((await app.inject({ method: 'DELETE', url: `/v1/jobs/${jobId}` })).statusCode).toBe(
        204,
      );
      expect((await app.inject({ method: 'GET', url: `/v1/jobs/${jobId}` })).statusCode).toBe(404);
    });
  });
}

describe('POST /v1/jobs', () => {
  it('serves the result as JSON', async () => {
    const t = await testApp();
    app = t.app;
    const res = await createJob(app, { task: 'text-stats', input: { text: 'Hello big\nworld' } });
    expect(res.statusCode).toBe(202);
    const { jobId, expiresAt } = res.json<{ jobId: string; expiresAt: string }>();
    expect(jobId).toMatch(/^[0-9a-f-]{36}$/);
    expect(Date.parse(expiresAt) - t.clock.now).toBe(3600_000);

    const job = await waitForJob(app, jobId);
    expect(job).toMatchObject({ status: 'done', progress: 100 });
    const result = resultOf(job);
    expect(result.contentType).toBe('application/json');

    const file = await app.inject({ method: 'GET', url: result.url });
    expect(file.statusCode).toBe(200);
    expect(file.headers['content-type']).toBe('application/json');
    expect(file.json()).toEqual({ characters: 15, charactersNoSpaces: 13, words: 3, lines: 2 });
  });

  it('refuses unknown tasks and invalid input', async () => {
    ({ app } = await testApp());
    for (const payload of [
      { task: 'nope', input: {} },
      { task: 'text-stats', input: { text: 42 } },
      { task: 'text-stats' },
    ]) {
      const res = await createJob(app, payload);
      expect(res.statusCode, JSON.stringify(payload)).toBe(400);
      expect(res.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
    }
  });

  it('refuses bodies over MAX_BODY_KB', async () => {
    ({ app } = await testApp({ MAX_BODY_KB: '1' }));
    const res = await createJob(app, { task: 'text-stats', input: { text: 'x'.repeat(2000) } });
    expect(res.statusCode).toBe(413);
    expect(res.json()).toMatchObject({ error: { code: 'PAYLOAD_TOO_LARGE' } });
  });

  it('applies the daily quota per IP', async () => {
    const t = await testApp({ FREE_DAILY_QUOTA: '1' });
    app = t.app;
    expect((await createJob(app, undefined, '203.0.113.1')).statusCode).toBe(202);
    const second = await createJob(app, undefined, '203.0.113.1');
    expect(second.statusCode).toBe(429);
    expect(second.json()).toMatchObject({ error: { code: 'QUOTA_EXCEEDED' } });
    expect((await createJob(app, undefined, '203.0.113.2')).statusCode).toBe(202);
  });
});

describe('job lifecycle', () => {
  it('expires jobs and their files after the TTL', async () => {
    const t = await testApp();
    app = t.app;
    const { jobId } = (await createJob(app)).json<{ jobId: string }>();
    const url = resultOf(await waitForJob(app, jobId)).url;
    t.clock.now += 3600_000;
    expect((await app.inject({ method: 'GET', url: `/v1/jobs/${jobId}` })).json()).toMatchObject({
      status: 'expired',
    });
    expect((await app.inject({ method: 'GET', url })).statusCode).toBe(410);
    expect(await app.cleanup()).toBe(1);
    expect(await readdir(t.dir)).toEqual([]);
  });

  it('deletes a job on request', async () => {
    const t = await testApp();
    app = t.app;
    const { jobId } = (await createJob(app)).json<{ jobId: string }>();
    await waitForJob(app, jobId);
    expect((await app.inject({ method: 'DELETE', url: `/v1/jobs/${jobId}` })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: `/v1/jobs/${jobId}` })).statusCode).toBe(404);
    expect(await readdir(t.dir)).toEqual([]);
  });

  it('streams the job status as server-sent events', async () => {
    ({ app } = await testApp());
    const { jobId } = (await createJob(app)).json<{ jobId: string }>();
    await waitForJob(app, jobId);
    const res = await app.inject({ method: 'GET', url: `/v1/jobs/${jobId}/events` });
    expect(res.headers['content-type']).toContain('text/event-stream');
    expect(res.body).toContain('event: status');
    expect(res.body).toContain('"status":"done"');
  });

  it('answers JOB_NOT_FOUND for unknown or malformed ids', async () => {
    ({ app } = await testApp());
    for (const id of ['6f1c1e0a-1111-4111-8111-111111111111', 'nope']) {
      const res = await app.inject({ method: 'GET', url: `/v1/jobs/${id}` });
      expect(res.statusCode).toBe(404);
      expect(res.json()).toMatchObject({ error: { code: 'JOB_NOT_FOUND' } });
    }
  });

  it('refuses forged download links', async () => {
    ({ app } = await testApp());
    const res = await app.inject({ method: 'GET', url: '/v1/files/abc.def' });
    expect(res.statusCode).toBe(404);
  });
});

describe('edge cases', () => {
  it('counts an empty text', async () => {
    expect(await TASKS['text-stats'].run({ text: '' }, async () => {})).toEqual({
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      lines: 0,
    });
  });

  it('ends the event stream when the job is deleted while it runs', async () => {
    let release = () => {};
    vi.spyOn(TASKS['text-stats'], 'run').mockImplementation(
      () => new Promise((resolve) => (release = () => resolve({}))),
    );
    ({ app } = await testApp());
    const { jobId } = (await createJob(app)).json<{ jobId: string }>();
    const stream = app.inject({ method: 'GET', url: `/v1/jobs/${jobId}/events` });
    await new Promise((r) => setTimeout(r, 100));
    await app.inject({ method: 'DELETE', url: `/v1/jobs/${jobId}` });
    const res = await stream;
    expect(res.body).toContain('"status":"processing"');
    expect(res.body).toContain('event: error');
    release();
  });

  it('reports task failures with a generic error', async () => {
    vi.spyOn(TASKS['text-stats'], 'run').mockRejectedValue(new Error('/secret/path broke'));
    ({ app } = await testApp());
    const { jobId } = (await createJob(app)).json<{ jobId: string }>();
    expect((await waitForJob(app, jobId)).error).toEqual({
      code: 'INTERNAL',
      message: 'The job failed.',
    });
  });

  it('refuses a download link once its job is gone', async () => {
    ({ app } = await testApp());
    const { jobId } = (await createJob(app)).json<{ jobId: string }>();
    const url = resultOf(await waitForJob(app, jobId)).url;
    await app.inject({ method: 'DELETE', url: `/v1/jobs/${jobId}` });
    const res = await app.inject({ method: 'GET', url });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toMatchObject({ error: { code: 'JOB_NOT_FOUND' } });
  });

  it('limits requests per minute and per IP', async () => {
    ({ app } = await testApp({ RATE_LIMIT_PER_MINUTE: '1' }));
    expect((await app.inject({ method: 'GET', url: '/v1/jobs/nope' })).statusCode).toBe(404);
    const res = await app.inject({ method: 'GET', url: '/v1/jobs/nope' });
    expect(res.statusCode).toBe(429);
    expect(res.json()).toMatchObject({ error: { code: 'RATE_LIMITED', details: { limit: 1 } } });
  });
});
