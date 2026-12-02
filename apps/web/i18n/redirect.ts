import { AUTO_SWITCH_HASH, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from './config.ts';
import { decideLocale, localeFromPath } from './detect.ts';

/** Value of one cookie in a `Cookie` header. */
export function readCookie(header: string | null, name: string): string | null {
  for (const part of header?.split(';') ?? []) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return decodeURIComponent(value.join('='));
  }
  return null;
}

/**
 * Language selection for an unprefixed page URL, as a standard `Response`: a 307 to
 * the visitor's language, or null to serve the English page as is. Used by the Cloudflare Pages
 * Function (functions/_middleware.ts); the pages themselves stay static and cacheable, only the
 * redirect responses vary per visitor, and they are never cached.
 */
export function languageRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  // Prefixed paths are never redirected; files (assets, RSC payloads, sitemap…) neither.
  if (localeFromPath(url.pathname) || /\.[a-z0-9]+$/i.test(url.pathname)) return null;
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;

  const decision = decideLocale({
    cookie: readCookie(request.headers.get('cookie'), LOCALE_COOKIE),
    acceptLanguage: request.headers.get('accept-language'),
    userAgent: request.headers.get('user-agent'),
  });
  if (decision.action !== 'redirect') return null;

  // Relative location: the same host, whatever domain or preview serves the site.
  const location = `/${decision.locale}${url.pathname === '/' ? '' : url.pathname}${url.search}${
    decision.auto ? AUTO_SWITCH_HASH : ''
  }`;
  const headers = new Headers({
    location,
    vary: 'Accept-Language, Cookie',
    'cache-control': 'private, no-store',
  });
  if (decision.auto) {
    // Remember the detected language so the redirect happens only once.
    headers.append(
      'set-cookie',
      `${LOCALE_COOKIE}=${decision.locale}; Max-Age=${LOCALE_COOKIE_MAX_AGE}; Path=/; SameSite=Lax`,
    );
  }
  return new Response(null, { status: 307, headers });
}
