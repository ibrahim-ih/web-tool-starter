import { afterEach, describe, expect, it, vi } from 'vitest';

import { CloudError, createJob, deleteJob, fetchResult, follow, runJob } from './client.ts';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('createJob', () => {
  it('posts the task and its input as JSON', async () => {
    const fetchMock = vi.fn(async (_url: string | URL, _init?: RequestInit) =>
      json(202, { jobId: 'j', expiresAt: '2026-12-02T12:00:00.000Z' }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const created = await createJob('text-stats', { text: 'hi' }, new AbortController().signal);
    expect(created.jobId).toBe('j');
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('http://localhost:4000/v1/jobs');
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(
      JSON.stringify({ task: 'text-stats', input: { text: 'hi' } }),
    );
  });

  it('turns refusals into CloudError codes', async () => {
    vi.stubGlobal('fetch', async () =>
      json(429, { error: { code: 'QUOTA_EXCEEDED', message: 'Daily quota reached.' } }),
    );
    await expect(createJob('text-stats', {}, new AbortController().signal)).rejects.toMatchObject({
      code: 'QUOTA_EXCEEDED',
    });
  });
});

describe('runJob', () => {
  it('creates, follows, downloads and deletes', async () => {
    const answers = [
      json(202, { jobId: 'j', expiresAt: '' }),
      json(200, { id: 'j', status: 'done', progress: 100, result: { url: '/v1/files/t' } }),
      json(200, { words: 2 }),
      new Response(null, { status: 204 }),
    ];
    const fetchMock = vi.fn(async (_url: string | URL, _init?: RequestInit) => {
      const next = answers.shift();
      if (!next) throw new Error('unexpected request');
      return next;
    });
    vi.stubGlobal('fetch', fetchMock);
    const result = await runJob<{ words: number }>(
      'text-stats',
      { text: 'a b' },
      new AbortController().signal,
    );
    expect(result).toEqual({ words: 2 });
    expect(
      fetchMock.mock.calls.map(([url, init]) => `${init?.method ?? 'GET'} ${String(url)}`),
    ).toEqual([
      'POST http://localhost:4000/v1/jobs',
      'GET http://localhost:4000/v1/jobs/j',
      'GET http://localhost:4000/v1/files/t',
      'DELETE http://localhost:4000/v1/jobs/j',
    ]);
  });

  it('fails with the job error', async () => {
    const answers = [
      json(202, { jobId: 'j', expiresAt: '' }),
      json(200, {
        id: 'j',
        status: 'error',
        progress: 0,
        error: { code: 'TIMEOUT', message: 'x' },
      }),
    ];
    vi.stubGlobal('fetch', async () => answers.shift() ?? json(500, {}));
    await expect(runJob('t', {}, new AbortController().signal)).rejects.toMatchObject({
      code: 'TIMEOUT',
    });
  });
});

describe('follow (polling fallback, no EventSource here)', () => {
  it('polls with a growing delay until the job ends', async () => {
    const answers = [
      json(200, { id: 'j', status: 'queued', progress: 0 }),
      json(200, { id: 'j', status: 'processing', progress: 60 }),
      json(200, { id: 'j', status: 'done', progress: 100, result: { url: '/v1/files/t' } }),
    ];
    const fetchMock = vi.fn(async (_url: string | URL) => answers.shift() ?? json(500, {}));
    vi.stubGlobal('fetch', fetchMock);
    const updates: number[] = [];
    const job = await follow('j', new AbortController().signal, (j) => updates.push(j.progress));
    expect(job.status).toBe('done');
    expect(updates).toEqual([0, 60, 100]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('http://localhost:4000/v1/jobs/j');
  });

  it('turns API errors into CloudError codes', async () => {
    vi.stubGlobal('fetch', async () =>
      json(404, { error: { code: 'JOB_NOT_FOUND', message: 'No such job.' } }),
    );
    await expect(follow('j', new AbortController().signal, () => undefined)).rejects.toMatchObject({
      code: 'JOB_NOT_FOUND',
    });
  });

  it('reports a network failure as NETWORK and stops when cancelled', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(follow('j', new AbortController().signal, () => undefined)).rejects.toMatchObject({
      code: 'NETWORK',
    });

    vi.stubGlobal('fetch', async () => json(200, { id: 'j', status: 'processing', progress: 1 }));
    const controller = new AbortController();
    const pending = follow('j', controller.signal, () => controller.abort());
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('results and deletion', () => {
  it('downloads the result from the API origin', async () => {
    const fetchMock = vi.fn(async (_url: string | URL) => new Response('img'));
    vi.stubGlobal('fetch', fetchMock);
    const blob = await fetchResult('/v1/files/abc', new AbortController().signal);
    expect(await blob.text()).toBe('img');
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('http://localhost:4000/v1/files/abc');
  });

  it('maps an expired download link', async () => {
    vi.stubGlobal('fetch', async () => json(410, { error: { code: 'JOB_EXPIRED', message: '' } }));
    await expect(fetchResult('/v1/files/x', new AbortController().signal)).rejects.toBeInstanceOf(
      CloudError,
    );
  });

  it('treats an already deleted job as deleted', async () => {
    vi.stubGlobal('fetch', async () => json(404, { error: { code: 'JOB_NOT_FOUND' } }));
    await expect(deleteJob('j')).resolves.toBeUndefined();
    vi.stubGlobal('fetch', async () => json(429, { error: { code: 'RATE_LIMITED', message: '' } }));
    await expect(deleteJob('j')).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  });
});
