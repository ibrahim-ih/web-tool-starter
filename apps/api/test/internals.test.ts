import type { Redis } from 'ioredis';
import { describe, expect, it } from 'vitest';

import { ApiError } from '../src/lib/errors.ts';
import { withTimeout } from '../src/lib/jobs.ts';
import { RedisQuota } from '../src/lib/quota.ts';
import { parseFailure, toJobState } from '../src/queue/bullmq.ts';
import { MemoryQueue } from '../src/queue/memory.ts';
import type { JobData, JobResult } from '../src/queue/types.ts';
import { testApp } from './helpers.ts';

const NOW = Date.UTC(2026, 10, 30, 12);
const job = (id: string): JobData => ({
  id,
  task: 'text-stats',
  input: { text: 'x' },
  createdAt: NOW,
  expiresAt: NOW + 1000,
});
const result: JobResult = { file: 'result.json', size: 1, contentType: 'application/json' };

describe('MemoryQueue', () => {
  it('runs jobs in order with the given concurrency and reports progress', async () => {
    const started: string[] = [];
    const releases: Array<() => void> = [];
    const queue = new MemoryQueue(async (data, progress) => {
      started.push(data.id);
      await progress(50);
      await new Promise<void>((r) => releases.push(r));
      return result;
    }, 1);
    await queue.add(job('a'));
    await queue.add(job('b'));
    await new Promise((r) => setTimeout(r, 0));
    expect(started).toEqual(['a']);
    expect(await queue.counts()).toEqual({ waiting: 1, active: 1 });
    expect(await queue.get('a')).toMatchObject({ status: 'processing', progress: 50 });
    expect(await queue.get('b')).toMatchObject({ status: 'queued', progress: 0 });

    await queue.remove('b');
    releases.shift()?.();
    await new Promise((r) => setTimeout(r, 0));
    expect(await queue.get('a')).toMatchObject({ status: 'done', progress: 100, result });
    expect(await queue.get('b')).toBeNull();
    expect(started).toEqual(['a']);
    await queue.close();
  });

  it('keeps the code of API errors and hides anything else', async () => {
    const queue = new MemoryQueue(async (data) => {
      if (data.id === 'api') throw new ApiError('UNSUPPORTED_INPUT', 'damaged');
      throw new Error('stack trace with /secret/paths');
    }, 2);
    await queue.add(job('api'));
    await queue.add(job('other'));
    await new Promise((r) => setTimeout(r, 0));
    expect((await queue.get('api'))?.error).toEqual({
      code: 'UNSUPPORTED_INPUT',
      message: 'damaged',
    });
    expect((await queue.get('other'))?.error).toEqual({
      code: 'INTERNAL',
      message: 'The job failed.',
    });
  });

  it('runs nothing after close', async () => {
    let runs = 0;
    const queue = new MemoryQueue(async () => {
      runs++;
      return result;
    }, 1);
    await queue.close();
    await queue.add(job('x'));
    await new Promise((r) => setTimeout(r, 0));
    expect(runs).toBe(0);
  });
});

describe('BullMQ failure reasons', () => {
  it('reads our JSON errors and hides the rest', () => {
    expect(parseFailure(JSON.stringify({ code: 'TIMEOUT', message: 'slow' }))).toEqual({
      code: 'TIMEOUT',
      message: 'slow',
    });
    for (const reason of [
      undefined,
      'job stalled more than allowable limit',
      '{"code":"NOPE"}',
      '1',
    ]) {
      expect(parseFailure(reason)).toEqual({ code: 'INTERNAL', message: 'The job failed.' });
    }
  });
});

describe('BullMQ job states', () => {
  const data = job('j');
  it('reports done only with a result, and maps the other states', () => {
    expect(
      toJobState('completed', { data, progress: 100, returnvalue: result, failedReason: '' }),
    ).toEqual({ data, status: 'done', progress: 100, result });
    // Completed but read before its return value landed: not done yet.
    expect(
      toJobState('completed', {
        data,
        progress: 100,
        returnvalue: null as unknown as JobResult,
        failedReason: '',
      }),
    ).toEqual({ data, status: 'processing', progress: 99 });
    expect(
      toJobState('active', { data, progress: 40, returnvalue: result, failedReason: '' }),
    ).toMatchObject({ status: 'processing', progress: 40 });
    expect(
      toJobState('failed', {
        data,
        progress: {},
        returnvalue: result,
        failedReason: JSON.stringify({ code: 'UNSUPPORTED_INPUT', message: 'x' }),
      }),
    ).toMatchObject({ status: 'error', progress: 0, error: { code: 'UNSUPPORTED_INPUT' } });
    expect(
      toJobState('waiting', { data, progress: 0, returnvalue: result, failedReason: '' }),
    ).toMatchObject({
      status: 'queued',
    });
  });
});

describe('RedisQuota', () => {
  /** Just the Redis commands the quota uses, in memory. */
  const fakeRedis = () => {
    const store = new Map<string, number>();
    const ttl = new Map<string, number>();
    const redis = {
      incr: async (k: string) => {
        store.set(k, (store.get(k) ?? 0) + 1);
        return store.get(k) ?? 0;
      },
      decr: async (k: string) => {
        store.set(k, (store.get(k) ?? 0) - 1);
        return store.get(k) ?? 0;
      },
      expire: async (k: string, s: number) => {
        ttl.set(k, s);
        return 1;
      },
    };
    return { redis: redis as unknown as Redis, store, ttl };
  };

  it('counts per day in Redis, with an expiry, and gives back refused attempts', async () => {
    const { redis, store, ttl } = fakeRedis();
    const quota = new RedisQuota(redis, 'q');
    expect(await quota.take('ip', 2, NOW)).toBe(true);
    expect(await quota.take('ip', 2, NOW)).toBe(true);
    expect(await quota.take('ip', 2, NOW)).toBe(false);
    expect(store.get('q:2026-11-30:ip')).toBe(2);
    expect(ttl.get('q:2026-11-30:ip')).toBe(172800);
    expect(await quota.take('ip', 2, NOW + 24 * 3600_000)).toBe(true);
  });
});

describe('withTimeout', () => {
  it('passes results through and stops work that takes too long', async () => {
    await expect(withTimeout(Promise.resolve(1), 100)).resolves.toBe(1);
    await expect(withTimeout(new Promise(() => {}), 5)).rejects.toMatchObject({ code: 'TIMEOUT' });
  });
});

describe('request format', () => {
  it('answers VALIDATION_ERROR to a request that is not JSON', async () => {
    const { app } = await testApp();
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/v1/jobs',
        headers: { 'content-type': 'application/json' },
        payload: '{nope',
      });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
    } finally {
      await app.close();
    }
  });
});
