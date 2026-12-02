import { ApiError } from '../lib/errors.ts';
import type { JobData, JobQueue, JobState, Processor } from './types.ts';

/**
 * In-process queue: same behaviour as the BullMQ one (FIFO, concurrency, progress, errors),
 * without Redis. Used when REDIS_URL is empty: local development and tests. Jobs are lost on
 * restart, which is fine there.
 */
export class MemoryQueue implements JobQueue {
  readonly driver = 'memory';
  private readonly jobs = new Map<string, JobState>();
  private readonly waiting: string[] = [];
  private active = 0;
  private closed = false;

  constructor(
    private readonly processor: Processor,
    private readonly concurrency: number,
  ) {}

  async add(data: JobData): Promise<void> {
    this.jobs.set(data.id, { data, status: 'queued', progress: 0 });
    this.waiting.push(data.id);
    this.pump();
  }

  async get(id: string): Promise<JobState | null> {
    const job = this.jobs.get(id);
    return job ? structuredClone(job) : null;
  }

  async remove(id: string): Promise<void> {
    this.jobs.delete(id);
    const index = this.waiting.indexOf(id);
    if (index !== -1) this.waiting.splice(index, 1);
  }

  async counts() {
    return { waiting: this.waiting.length, active: this.active };
  }

  async close(): Promise<void> {
    this.closed = true;
    this.waiting.length = 0;
  }

  private pump(): void {
    while (!this.closed && this.active < this.concurrency && this.waiting.length > 0) {
      const id = this.waiting.shift();
      const job = id ? this.jobs.get(id) : undefined;
      if (job) void this.run(job);
    }
  }

  private async run(job: JobState): Promise<void> {
    this.active++;
    job.status = 'processing';
    try {
      job.result = await this.processor(job.data, async (percent) => {
        job.progress = percent;
      });
      job.status = 'done';
      job.progress = 100;
    } catch (error) {
      job.status = 'error';
      job.error =
        error instanceof ApiError
          ? { code: error.code, message: error.message }
          : { code: 'INTERNAL', message: 'The job failed.' };
    } finally {
      this.active--;
      this.pump();
    }
  }
}
