/** Error codes shared by the API and the web app. */
export const ERROR_CODES = [
  'UNSUPPORTED_INPUT',
  'PAYLOAD_TOO_LARGE',
  'RATE_LIMITED',
  'QUOTA_EXCEEDED',
  'TIMEOUT',
  'JOB_NOT_FOUND',
  'JOB_EXPIRED',
  'NOT_FOUND',
  'VALIDATION_ERROR',
  'INTERNAL',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

/** Body of every error response: `{ "error": { code, message, details? } }`. */
export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    /** Developer-facing English message. The UI translates from `code`. */
    message: string;
    details?: Record<string, unknown>;
  };
}

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && (ERROR_CODES as readonly string[]).includes(value);
}

export function apiError(
  code: ErrorCode,
  message: string,
  details?: Record<string, unknown>,
): ApiErrorBody {
  return { error: details ? { code, message, details } : { code, message } };
}
