import type { Redis } from 'ioredis';

import { dayOf } from './privacy.ts';

/**
 * Free daily quota: N accepted jobs per hashed IP per UTC day.
 * In Redis when the queue uses it (shared by every API instance), in memory otherwise.
 */
export interface QuotaStore {
  /** Counts one job; false when the limit was already reached (nothing counted then). */
  take(ipHash: string, limit: number, now: number): Promise<boolean>;
}

export class MemoryQuota implements QuotaStore {
  private readonly counts = new Map<string, number>();

  async take(ipHash: string, limit: number, now: number): Promise<boolean> {
    const day = dayOf(now);
    // Forget previous days.
    for (const key of this.counts.keys()) if (!key.startsWith(day)) this.counts.delete(key);
    const key = `${day}:${ipHash}`;
    const used = this.counts.get(key) ?? 0;
    if (used >= limit) return false;
    this.counts.set(key, used + 1);
    return true;
  }
}

export class RedisQuota implements QuotaStore {
  constructor(
    private readonly redis: Redis,
    private readonly prefix = 'quota',
  ) {}

  async take(ipHash: string, limit: number, now: number): Promise<boolean> {
    const key = `${this.prefix}:${dayOf(now)}:${ipHash}`;
    const used = await this.redis.incr(key);
    if (used === 1) await this.redis.expire(key, 2 * 24 * 3600);
    if (used > limit) {
      await this.redis.decr(key);
      return false;
    }
    return true;
  }
}
