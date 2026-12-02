import type { Metadata } from 'next';

import { DEFAULT_LOCALE, LOCALE_CODES, type Locale } from '@/i18n/config.ts';

/** `/fr` + `/formats` → `/fr/formats`; English has no prefix. */
export function localizedPath(locale: Locale, path: string): string {
  const clean = path === '/' ? '' : path;
  return locale === DEFAULT_LOCALE ? clean || '/' : `/${locale}${clean}`;
}

/**
 * Self-referencing canonical + hreflang for every locale the page exists in + x-default
 *. SEO pages pass the locales that have their content.
 */
export function alternatesFor(
  locale: Locale,
  path: string,
  locales: readonly Locale[] = LOCALE_CODES,
): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const code of locales) languages[code] = localizedPath(code, path);
  if (locales.includes(DEFAULT_LOCALE))
    languages['x-default'] = localizedPath(DEFAULT_LOCALE, path);
  return { canonical: localizedPath(locale, path), languages };
}
