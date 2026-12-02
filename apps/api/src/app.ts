import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { apiError } from '@starter/types';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';

import type { ApiContext } from './context.ts';
import type { Env } from './env.ts';
import { ApiError } from './lib/errors.ts';
import { CLEANUP_EVERY_MS, cleanup, makeProcessor } from './lib/jobs.ts';
import type { ReportError } from './lib/monitoring.ts';
import { MemoryQuota, RedisQuota } from './lib/quota.ts';
import { LocalStorage } from './lib/storage.ts';
import { BullQueue } from './queue/bullmq.ts';
import { MemoryQueue } from './queue/memory.ts';
import { fileRoutes } from './routes/files.ts';
import { healthRoutes } from './routes/health.ts';
import { jobRoutes } from './routes/jobs.ts';

export interface BuildAppOptions {
  env: Env;
  logger?: FastifyServerOptions['logger'];
  /** Clock, injectable for tests (TTL, quotas). */
  now?: () => number;
  /** Redis key prefix for BullMQ and quotas (tests isolate their runs with it). */
  redisPrefix?: string;
  /** Unexpected errors (HTTP 500), for the error monitoring service. */
  report?: ReportError;
}

declare module 'fastify' {
  interface FastifyInstance {
    /** Deletes expired files now (also runs every 5 minutes). */
    cleanup: () => Promise<number>;
    ctx: ApiContext;
  }
}

/** Download tokens are credentials for an hour: never written to the logs. */
const redactUrl = (url: string) => url.replace(/\/files\/[^/?]+/, '/files/[token]');

/** Creates the Fastify app without listening, so tests can use `app.inject()`. */
export async function buildApp({
  env,
  logger,
  now = Date.now,
  redisPrefix,
  report = () => {},
}: BuildAppOptions): Promise<FastifyInstance> {
  // No IPs or download tokens in the logs.
  const serializers = {
    req: (req: { method: string; url: string }) => ({
      method: req.method,
      url: redactUrl(req.url),
    }),
  };
  const app = Fastify({
    logger:
      logger === false
        ? false
        : {
            ...(typeof logger === 'object' ? logger : { level: env.LOG_LEVEL }),
            serializers,
          },
    // Signed download tokens are ~150 characters (default limit: 100).
    routerOptions: { maxParamLength: 512 },
    bodyLimit: env.MAX_BODY_KB * 1024,
  });

  const storage = new LocalStorage(env.STORAGE_LOCAL_DIR);
  await storage.init();
  const processor = makeProcessor(env, storage);
  const bull = env.REDIS_URL
    ? new BullQueue(processor, {
        url: env.REDIS_URL,
        concurrency: env.WORKER_CONCURRENCY,
        ttlSeconds: env.FILE_TTL_SECONDS,
        ...(redisPrefix ? { prefix: redisPrefix } : {}),
      })
    : null;
  const ctx: ApiContext = {
    env,
    storage,
    queue: bull ?? new MemoryQueue(processor, env.WORKER_CONCURRENCY),
    quota: bull
      ? new RedisQuota(bull.redis, `${redisPrefix ?? 'web-tool'}:quota`)
      : new MemoryQuota(),
    now,
  };
  app.decorate('ctx', ctx);
  app.decorate('cleanup', () => cleanup(ctx));
  app.log.info({ queue: ctx.queue.driver }, 'job queue ready');

  // The API only answers JSON and downloads, never pages. Nothing it sends may be
  // rendered, framed or sniffed as another type.
  app.addHook('onSend', async (_request, reply) => {
    void reply.headers({
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'cross-origin-opener-policy': 'same-origin',
      ...(env.NODE_ENV === 'production'
        ? { 'strict-transport-security': 'max-age=63072000; includeSubDomains' }
        : {}),
    });
  });

  await app.register(cors, {
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'DELETE'],
  });

  // RATE_LIMIT_PER_MINUTE requests per IP (health checks excepted).
  await app.register(rateLimit, {
    max: env.RATE_LIMIT_PER_MINUTE,
    timeWindow: 60_000,
    ...(bull ? { redis: bull.redis, nameSpace: `${redisPrefix ?? 'web-tool'}:rate:` } : {}),
    errorResponseBuilder: (_request, context) =>
      new ApiError('RATE_LIMITED', 'Too many requests. Try again in a minute.', {
        limit: context.max,
        retryAfterSeconds: Math.ceil(context.ttl / 1000),
      }),
  });

  app.setNotFoundHandler((request, reply) => {
    void reply
      .code(404)
      .send(apiError('NOT_FOUND', `Route ${request.method} ${redactUrl(request.url)} not found.`));
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApiError) {
      void reply.code(error.status).send(apiError(error.code, error.message, error.details));
      return;
    }
    const status =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? Number(error.statusCode)
        : 500;
    if (status === 413) {
      void reply.code(413).send(
        apiError('PAYLOAD_TOO_LARGE', `Body exceeds ${env.MAX_BODY_KB} KB limit.`, {
          limit: env.MAX_BODY_KB * 1024,
        }),
      );
      return;
    }
    if (status >= 400 && status < 500) {
      const message = error instanceof Error ? error.message : 'Bad request.';
      void reply.code(status).send(apiError('VALIDATION_ERROR', message));
      return;
    }
    request.log.error({ err: error }, 'unhandled error');
    report(error);
    void reply.code(500).send(apiError('INTERNAL', 'Internal server error.'));
  });

  await app.register(
    async (v1) => {
      await v1.register(healthRoutes(ctx));
      await v1.register(jobRoutes(ctx));
      await v1.register(fileRoutes(ctx));
    },
    { prefix: '/v1' },
  );

  const timer = setInterval(() => {
    cleanup(ctx).catch((error: unknown) => app.log.error({ err: error }, 'cleanup failed'));
  }, CLEANUP_EVERY_MS);
  timer.unref();
  app.addHook('onClose', async () => {
    clearInterval(timer);
    await ctx.queue.close();
  });

  return app;
}
