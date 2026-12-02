import type { ErrorCode } from '@starter/types';

import type { TaskName } from '../lib/tasks.ts';

/** What a job needs to run. Kept small and free of personal data (no IP, no user). */
export interface JobData {
  id: string;
  /** Which task runs it (src/lib/tasks.ts). */
  task: TaskName;
  /** The task's input, already validated by its schema. */
  input: unknown;
  /** Milliseconds since the epoch. */
  createdAt: number;
  expiresAt: number;
}

export interface JobResult {
  /** Name of the output in the job's storage folder. */
  file: string;
  size: number;
  contentType: string;
}

export interface JobState {
  data: JobData;
  status: 'queued' | 'processing' | 'done' | 'error';
  /** 0–100 */
  progress: number;
  result?: JobResult;
  error?: { code: ErrorCode; message: string };
}

/** Runs one job. Throws an ApiError for a failure the user should see (code + message). */
export type Processor = (
  data: JobData,
  progress: (percent: number) => Promise<void>,
) => Promise<JobResult>;

/** The job queue: BullMQ on Redis in production, in-process for development and tests. */
export interface JobQueue {
  readonly driver: 'memory' | 'bullmq';
  add(data: JobData): Promise<void>;
  get(id: string): Promise<JobState | null>;
  remove(id: string): Promise<void>;
  counts(): Promise<{ waiting: number; active: number }>;
  close(): Promise<void>;
}
