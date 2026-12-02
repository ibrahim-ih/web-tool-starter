# @starter/api

Fastify API, served under `/v1`: the server side of the tool, for work the browser can't do.
Off by default in the web app (`NEXT_PUBLIC_CLOUD_ENABLED`). From the repo root:
`pnpm --filter @starter/api dev` (:4000).

## Endpoints

| Endpoint                  | Body / params                  | Response                                                                           |
| ------------------------- | ------------------------------ | ---------------------------------------------------------------------------------- |
| `GET /v1/health`          | —                              | `{ ok, version, queue: { waiting, active } }`                                      |
| `POST /v1/jobs`           | JSON `{ task, input }`         | `202 { jobId, expiresAt }`                                                         |
| `GET /v1/jobs/:id`        | —                              | `{ id, status, progress, expiresAt, result?: { url, size, contentType }, error? }` |
| `GET /v1/jobs/:id/events` | —                              | SSE stream of the same object until the job ends                                   |
| `GET /v1/files/:token`    | signed token from `result.url` | the job's result (`attachment`)                                                    |
| `DELETE /v1/jobs/:id`     | —                              | `204`, files deleted now                                                           |

Status: `queued | processing | done | error | expired`. Every error uses the shared format
`{ "error": { code, message, details? } }` with the codes of `@starter/types`.

## How it works

- `src/lib/tasks.ts`: the tasks the server can run. Each one has a Zod schema for its input and a
  `run()` that returns a JSON result. The example, `text-stats`, counts characters, words and
  lines like the web tool. Add your own tasks there: routes, queue, quotas, timeouts, signed
  downloads and cleanup are shared.
- `src/routes/jobs.ts`: validates the task and its input, counts the job against the daily quota
  per hashed IP, then queues it.
- `src/queue/`: BullMQ on Redis when `REDIS_URL` is set; otherwise an in-process queue with the
  same behaviour (local development, tests). `WORKER_CONCURRENCY` jobs at a time,
  `JOB_TIMEOUT_MS` per job.
- `src/lib/jobs.ts`: runs a task and stores its result in `STORAGE_LOCAL_DIR/<random uuid>/`.
  Results expire after `FILE_TTL_SECONDS` (1 h): downloads need an HMAC-signed token
  (`SIGNING_SECRET`), and a cleanup every 5 minutes deletes expired files.
- Limits: `MAX_BODY_KB` per request, `RATE_LIMIT_PER_MINUTE` per IP, `FREE_DAILY_QUOTA` per
  hashed IP and day (Redis when available).
- Privacy: logs never contain user input, raw IPs or download tokens; IPs are hashed with a
  daily salt (`src/lib/privacy.ts`).
- Errors: `SENTRY_DSN` sends unexpected errors (HTTP 500) to Sentry, scrubbed of tokens and
  paths (`src/lib/monitoring.ts`).

## Docker

`docker compose -f docker/docker-compose.yml up --build` runs the API with Redis on :4000. The
image (`docker/api.Dockerfile`) bundles the API with esbuild, installs production dependencies
only, and runs as a non-root user on a read-only filesystem. CI builds it and runs
`docker/smoke-test.sh` (job flow, hardening checks).

## Development

- `src/env.ts` validates environment variables with zod (see `.env.example`).
- Tests: `pnpm test` at the root (Vitest, `app.inject()`). With `REDIS_URL_TEST` set, the job
  flow also runs against BullMQ on a real Redis (CI does this).
