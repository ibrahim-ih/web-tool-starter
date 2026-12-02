import { defineRouting } from 'next-intl/routing';

import { DEFAULT_LOCALE, LOCALE_CODES } from './config.ts';

export const routing = defineRouting({
  locales: LOCALE_CODES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed',
  // Detection and the NEXT_LOCALE cookie are handled by functions/_middleware.ts (i18n/redirect.ts).
  localeDetection: false,
  localeCookie: false,
  // hreflang lives in the page <head> and the sitemap, not in Link headers.
  alternateLinks: false,
});
