/** Response of `GET /v1/health`. `queue` counts the jobs of the job queue. */
export interface HealthResponse {
  ok: boolean;
  version: string;
  queue?: { waiting: number; active: number };
}
