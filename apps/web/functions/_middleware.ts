/**
 * Cloudflare Pages Function: the automatic language redirect on unprefixed URLs.
 * `_routes.json` (written by scripts/pages-build.ts) limits it to those URLs, so assets and the
 * prefixed pages are served straight from the static files.
 */
import { languageRedirect } from '../i18n/redirect.ts';

interface PagesContext {
  request: Request;
  next: () => Promise<Response>;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  return languageRedirect(context.request) ?? context.next();
}
