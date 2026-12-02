import { isErrorCode } from '@starter/types';
import { type Job, Queue, UnrecoverableError, Worker } from 'bullmq';
import { Redis } from 'ioredis';

import { ApiError } from '../lib/errors.ts';
import type { JobData, JobQueue, JobResult, JobState, Processor } from './types.ts';

const QUEUE_NAME = 'jobs';

export interface BullQueueOptions {
  url: string;
  concurrency: number;
  /** Seconds a finished job stays readable (= file TTL). */
  ttlSeconds: number;
  /** Redis key prefix, to isolate environments and test runs. */
  prefix?: string;
}

/** Error of a failed job, kept as JSON in BullMQ's failedReason. */
export function parseFailure(reason: string | undefined): JobState['error'] {
  try {
    const parsed: unknown = JSON.parse(reason ?? '');
    if (parsed && typeof parsed === 'object') {
      const { code, message } = parsed as { code?: unknown; message?: unknown };
      if (isErrorCode(code) && typeof message === 'string') return { code, message };
    }
  } catch {
    // Not ours (e.g. a stalled job): generic error below.
  }
  return { code: 'INTERNAL', message: 'The job failed.' };
}

/** A BullMQ job as the API reports it. Never "done" without its result. */
export function toJobState(
  state: string,
  job: Pick<Job<JobData, JobResult>, 'data' | 'progress' | 'returnvalue' | 'failedReason'>,
): JobState {
  const progress = typeof job.progress === 'number' ? job.progress : 0;
  switch (state) {
    case 'completed':
      return job.returnvalue
        ? { data: job.data, status: 'done', progress: 100, result: job.returnvalue }
        : { data: job.data, status: 'processing', progress: 99 };
    case 'failed':
      return { data: job.data, status: 'error', progress, error: parseFailure(job.failedReason) };
    case 'active':
      return { data: job.data, status: 'processing', progress };
    default:
      return { data: job.data, status: 'queued', progress };
  }
}

/** BullMQ on Redis: jobs survive restarts and can run on several machines. */
export class BullQueue implements JobQueue {
  readonly driver = 'bullmq';
  private readonly queue: Queue<JobData, JobResult>;
  private readonly worker: Worker<JobData, JobResult>;
  private readonly connections: Redis[];

  constructor(processor: Processor, { url, concurrency, ttlSeconds, prefix }: BullQueueOptions) {
    // BullMQ wants one connection per role; maxRetriesPerRequest: null is required for workers.
    const queueConnection = new Redis(url, { maxRetriesPerRequest: null });
    const workerConnection = new Redis(url, { maxRetriesPerRequest: null });
    this.connections = [queueConnection, workerConnection];
    const keep = { age: ttlSeconds };
    this.queue = new Queue<JobData, JobResult>(QUEUE_NAME, {
      connection: queueConnection,
      ...(prefix ? { prefix } : {}),
      defaultJobOptions: { attempts: 1, removeOnComplete: keep, removeOnFail: keep },
    });
    this.worker = new Worker<JobData, JobResult>(
      QUEUE_NAME,
      async (job: Job<JobData, JobResult>) => {
        try {
          return await processor(job.data, (percent) => job.updateProgress(percent));
        } catch (error) {
          const failure =
            error instanceof ApiError
              ? { code: error.code, message: error.message }
              : { code: 'INTERNAL', message: 'The job failed.' };
          // Unrecoverable: invalid input won't get better on a second try.
          throw new UnrecoverableError(JSON.stringify(failure));
        }
      },
      { connection: workerConnection, concurrency, ...(prefix ? { prefix } : {}) },
    );
  }

  async add(data: JobData): Promise<void> {
    await this.queue.add(data.task, data, { jobId: data.id });
  }

  async get(id: string): Promise<JobState | null> {
    // State first, then the job: read the other way round, a job finishing in between came
    // back "completed" with the return value of before (none), i.e. done without a result.
    const state = await this.queue.getJobState(id);
    if (state === 'unknown') return null;
    const job = await this.queue.getJob(id);
    return job ? toJobState(state, job) : null;
  }

  async remove(id: string): Promise<void> {
    // A running job is locked by the worker: its files are deleted anyway, and the job record
    // expires with removeOnComplete/removeOnFail.
    await this.queue.remove(id).catch(() => undefined);
  }

  async counts() {
    const c = await this.queue.getJobCounts('waiting', 'prioritized', 'delayed', 'active');
    return {
      waiting: (c.waiting ?? 0) + (c.prioritized ?? 0) + (c.delayed ?? 0),
      active: c.active ?? 0,
    };
  }

  /** For the daily quota: the Redis connection is shared rather than opening another one. */
  get redis(): Redis {
    const connection = this.connections[0];
    if (!connection) throw new Error('Redis connection closed.');
    return connection;
  }

  async close(): Promise<void> {
    await this.worker.close();
    await this.queue.close();
    await Promise.all(this.connections.map((c) => c.quit().catch(() => undefined)));
  }
}
