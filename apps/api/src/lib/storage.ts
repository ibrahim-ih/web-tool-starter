import { createReadStream } from 'node:fs';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';

/**
 * Job files on the local disk (STORAGE_DRIVER=local). One folder per job, named by its random
 * UUID, outside any public folder; nothing is ever listed or served directly.
 */
export class LocalStorage {
  constructor(private readonly root: string) {}

  async init(): Promise<void> {
    await mkdir(this.root, { recursive: true, mode: 0o700 });
  }

  /** Absolute path of a job file. Ids and names are ours (UUIDs, fixed names), never user input. */
  path(jobId: string, name: string): string {
    if (!/^[0-9a-f-]{36}$/.test(jobId) || !/^[a-z0-9.]+$/.test(name)) {
      throw new Error('Invalid storage key.');
    }
    return path.join(this.root, jobId, name);
  }

  /** Creates the job's folder. */
  async ensureJob(jobId: string): Promise<void> {
    await mkdir(path.dirname(this.path(jobId, 'x')), { recursive: true, mode: 0o700 });
  }

  read(jobId: string, name: string): Readable {
    return createReadStream(this.path(jobId, name));
  }

  async size(jobId: string, name: string): Promise<number | null> {
    return stat(this.path(jobId, name)).then(
      (s) => s.size,
      () => null,
    );
  }

  async remove(jobId: string, name: string): Promise<void> {
    await rm(this.path(jobId, name), { force: true });
  }

  /** Deletes everything of a job. */
  async removeJob(jobId: string): Promise<void> {
    // path() validates the id, so this never leaves the storage root.
    await rm(path.dirname(this.path(jobId, 'x')), { recursive: true, force: true });
  }

  /** Job folders with their last change, for the cleanup safety net. */
  async listJobs(): Promise<Array<{ jobId: string; modifiedAt: number }>> {
    const entries = await readdir(this.root, { withFileTypes: true }).catch(() => []);
    const jobs = await Promise.all(
      entries
        .filter((e) => e.isDirectory() && /^[0-9a-f-]{36}$/.test(e.name))
        .map(async (e) => ({
          jobId: e.name,
          modifiedAt: (await stat(path.join(this.root, e.name))).mtimeMs,
        })),
    );
    return jobs;
  }
}
