import type { HealthResponse } from '@starter/types';
import type { FastifyPluginAsync } from 'fastify';

import type { ApiContext } from '../context.ts';
import { VERSION } from '../version.ts';

export function healthRoutes(ctx: ApiContext): FastifyPluginAsync {
  return async (app) => {
    app.get<{ Reply: HealthResponse }>('/health', { config: { rateLimit: false } }, async () => ({
      ok: true,
      version: VERSION,
      queue: await ctx.queue.counts(),
    }));
  };
}
