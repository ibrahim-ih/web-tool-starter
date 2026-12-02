import { randomUUID } from 'node:crypto';

import type { JobCreated, JobView } from '@starter/types';
import type { FastifyPluginAsync, FastifyReply } from 'fastify';

import { type ApiContext, UUID, publicStatus } from '../context.ts';
import { ApiError } from '../lib/errors.ts';
import { hashIp } from '../lib/privacy.ts';
import { signFileToken } from '../lib/signing.ts';
import { TASKS, type Task, isTaskName } from '../lib/tasks.ts';
import type { JobState } from '../queue/types.ts';

/** How often the SSE stream checks the job, and sends a keep-alive comment. */
const EVENT_POLL_MS = 250;
const KEEP_ALIVE_MS = 15_000;

/** Job as the API shows it. */
export function jobView(ctx: ApiContext, state: JobState): JobView {
  const now = ctx.now();
  // Defensive: a job is only "done" once its result is known (the URL comes from it).
  const status =
    publicStatus(state, now) === 'done' && !state.result ? 'processing' : publicStatus(state, now);
  return {
    id: state.data.id,
    status,
    progress: status === 'expired' ? 0 : state.progress,
    expiresAt: new Date(state.data.expiresAt).toISOString(),
    ...(status === 'done' && state.result
      ? {
          result: {
            url: `/v1/files/${signFileToken({ jobId: state.data.id, exp: state.data.expiresAt }, ctx.env.SIGNING_SECRET)}`,
            size: state.result.size,
            contentType: state.result.contentType,
          },
        }
      : {}),
    ...(status === 'error' && state.error ? { error: state.error } : {}),
  };
}

const terminal = (status: string) =>
  status === 'done' || status === 'error' || status === 'expired';

async function findJob(ctx: ApiContext, id: string): Promise<JobState> {
  const state = UUID.test(id) ? await ctx.queue.get(id) : null;
  if (!state) throw new ApiError('JOB_NOT_FOUND', 'No such job (it may have been deleted).');
  return state;
}

/**
 * POST /jobs { task, input }, GET /jobs/:id, GET /jobs/:id/events (SSE), DELETE /jobs/:id
 * ("Delete my data now").
 */
export function jobRoutes(ctx: ApiContext): FastifyPluginAsync {
  return async (app) => {
    app.post<{ Body: unknown }>('/jobs', async (request, reply) => {
      const { env, queue, quota, now } = ctx;
      const body = request.body as { task?: unknown; input?: unknown } | null;
      if (!body || typeof body !== 'object' || !isTaskName(body.task)) {
        throw new ApiError('VALIDATION_ERROR', 'Send { "task": <task name>, "input": {...} }.', {
          tasks: Object.keys(TASKS),
        });
      }
      const task = TASKS[body.task] as Task<unknown>;
      const parsed = task.input.safeParse(body.input);
      if (!parsed.success) {
        throw new ApiError('VALIDATION_ERROR', 'Invalid input.', {
          issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
        });
      }
      const at = now();
      if (
        !(await quota.take(hashIp(request.ip, env.SIGNING_SECRET, at), env.FREE_DAILY_QUOTA, at))
      ) {
        throw new ApiError('QUOTA_EXCEEDED', 'Daily quota reached. Try again tomorrow.', {
          limit: env.FREE_DAILY_QUOTA,
        });
      }
      const id = randomUUID();
      const expiresAt = at + env.FILE_TTL_SECONDS * 1000;
      await queue.add({ id, task: body.task, input: parsed.data, createdAt: at, expiresAt });
      request.log.info({ jobId: id, task: body.task }, 'job queued');
      const created: JobCreated = { jobId: id, expiresAt: new Date(expiresAt).toISOString() };
      return reply.code(202).send(created);
    });

    app.get<{ Params: { id: string } }>('/jobs/:id', async (request) =>
      jobView(ctx, await findJob(ctx, request.params.id)),
    );

    app.get<{ Params: { id: string } }>(
      '/jobs/:id/events',
      async (request, reply: FastifyReply) => {
        const first = await findJob(ctx, request.params.id);
        // Headers set by plugins (CORS) must be copied: hijacked replies skip Fastify's sending.
        reply.hijack();
        const raw = reply.raw;
        raw.writeHead(200, {
          ...(reply.getHeaders() as Record<string, string>),
          'content-type': 'text/event-stream; charset=utf-8',
          'cache-control': 'no-store',
          connection: 'keep-alive',
          'x-accel-buffering': 'no',
        });
        let closed = false;
        request.raw.on('close', () => {
          closed = true;
        });
        let last = '';
        let lastWrite = Date.now();
        let state: JobState | null = first;
        while (!closed) {
          if (!state) {
            raw.write(`event: error\ndata: ${JSON.stringify({ code: 'JOB_NOT_FOUND' })}\n\n`);
            break;
          }
          const view = jobView(ctx, state);
          const json = JSON.stringify(view);
          if (json !== last) {
            raw.write(`event: status\ndata: ${json}\n\n`);
            last = json;
            lastWrite = Date.now();
          } else if (Date.now() - lastWrite > KEEP_ALIVE_MS) {
            raw.write(': keep-alive\n\n');
            lastWrite = Date.now();
          }
          if (terminal(view.status)) break;
          await new Promise((r) => setTimeout(r, EVENT_POLL_MS));
          state = await ctx.queue.get(request.params.id);
        }
        raw.end();
      },
    );

    app.delete<{ Params: { id: string } }>('/jobs/:id', async (request, reply) => {
      const state = await findJob(ctx, request.params.id);
      await ctx.queue.remove(state.data.id);
      await ctx.storage.removeJob(state.data.id);
      request.log.info({ jobId: state.data.id }, 'job deleted by the user');
      return reply.code(204).send();
    });
  };
}
