import type { JobCreated, JobView } from '@starter/types';

import { publicEnv } from '../env.ts';

/**
 * Client of the API (apps/api): create a job, follow it over SSE (polling as a fallback),
 * download its result, delete it. Import it lazily (`await import(...)`) where a page needs the
 * server, so it never weighs on pages that don't.
 */

const API = publicEnv.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
const API_ORIGIN = new URL(API).origin;

/** An API error code (`@starter/types`), or NETWORK when the server couldn't be reached. */
export class CloudError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'CloudError';
  }
}

export type CloudJob = JobView;

const abortError = () => new DOMException('Cancelled.', 'AbortError');

function errorFrom(status: number, body: unknown): CloudError {
  const error = (body as { error?: { code?: unknown; message?: unknown; details?: unknown } })
    ?.error;
  if (error && typeof error.code === 'string') {
    return new CloudError(
      error.code,
      String(error.message ?? ''),
      (error.details as Record<string, unknown>) ?? undefined,
    );
  }
  return new CloudError(status >= 500 ? 'INTERNAL' : 'NETWORK', `HTTP ${status}`);
}

/** POST /jobs: queues a task with its input. Resolves with the job id. */
export async function createJob(
  task: string,
  input: unknown,
  signal: AbortSignal,
): Promise<JobCreated> {
  let res: Response;
  try {
    res = await fetch(`${API}/jobs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ task, input }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw abortError();
    throw new CloudError('NETWORK', error instanceof Error ? error.message : 'Network error.');
  }
  const body: unknown = await res.json().catch(() => null);
  if (res.status !== 202) throw errorFrom(res.status, body);
  return body as JobCreated;
}

const finished = (job: CloudJob) => job.status !== 'queued' && job.status !== 'processing';

async function getJob(jobId: string, signal: AbortSignal): Promise<CloudJob> {
  let res: Response;
  try {
    res = await fetch(`${API}/jobs/${encodeURIComponent(jobId)}`, { signal, cache: 'no-store' });
  } catch (error) {
    if (signal.aborted) throw abortError();
    throw new CloudError('NETWORK', error instanceof Error ? error.message : 'Network error.');
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) throw errorFrom(res.status, body);
  return body as CloudJob;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    // Already cancelled: the abort event won't fire again.
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(abortError());
      },
      { once: true },
    );
  });

/** Polls GET /jobs/:id with a growing delay (0.5 s → 3 s) until the job ends. */
async function poll(
  jobId: string,
  signal: AbortSignal,
  onUpdate: (job: CloudJob) => void,
): Promise<CloudJob> {
  for (let delay = 500; ; delay = Math.min(3000, delay * 1.5)) {
    const job = await getJob(jobId, signal);
    onUpdate(job);
    if (finished(job)) return job;
    await sleep(delay, signal);
  }
}

/**
 * Follows a job until it ends: server-sent events (GET /jobs/:id/events), or polling when the
 * stream can't be used (no EventSource, proxy cutting it, connection lost).
 */
export function follow(
  jobId: string,
  signal: AbortSignal,
  onUpdate: (job: CloudJob) => void,
): Promise<CloudJob> {
  if (typeof EventSource === 'undefined') return poll(jobId, signal, onUpdate);
  return new Promise((resolve, reject) => {
    let done = false;
    const source = new EventSource(`${API}/jobs/${encodeURIComponent(jobId)}/events`);
    const stop = () => {
      done = true;
      source.close();
    };
    signal.addEventListener(
      'abort',
      () => {
        stop();
        reject(abortError());
      },
      { once: true },
    );
    source.addEventListener('status', (event) => {
      const job = JSON.parse((event as MessageEvent<string>).data) as CloudJob;
      onUpdate(job);
      if (finished(job)) {
        stop();
        resolve(job);
      }
    });
    source.onerror = () => {
      if (done) return;
      stop();
      poll(jobId, signal, onUpdate).then(resolve, reject);
    };
  });
}

/** Downloads a job's result (signed URL from the job result). */
export async function fetchResult(url: string, signal: AbortSignal): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch(new URL(url, API_ORIGIN), { signal, cache: 'no-store' });
  } catch (error) {
    if (signal.aborted) throw abortError();
    throw new CloudError('NETWORK', error instanceof Error ? error.message : 'Network error.');
  }
  if (!res.ok) throw errorFrom(res.status, await res.json().catch(() => null));
  return res.blob();
}

/** DELETE /jobs/:id ("Delete my data now"). A job already gone counts as deleted. */
export async function deleteJob(jobId: string): Promise<void> {
  const res = await fetch(`${API}/jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE' }).catch(
    () => {
      throw new CloudError('NETWORK', 'The server could not be reached.');
    },
  );
  if (!res.ok && res.status !== 404)
    throw errorFrom(res.status, await res.json().catch(() => null));
}

/**
 * Runs a task on the server from start to finish: create, follow, download the JSON result,
 * then delete the job (the result is no longer needed on the server).
 */
export async function runJob<T>(
  task: string,
  input: unknown,
  signal: AbortSignal,
  onUpdate: (job: CloudJob) => void = () => {},
): Promise<T> {
  const { jobId } = await createJob(task, input, signal);
  const job = await follow(jobId, signal, onUpdate);
  if (job.status !== 'done' || !job.result) {
    throw new CloudError(job.error?.code ?? 'JOB_EXPIRED', job.error?.message ?? job.status);
  }
  const result = JSON.parse(await (await fetchResult(job.result.url, signal)).text()) as T;
  await deleteJob(jobId).catch(() => undefined);
  return result;
}
