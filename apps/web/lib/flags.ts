/**
 * Feature flags, inlined at build time. Read `process.env` directly (no Zod) so client code can
 * import this file cheaply; `lib/env.ts` validates the same variables on the server.
 */

/**
 * Server features (apps/api): off by default, so the site is fully static and nothing leaves the
 * device; the UI says server features are coming soon. On: the tool can also send work to the API.
 */
export const CLOUD_ENABLED = process.env.NEXT_PUBLIC_CLOUD_ENABLED === 'true';
