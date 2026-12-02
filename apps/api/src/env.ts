import { tmpdir } from 'node:os';
import path from 'node:path';

import { z } from 'zod';

const DEFAULT_SECRET = 'change-me';

const int = (min: number, fallback: number) => z.coerce.number().int().min(min).default(fallback);

/**
 * Environment variables of the API, validated at startup: the app refuses to start
 * with a clear message when one is invalid.
 */
const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    HOST: z.string().default('0.0.0.0'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:3000')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      )
      .pipe(z.array(z.url())),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    /** Empty: jobs run in this process (local development, tests). Set: BullMQ on Redis. */
    REDIS_URL: z
      .string()
      .trim()
      .default('')
      .pipe(z.union([z.literal(''), z.url({ protocol: /^rediss?$/ })])),
    STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
    STORAGE_LOCAL_DIR: z.string().min(1).default(path.join(tmpdir(), 'web-tool-jobs')),
    /** HMAC key for download links. Must be changed in production. */
    SIGNING_SECRET: z.string().min(8).default(DEFAULT_SECRET),
    FILE_TTL_SECONDS: int(60, 3600),
    /** Largest JSON body a job request may send. */
    MAX_BODY_KB: int(1, 64),
    FREE_DAILY_QUOTA: int(1, 20),
    JOB_TIMEOUT_MS: int(1000, 30_000),
    WORKER_CONCURRENCY: int(1, 2),
    RATE_LIMIT_PER_MINUTE: int(1, 60),
    /** Sentry error reports, off when empty. */
    SENTRY_DSN: z.union([z.url(), z.literal('')]).default(''),
    /** Release name sent with error reports: the git tag in production. */
    SENTRY_RELEASE: z.string().default('dev'),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && env.SIGNING_SECRET === DEFAULT_SECRET) {
      ctx.addIssue({
        code: 'custom',
        path: ['SIGNING_SECRET'],
        message: 'must be set to a random secret in production',
      });
    }
    if (env.STORAGE_DRIVER === 's3') {
      ctx.addIssue({
        code: 'custom',
        path: ['STORAGE_DRIVER'],
        message: '"s3" is not available yet (deployment step); use "local"',
      });
    }
  });

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${issues}`);
  }
  return result.data;
}
