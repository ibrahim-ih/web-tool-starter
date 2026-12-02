import { BRAND } from './brand.ts';
import { publicEnv } from './env.ts';

/**
 * Facts the legal pages are built from: who publishes the site, how to reach us, who hosts it and
 * which services process data for us. One place to update; the pages and their translations read
 * it. Name, contact and repository come from lib/brand.ts (environment variables).
 *
 * Values marked PENDING are not decided yet. The pages show them as "to be completed";
 * `pendingFields()` lists them, and filling them in is part of docs/new-project.md.
 */
export const PENDING = 'PENDING';

export interface Processor {
  name: string;
  /** What it does for us, as a key of `legal.roles` in the messages. */
  role: 'webHost' | 'apiHost' | 'cdn' | 'analytics' | 'errors';
  country: string;
  url: string;
}

export const LEGAL = {
  /**
   * A personal, non-commercial open-source project (MIT) published by a private individual. As a
   * non-professional publisher, it uses the option of LCEN art. 6-III-2: no public identity, the
   * host holds it.
   */
  name: BRAND.name,
  site: publicEnv.NEXT_PUBLIC_SITE_URL,
  repository: BRAND.repository,
  /** Privacy requests, legal notices and vulnerability reports. */
  email: BRAND.email,
  /** Mentions légales: the host of the site, with its address and phone number. */
  host: {
    name: 'Cloudflare, Inc.',
    address: '101 Townsend St, San Francisco, CA 94107, USA',
    phone: '+1 (650) 319-8930',
  },
  processors: [
    {
      name: 'Cloudflare, Inc.',
      role: 'webHost',
      country: 'USA / EU',
      url: 'https://www.cloudflare.com/privacypolicy/',
    },
    // Listed only when analytics are configured (NEXT_PUBLIC_ANALYTICS_*, lib/analytics.ts).
    {
      name: 'Umami Software, Inc. (Umami Cloud)',
      role: 'analytics',
      country: 'USA',
      url: 'https://umami.is/privacy',
    },
    // The API server comes with the cloud flag (NEXT_PUBLIC_CLOUD_ENABLED); hidden while it is off.
    { name: PENDING, role: 'apiHost', country: PENDING, url: '' },
    {
      name: 'Cloudflare, Inc.',
      role: 'cdn',
      country: 'USA / EU',
      url: 'https://www.cloudflare.com/privacypolicy/',
    },
  ] satisfies Processor[],
  /** Server jobs: results deleted after this delay (API FILE_TTL_SECONDS). */
  fileTtlMinutes: 60,
  /** Free server jobs per day and connection (API FREE_DAILY_QUOTA). */
  freeDailyJobs: 20,
  /** Last change to the legal pages, ISO date. */
  updated: '2026-12-02',
} as const;

/** Paths of the values still PENDING ("processors[2].name"…), for the launch checklist. */
export function pendingFields(value: unknown = LEGAL, path = ''): string[] {
  if (value === PENDING) return [path];
  if (Array.isArray(value)) return value.flatMap((v, i) => pendingFields(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => pendingFields(v, path ? `${path}.${k}` : k));
  }
  return [];
}
