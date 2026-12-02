import { DEFAULT_LOCALE, LOCALE_CODES, type Locale } from '@/i18n/config.ts';

import { localizedPath } from '../alternates.ts';
import { publicEnv } from '../env.ts';
import { LEGAL } from '../legal.ts';

export interface SitemapPage {
  /** Path without the locale prefix: "/", "/privacy"… */
  path: string;
  /** Languages the page exists in. */
  locales: Locale[];
  lastModified: string;
}

/** Last change to the home page content. Update it with the content. */
export const SITE_UPDATED = '2026-12-02';

/**
 * Every indexable page and the languages it exists in. Add your pages here; a page that exists
 * in some languages only lists those.
 */
export async function sitemapPages(): Promise<SitemapPage[]> {
  const pages: SitemapPage[] = [
    { path: '/', locales: [...LOCALE_CODES], lastModified: SITE_UPDATED },
    ...['/privacy', '/terms', '/legal'].map((path) => ({
      path,
      locales: [...LOCALE_CODES],
      lastModified: LEGAL.updated,
    })),
  ];
  return pages.filter((p) => p.locales.length > 0);
}

export const absolute = (locale: Locale, path: string) =>
  new URL(localizedPath(locale, path), publicEnv.NEXT_PUBLIC_SITE_URL).toString();

/** One sitemap entry per language version, each listing all versions (hreflang alternates). */
export function sitemapEntries(pages: readonly SitemapPage[]) {
  return pages.flatMap((page) =>
    page.locales.map((locale) => ({
      url: absolute(locale, page.path),
      lastModified: page.lastModified,
      alternates: {
        languages: Object.fromEntries([
          ...page.locales.map((l) => [l, absolute(l, page.path)]),
          ...(page.locales.includes(DEFAULT_LOCALE)
            ? [['x-default', absolute(DEFAULT_LOCALE, page.path)]]
            : []),
        ]),
      },
    })),
  );
}
