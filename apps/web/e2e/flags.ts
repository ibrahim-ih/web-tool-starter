/**
 * The cloud flag the app under test was built with (NEXT_PUBLIC_CLOUD_ENABLED, lib/flags.ts):
 * pass the same value to `pnpm build` and `pnpm test:e2e`. Off by default.
 */
export const CLOUD = process.env.NEXT_PUBLIC_CLOUD_ENABLED === 'true';
