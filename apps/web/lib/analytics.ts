/**
 * Cookieless audience measurement: Umami or Plausible, chosen by environment variables and off
 * when none is set. Events go straight to the provider's HTTP API with `fetch`: no third-party
 * script on our pages, no cookie, no identifier. Properties are names, counts, timings and error
 * codes only: never user content or anything that could identify a person.
 */
export type AnalyticsEvent =
  | { name: 'language_changed'; props: { from: string; to: string; method: 'button' | 'auto' } }
  | { name: 'tool_used'; props: { tool: string } }
  | { name: 'cloud_job'; props: { task: string; status: 'done' | 'error'; ms: number } };

export interface AnalyticsConfig {
  provider: '' | 'umami' | 'plausible';
  host: string;
  site: string;
}

// Read directly (inlined at build, validated by lib/env.ts on the server): importing env.ts here
// would ship Zod to every page.
const provider = process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER;
const config: AnalyticsConfig = {
  provider: provider === 'umami' || provider === 'plausible' ? provider : '',
  host: (process.env.NEXT_PUBLIC_ANALYTICS_HOST ?? '').replace(/\/$/, ''),
  site: process.env.NEXT_PUBLIC_ANALYTICS_SITE ?? '',
};

export const analyticsEnabled = (c: AnalyticsConfig = config) =>
  c.provider !== '' && c.host !== '' && c.site !== '';

/** Page address without query or fragment: they may carry anything. */
const cleanUrl = (href: string) => {
  const url = new URL(href);
  return `${url.origin}${url.pathname}`;
};

/** The request the provider expects, or null when analytics are off. Exported for tests. */
export function buildRequest(
  c: AnalyticsConfig,
  page: { href: string; referrer: string; language: string; title: string; screen: string },
  event?: AnalyticsEvent,
): { url: string; init: RequestInit } | null {
  if (!analyticsEnabled(c)) return null;
  const url = cleanUrl(page.href);
  const referrer = page.referrer ? cleanUrl(page.referrer) : '';
  if (c.provider === 'plausible') {
    // Plain text body: a "simple" CORS request, no preflight.
    return {
      url: `${c.host}/api/event`,
      init: {
        method: 'POST',
        keepalive: true,
        headers: { 'content-type': 'text/plain' },
        body: JSON.stringify({
          name: event?.name ?? 'pageview',
          url,
          domain: c.site,
          referrer,
          ...(event ? { props: event.props } : {}),
        }),
      },
    };
  }
  const { pathname, hostname } = new URL(url);
  return {
    url: `${c.host}/api/send`,
    init: {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        type: 'event',
        payload: {
          website: c.site,
          hostname,
          url: pathname,
          referrer,
          language: page.language,
          title: page.title,
          screen: page.screen,
          ...(event ? { name: event.name, data: event.props } : {}),
        },
      }),
    },
  };
}

function send(event?: AnalyticsEvent) {
  if (typeof window === 'undefined') return;
  const request = buildRequest(
    config,
    {
      href: window.location.href,
      referrer: document.referrer,
      language: navigator.language,
      title: document.title,
      screen: `${window.screen.width}x${window.screen.height}`,
    },
    event,
  );
  if (!request) return;
  // Measurement must never break the page: failures are ignored.
  fetch(request.url, request.init).catch(() => {});
}

export const trackPageview = () => send();
export const track = (event: AnalyticsEvent) => send(event);
