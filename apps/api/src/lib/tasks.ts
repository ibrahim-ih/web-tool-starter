import { z } from 'zod';

/**
 * The work the server can do, one entry per task. Each task validates its input with a schema
 * and returns a JSON-serializable result, written to the job's storage folder and downloaded
 * through a signed link. Add your own tasks here; the routes, the queue, quotas, timeouts and
 * cleanup work the same for all of them.
 */
export interface Task<I> {
  input: z.ZodType<I>;
  run: (input: I, progress: (percent: number) => Promise<void>) => Promise<unknown>;
}

/** Example task: the same counts as the home page tool, computed on the server. */
const textStats: Task<{ text: string }> = {
  input: z.object({ text: z.string().max(50_000) }),
  async run({ text }, progress) {
    await progress(50);
    const trimmed = text.trim();
    return {
      characters: [...text].length,
      charactersNoSpaces: [...text.replace(/\s/g, '')].length,
      words: trimmed ? trimmed.split(/\s+/).length : 0,
      lines: text ? text.split(/\r\n|\r|\n/).length : 0,
    };
  },
};

export const TASKS = { 'text-stats': textStats } as const;

export type TaskName = keyof typeof TASKS;

export const isTaskName = (value: unknown): value is TaskName =>
  typeof value === 'string' && Object.hasOwn(TASKS, value);
