import type { Env } from './env.ts';
import type { QuotaStore } from './lib/quota.ts';
import type { LocalStorage } from './lib/storage.ts';
import type { JobQueue, JobState } from './queue/types.ts';

/** What the routes share. `now` is injectable so tests can move time (TTL, quotas). */
export interface ApiContext {
  env: Env;
  storage: LocalStorage;
  queue: JobQueue;
  quota: QuotaStore;
  now: () => number;
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Status as the API reports it: a job past its TTL is "expired", whatever it was. */
export function publicStatus(state: JobState, now: number) {
  return now >= state.data.expiresAt ? 'expired' : state.status;
}
