/** Status of a server job, as `GET /v1/jobs/:id` reports it. */
export type JobStatus = 'queued' | 'processing' | 'done' | 'error' | 'expired';

/** Response of `POST /v1/jobs`. */
export interface JobCreated {
  jobId: string;
  expiresAt: string;
}

/** Response of `GET /v1/jobs/:id` and of each `status` event of `GET /v1/jobs/:id/events`. */
export interface JobView {
  id: string;
  status: JobStatus;
  /** 0–100 */
  progress: number;
  expiresAt: string;
  /** When done: a signed, expiring link to the result file. */
  result?: { url: string; size: number; contentType: string };
  error?: { code: string; message: string };
}
