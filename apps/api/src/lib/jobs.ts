import { writeFile } from 'node:fs/promises';

import type { ApiContext } from '../context.ts';
import type { Env } from '../env.ts';
import type { Processor } from '../queue/types.ts';
import { ApiError } from './errors.ts';
import type { LocalStorage } from './storage.ts';
import { TASKS, type Task } from './tasks.ts';

const RESULT_FILE = 'result.json';

/** Rejects with TIMEOUT when the work takes longer than `ms`. */
export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ApiError('TIMEOUT', `Job took longer than ${ms} ms.`)), ms);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** Runs a job's task and stores its result as JSON in the job's folder. */
export function makeProcessor(env: Env, storage: LocalStorage): Processor {
  return async (data, progress) => {
    const task = TASKS[data.task] as Task<unknown>;
    await progress(10);
    const output = await withTimeout(task.run(data.input, progress), env.JOB_TIMEOUT_MS);
    const body = JSON.stringify(output);
    await storage.ensureJob(data.id);
    await writeFile(storage.path(data.id, RESULT_FILE), body, { mode: 0o600 });
    return { file: RESULT_FILE, size: Buffer.byteLength(body), contentType: 'application/json' };
  };
}

/** Cleanup interval: every 5 minutes. */
export const CLEANUP_EVERY_MS = 5 * 60 * 1000;

/**
 * Deletes the files of every job past its TTL, and folders with no job at all (crash, restart
 * of the in-process queue) once they are older than the TTL. Returns how many jobs were removed.
 */
export async function cleanup(ctx: ApiContext): Promise<number> {
  const now = ctx.now();
  let removed = 0;
  for (const { jobId, modifiedAt } of await ctx.storage.listJobs()) {
    const state = await ctx.queue.get(jobId);
    const expired = state
      ? now >= state.data.expiresAt
      : now >= modifiedAt + ctx.env.FILE_TTL_SECONDS * 1000;
    if (expired) {
      await ctx.storage.removeJob(jobId);
      await ctx.queue.remove(jobId);
      removed++;
    }
  }
  return removed;
}
