import type { Env } from '../env.ts';

/** Sends an unexpected error to the error monitoring service. */
export type ReportError = (error: unknown) => void;

/** Anything that looks like a download token or a file path, removed from error texts. */
export function scrub(text: string): string {
  return text
    .replace(/\/files\/[^/\s?]+/g, '/files/[token]')
    .replace(/(?:\/[\w.-]+)+\/[\w-]+\.\w{2,5}\b/g, '[path]');
}

/**
 * Sentry for the API, only when SENTRY_DSN is set; otherwise a no-op. Reports keep
 * the error and the route, never the request (headers, IP, query, body), the user or file names.
 */
export async function initMonitoring(env: Env): Promise<ReportError> {
  if (!env.SENTRY_DSN) return () => {};
  const Sentry = await import('@sentry/node');
  Sentry.init({
    dsn: env.SENTRY_DSN,
    release: env.SENTRY_RELEASE,
    environment: env.NODE_ENV,
    // Collect nothing about the request or the person: no user, cookies, headers, bodies, query
    // strings or local variables (they could hold file names).
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
    },
    // No automatic HTTP or database instrumentation: only the errors we send.
    defaultIntegrations: false,
    integrations: [
      Sentry.onUncaughtExceptionIntegration(),
      Sentry.onUnhandledRejectionIntegration(),
      Sentry.dedupeIntegration(),
    ],
    beforeSend(event) {
      delete event.request;
      delete event.user;
      delete event.breadcrumbs;
      delete event.server_name;
      for (const value of event.exception?.values ?? []) {
        if (value.value) value.value = scrub(value.value);
      }
      if (event.message) event.message = scrub(event.message);
      return event;
    },
  });
  return (error) => Sentry.captureException(error);
}
