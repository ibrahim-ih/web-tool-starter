import type * as SentryBrowser from '@sentry/browser';

/**
 * Browser error reports with Sentry, off unless NEXT_PUBLIC_SENTRY_DSN is set.
 *
 * Nothing is downloaded for visitors who never hit an error: a few lines here listen for
 * uncaught errors, and the Sentry SDK is only imported for the first report. Reports carry the
 * error, the page path and the browser; never IP addresses, cookies, query strings, email
 * addresses (stripped from messages) or breadcrumbs.
 */
type Sentry = typeof SentryBrowser;

// Read directly (inlined at build, validated by lib/env.ts on the server): importing env.ts here
// would ship Zod to every page.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN ?? '';
let sdk: Promise<Sentry | null> | null = null;

const EMAIL = /[^\s"'<>()@]+@[^\s"'<>()@]+\.[a-z]{2,}/gi;

/** Replaces anything that looks like personal data (an email address) in a message. */
export function scrub(text: string): string {
  return text.replace(EMAIL, '[email]');
}

function load(): Promise<Sentry | null> {
  sdk ??= import('@sentry/browser')
    .then((Sentry) => {
      Sentry.init({
        dsn,
        release: process.env.NEXT_PUBLIC_RELEASE ?? 'dev',
        environment: process.env.NEXT_PUBLIC_ENV ?? 'development',
        // Collect nothing about the request or the person: no user, cookies, headers, bodies, query
        // strings or local variables (they could hold user content).
        dataCollection: {
          userInfo: false,
          cookies: false,
          httpHeaders: false,
          httpBodies: [],
          urlQueryParams: false,
          stackFrameVariables: false,
        },
        // Only what we capture ourselves: no automatic breadcrumbs, no console or fetch tracking.
        defaultIntegrations: false,
        integrations: [Sentry.dedupeIntegration()],
        beforeSend(event) {
          delete event.user;
          delete event.breadcrumbs;
          if (event.request?.url) {
            const url = new URL(event.request.url);
            event.request = { url: `${url.origin}${url.pathname}` };
          }
          for (const value of event.exception?.values ?? []) {
            if (value.value) value.value = scrub(value.value);
          }
          if (event.message) event.message = scrub(event.message);
          return event;
        },
      });
      return Sentry;
    })
    .catch(() => null);
  return sdk;
}

/** Sends an error to Sentry, if configured. Never throws. */
export function reportError(error: unknown): void {
  if (!dsn) return;
  void load().then((Sentry) => Sentry?.captureException(error));
}

let installed = false;

/** Listens for uncaught errors and promise rejections, once per page. */
export function installErrorCapture(): void {
  if (!dsn || installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener('error', (event) => reportError(event.error ?? event.message));
  window.addEventListener('unhandledrejection', (event) => reportError(event.reason));
}
