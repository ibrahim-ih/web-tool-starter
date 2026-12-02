import type { ErrorCode } from '@starter/types';

/** HTTP status for each error code. */
const STATUS: Record<ErrorCode, number> = {
  UNSUPPORTED_INPUT: 422,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  QUOTA_EXCEEDED: 429,
  TIMEOUT: 504,
  JOB_NOT_FOUND: 404,
  JOB_EXPIRED: 410,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 400,
  INTERNAL: 500,
};

/** An error the API answers with, in the shared format (`apiError`). */
export class ApiError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = STATUS[code];
  }

  /** Fastify plugins (rate limit) read the HTTP status from `statusCode`. */
  get statusCode(): number {
    return this.status;
  }
}
