import { createHash } from 'node:crypto';

/** UTC day, "2026-11-30": quotas and the IP salt change every day. */
export const dayOf = (now: number) => new Date(now).toISOString().slice(0, 10);

/**
 * IPs are never stored or logged as is: SHA-256 with a salt that changes every day,
 * so yesterday's hashes can't be linked to today's.
 */
export function hashIp(ip: string, secret: string, now: number): string {
  return createHash('sha256')
    .update(`${dayOf(now)}:${secret}:${ip}`)
    .digest('hex')
    .slice(0, 32);
}
